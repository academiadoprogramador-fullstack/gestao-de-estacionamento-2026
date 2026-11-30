using Estacionamento.Application.Comum;

namespace Estacionamento.Application.Vagas;

/// <summary>Cadastro administrativo de vaga.</summary>
public sealed record RequisicaoCadastrarVaga(string Codigo);

/// <summary>Vaga com situação derivada da ocupação aberta.</summary>
/// <remarks>
/// Os campos de ocupação são adicionais e opcionais. Quando a vaga está livre,
/// permanecem nulos; quando ocupada, trazem apenas a projeção operacional
/// permitida aos três perfis, sem documento, vistoria ou dados financeiros.
/// </remarks>
public sealed record VagaResumo(
    Guid Id,
    string Codigo,
    string Situacao,
    string TokenConcorrencia,
    Guid? AtendimentoId = null,
    string? AtendimentoIdentificador = null,
    string? Placa = null,
    string? Modelo = null,
    DateTimeOffset? EntradaUtc = null);

/// <summary>Filtro informativo da consulta de vagas.</summary>
public sealed record FiltroVagas(string? Codigo, string? Situacao);

/// <summary>
/// Comando administrativo para gerar uma faixa numerada de vagas. Os parâmetros
/// são revalidados no servidor pelo gerador de domínio; o cliente não envia a
/// lista final de códigos.
/// </summary>
public sealed record RequisicaoGerarVagas(
    string? Prefixo,
    string? Separador,
    int NumeroInicial,
    int NumeroFinal,
    int Digitos,
    int Passo,
    bool IgnorarExistentes);

/// <summary>
/// Resultado da geração em lote. <see cref="Criadas"/> contém a projeção
/// operacional das vagas novas, <see cref="Ignoradas"/> contém os códigos já
/// existentes e <see cref="TotalSolicitado"/> é o tamanho da faixa validada.
/// </summary>
public sealed record ResultadoGeracaoVagas(
    IReadOnlyList<VagaResumo> Criadas,
    IReadOnlyList<string> Ignoradas,
    int TotalSolicitado);

/// <summary>Cadastro e consulta paginada de vagas.</summary>
public interface IServicoVagas
{
    Task<VagaResumo> CadastrarAsync(
        AtorAtual ator,
        RequisicaoCadastrarVaga requisicao,
        string? correlacao,
        CancellationToken cancellationToken = default);

    Task<ResultadoGeracaoVagas> GerarLoteAsync(
        AtorAtual ator,
        RequisicaoGerarVagas requisicao,
        string? correlacao,
        CancellationToken cancellationToken = default);

    Task<Pagina<VagaResumo>> ConsultarAsync(
        AtorAtual ator,
        FiltroVagas filtro,
        int pagina,
        int tamanho,
        CancellationToken cancellationToken = default);
}
