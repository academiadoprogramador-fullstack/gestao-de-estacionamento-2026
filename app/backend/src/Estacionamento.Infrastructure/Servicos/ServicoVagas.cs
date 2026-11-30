using Estacionamento.Application.Auditoria;
using Estacionamento.Application.Comum;
using Estacionamento.Application.Tempo;
using Estacionamento.Application.Vagas;
using Estacionamento.Domain.Atendimentos;
using Estacionamento.Domain.Vagas;
using Estacionamento.Infrastructure.Persistencia;
using Microsoft.EntityFrameworkCore;

namespace Estacionamento.Infrastructure.Servicos;

/// <summary>
/// Cadastro administrativo e consulta paginada de vagas. A situação é derivada
/// por EXISTS sobre a ocupação aberta; nenhuma reserva é criada pela consulta.
/// </summary>
public sealed class ServicoVagas : IServicoVagas
{
    private readonly EstacionamentoDbContext _db;
    private readonly IAuditoriaNegocio _auditoria;
    private readonly IRelogio _relogio;

    public ServicoVagas(
        EstacionamentoDbContext db,
        IAuditoriaNegocio auditoria,
        IRelogio relogio)
    {
        _db = db;
        _auditoria = auditoria;
        _relogio = relogio;
    }

    public async Task<VagaResumo> CadastrarAsync(
        AtorAtual ator,
        RequisicaoCadastrarVaga requisicao,
        string? correlacao,
        CancellationToken cancellationToken = default)
    {
        if (!ator.EhAdministrador)
        {
            throw ExcecaoAplicacao.AcessoNegado();
        }

        var normalizado = CodigoVaga.Normalizar(requisicao.Codigo);
        if (!CodigoVaga.EhValido(normalizado))
        {
            throw ExcecaoAplicacao.Validacao(
                "codigo_vaga_invalido",
                $"O código da vaga deve ter de 1 a {CodigoVaga.TamanhoMaximo} caracteres.");
        }

        var agora = _relogio.UtcNow;
        var vaga = new Vaga
        {
            Id = Guid.NewGuid(),
            Codigo = normalizado,
            CodigoNormalizado = normalizado,
            CriadoPorId = ator.Id,
            CriadoEmUtc = agora
        };

        await using var transacao = await _db.Database.BeginTransactionAsync(cancellationToken);

        try
        {
            _db.Vagas.Add(vaga);
            _auditoria.Adicionar(new EventoAuditoriaNegocio(
                TiposAuditoriaNegocio.VagaCadastrada,
                ator.Id,
                "vaga",
                vaga.Id,
                agora,
                correlacao,
                null));

            await _db.SaveChangesAsync(cancellationToken);
            await transacao.CommitAsync(cancellationToken);
        }
        catch (DbUpdateException excecao) when (ErrosSql.EhViolacaoUnicidade(excecao))
        {
            await transacao.RollbackAsync(cancellationToken);
            throw ExcecaoAplicacao.Conflito(
                "space_code_conflict",
                "Já existe uma vaga com o código informado.");
        }

        return Mapear(vaga, SituacaoVaga.Livre);
    }

    public async Task<ResultadoGeracaoVagas> GerarLoteAsync(
        AtorAtual ator,
        RequisicaoGerarVagas requisicao,
        string? correlacao,
        CancellationToken cancellationToken = default)
    {
        if (!ator.EhAdministrador)
        {
            throw ExcecaoAplicacao.AcessoNegado();
        }

        if (!GeradorFaixasVagas.TentarGerar(
                requisicao.Prefixo,
                requisicao.Separador,
                requisicao.NumeroInicial,
                requisicao.NumeroFinal,
                requisicao.Digitos,
                requisicao.Passo,
                out var codigos,
                out var erro))
        {
            throw ExcecaoAplicacao.Validacao(erro!, MensagemDaFaixa(erro!));
        }

        // A conferência é feita antes da transação para devolver todos os
        // conflitos de uma vez. O índice único continua sendo a autoridade
        // contra uma inserção concorrente entre a conferência e a gravação.
        var existentes = await _db.Vagas
            .AsNoTracking()
            .Where(vaga => codigos.Contains(vaga.CodigoNormalizado))
            .Select(vaga => vaga.CodigoNormalizado)
            .ToListAsync(cancellationToken);

        var conjuntoExistentes = existentes.ToHashSet(StringComparer.Ordinal);
        var ignoradas = codigos
            .Where(codigo => conjuntoExistentes.Contains(codigo))
            .ToArray();

        if (ignoradas.Length > 0 && !requisicao.IgnorarExistentes)
        {
            throw ExcecaoAplicacao.Conflito(
                "space_code_conflict",
                "Já existem vagas com os códigos informados. Nenhuma vaga foi criada.",
                new Dictionary<string, string[]> { ["codigos"] = ignoradas });
        }

        var novos = codigos
            .Where(codigo => !conjuntoExistentes.Contains(codigo))
            .ToArray();

        if (novos.Length == 0)
        {
            return new ResultadoGeracaoVagas([], ignoradas, codigos.Count);
        }

        var agora = _relogio.UtcNow;
        await using var transacao = await _db.Database.BeginTransactionAsync(cancellationToken);

        try
        {
            var criadas = novos
                .Select(codigo => new Vaga
                {
                    Id = Guid.NewGuid(),
                    Codigo = codigo,
                    CodigoNormalizado = codigo,
                    CriadoPorId = ator.Id,
                    CriadoEmUtc = agora
                })
                .ToArray();

            foreach (var vaga in criadas)
            {
                _db.Vagas.Add(vaga);
                _auditoria.Adicionar(new EventoAuditoriaNegocio(
                    TiposAuditoriaNegocio.VagaCadastrada,
                    ator.Id,
                    "vaga",
                    vaga.Id,
                    agora,
                    correlacao,
                    "lote"));
            }

            await _db.SaveChangesAsync(cancellationToken);
            await transacao.CommitAsync(cancellationToken);

            return new ResultadoGeracaoVagas(
                criadas.Select(vaga => Mapear(vaga, SituacaoVaga.Livre)).ToArray(),
                ignoradas,
                codigos.Count);
        }
        catch (Exception excecao) when (
            ErrosSql.EhDeadlock(excecao) || ErrosSql.EhViolacaoUnicidade(excecao))
        {
            try
            {
                await transacao.RollbackAsync(cancellationToken);
            }
            catch (InvalidOperationException)
            {
                // O SQL Server pode já ter encerrado a transação vítima do deadlock.
            }

            if (ErrosSql.EhDeadlock(excecao))
            {
                throw ExcecaoAplicacao.Conflito(
                    "concurrency_conflict",
                    "O lote não pôde ser confirmado por uma operação concorrente. " +
                    "Nenhuma vaga foi criada; recarregue e tente novamente.");
            }

            throw ExcecaoAplicacao.Conflito(
                "space_code_conflict",
                "Um ou mais códigos foram cadastrados por outra operação. " +
                "Nenhuma vaga foi criada; recarregue e tente novamente.");
        }
    }

    public async Task<Pagina<VagaResumo>> ConsultarAsync(
        AtorAtual ator,
        FiltroVagas filtro,
        int pagina,
        int tamanho,
        CancellationToken cancellationToken = default)
    {
        var situacao = NormalizarSituacao(filtro.Situacao);
        var codigo = string.IsNullOrWhiteSpace(filtro.Codigo)
            ? null
            : CodigoVaga.Normalizar(filtro.Codigo);

        var consulta = _db.Vagas.AsNoTracking();

        if (codigo is not null)
        {
            consulta = consulta.Where(vaga => vaga.CodigoNormalizado.Contains(codigo));
        }

        if (situacao == SituacaoVaga.Livre)
        {
            consulta = consulta.Where(vaga => !_db.Ocupacoes.Any(ocupacao =>
                ocupacao.VagaId == vaga.Id && ocupacao.FimUtc == null));
        }
        else if (situacao == SituacaoVaga.Ocupada)
        {
            consulta = consulta.Where(vaga => _db.Ocupacoes.Any(ocupacao =>
                ocupacao.VagaId == vaga.Id && ocupacao.FimUtc == null));
        }

        var total = await consulta.CountAsync(cancellationToken);
        var itens = await consulta
            .OrderBy(vaga => vaga.CodigoNormalizado)
            .Skip((pagina - 1) * tamanho)
            .Take(tamanho)
            .Select(vaga => new
            {
                vaga.Id,
                vaga.Codigo,
                vaga.RowVersion,
                Ocupacao = _db.Ocupacoes
                    .Where(ocupacao => ocupacao.VagaId == vaga.Id && ocupacao.FimUtc == null)
                    .Select(ocupacao => new
                    {
                        AtendimentoId = (Guid?)ocupacao.AtendimentoId,
                        AtendimentoIdentificador = _db.Atendimentos
                            .Where(atendimento => atendimento.Id == ocupacao.AtendimentoId)
                            .Select(atendimento => atendimento.IdentificadorPublico)
                            .FirstOrDefault(),
                        Placa = _db.Atendimentos
                            .Where(atendimento => atendimento.Id == ocupacao.AtendimentoId)
                            .Select(atendimento => atendimento.Placa)
                            .FirstOrDefault(),
                        Modelo = _db.Atendimentos
                            .Where(atendimento => atendimento.Id == ocupacao.AtendimentoId)
                            .Select(atendimento => atendimento.Modelo)
                            .FirstOrDefault(),
                        EntradaUtc = _db.Atendimentos
                            .Where(atendimento => atendimento.Id == ocupacao.AtendimentoId)
                            .Select(atendimento => (DateTimeOffset?)atendimento.EntradaUtc)
                            .FirstOrDefault()
                    })
                    .FirstOrDefault()
            })
            .ToListAsync(cancellationToken);

        return new Pagina<VagaResumo>(
            itens.Select(item => new VagaResumo(
                item.Id,
                item.Codigo,
                item.Ocupacao is null ? SituacaoVaga.Livre : SituacaoVaga.Ocupada,
                Convert.ToBase64String(item.RowVersion),
                item.Ocupacao?.AtendimentoId,
                item.Ocupacao?.AtendimentoIdentificador,
                item.Ocupacao?.Placa,
                item.Ocupacao?.Modelo,
                item.Ocupacao?.EntradaUtc))
                .ToArray(),
            pagina,
            tamanho,
            total);
    }

    private static string? NormalizarSituacao(string? situacao)
    {
        if (string.IsNullOrWhiteSpace(situacao))
        {
            return null;
        }

        return situacao.Trim().ToLowerInvariant() switch
        {
            SituacaoVaga.Livre => SituacaoVaga.Livre,
            SituacaoVaga.Ocupada => SituacaoVaga.Ocupada,
            _ => throw ExcecaoAplicacao.Validacao(
                "situacao_vaga_invalida",
                "A situação deve ser 'livre' ou 'ocupada'.")
        };
    }

    private static string MensagemDaFaixa(string codigo) => codigo switch
    {
        ErrosFaixaVagas.PrefixoInvalido =>
            $"O prefixo deve ter até {GeradorFaixasVagas.TamanhoMaximoPrefixo} letras ou números, sem espaços ou símbolos.",
        ErrosFaixaVagas.SeparadorInvalido =>
            "O separador deve ser nenhum, hífen, sublinhado, ponto, barra ou espaço.",
        ErrosFaixaVagas.DigitosInvalidos =>
            $"O preenchimento deve ficar entre {GeradorFaixasVagas.DigitosMinimos} e {GeradorFaixasVagas.DigitosMaximos} dígitos.",
        ErrosFaixaVagas.FaixaInvalida =>
            "Informe números entre 1 e 9999, com inicial menor ou igual ao final e passo de 1 a 9.",
        ErrosFaixaVagas.LoteInvalido =>
            $"Gere no máximo {GeradorFaixasVagas.LimitePorLote} vagas por lote.",
        _ => "O código gerado não é válido."
    };

    private static VagaResumo Mapear(Vaga vaga, string situacao) =>
        new(vaga.Id, vaga.Codigo, situacao, Convert.ToBase64String(vaga.RowVersion));
}
