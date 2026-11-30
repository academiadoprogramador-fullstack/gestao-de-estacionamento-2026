using Estacionamento.Api.Autenticacao;
using Estacionamento.Api.Infra;
using Estacionamento.Application.Vagas;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Estacionamento.Api.Controllers;

/// <summary>
/// Cadastro administrativo e consulta compartilhada de vagas. A situação é
/// derivada no servidor e a consulta nunca reserva uma vaga.
/// </summary>
[ApiController]
[Route("api/v1/spaces")]
public sealed class VagasController : ControllerBase
{
    private readonly IServicoVagas _vagas;

    public VagasController(IServicoVagas vagas)
    {
        _vagas = vagas;
    }

    [HttpGet]
    [Authorize(Policy = PoliticasAutorizacao.Funcionario)]
    public async Task<IActionResult> Consultar(
        [FromQuery] string? code,
        [FromQuery] string? status,
        [FromQuery] int? page,
        [FromQuery] int? pageSize,
        CancellationToken cancellationToken)
    {
        var (pagina, tamanho) = ParametrosHttp.LerPaginacao(page, pageSize);

        var resultado = await _vagas.ConsultarAsync(
            AtorHttp.Obter(User),
            new FiltroVagas(code, status),
            pagina,
            tamanho,
            cancellationToken);

        return Ok(resultado);
    }

    [HttpPost]
    [Authorize(Policy = PoliticasAutorizacao.Administrador)]
    public async Task<IActionResult> Cadastrar(
        [FromBody] CadastrarVagaRequisicao requisicao,
        CancellationToken cancellationToken)
    {
        var resultado = await _vagas.CadastrarAsync(
            AtorHttp.Obter(User),
            new RequisicaoCadastrarVaga(requisicao.Codigo ?? string.Empty),
            CorrelacaoHttp.Obter(HttpContext),
            cancellationToken);

        return Created($"/api/v1/spaces/{resultado.Id}", resultado);
    }

    /// <summary>
    /// Gera uma faixa numerada de vagas em uma única transação. Exclusivo do
    /// Administrador. Respostas: 201 quando cria ao menos uma vaga; 200 quando
    /// todas já existiam e foram ignoradas; 400 validação; 403 perfil; 409
    /// conflito de código sem a opção de ignorar. Nenhuma vaga é reservada.
    /// </summary>
    [HttpPost("batch")]
    [Authorize(Policy = PoliticasAutorizacao.Administrador)]
    [ProducesResponseType<ResultadoGeracaoVagas>(StatusCodes.Status201Created)]
    [ProducesResponseType<ResultadoGeracaoVagas>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> GerarLote(
        [FromBody] GerarVagasLoteRequisicao requisicao,
        CancellationToken cancellationToken)
    {
        var resultado = await _vagas.GerarLoteAsync(
            AtorHttp.Obter(User),
            new RequisicaoGerarVagas(
                requisicao.Prefixo,
                requisicao.Separador,
                requisicao.NumeroInicial,
                requisicao.NumeroFinal,
                requisicao.Digitos ?? 2,
                requisicao.Passo ?? 1,
                requisicao.IgnorarExistentes ?? false),
            CorrelacaoHttp.Obter(HttpContext),
            cancellationToken);

        return resultado.Criadas.Count > 0
            ? StatusCode(StatusCodes.Status201Created, resultado)
            : Ok(resultado);
    }
}

/// <summary>Código informado no cadastro de vaga.</summary>
public sealed record CadastrarVagaRequisicao(string? Codigo);

/// <summary>
/// Faixa informada na geração em lote. <see cref="Digitos"/> e
/// <see cref="Passo"/> têm padrão 2 e 1; <see cref="IgnorarExistentes"/> é
/// falso por omissão, de modo que um código existente bloqueia o lote.
/// </summary>
public sealed record GerarVagasLoteRequisicao(
    string? Prefixo,
    string? Separador,
    int NumeroInicial,
    int NumeroFinal,
    int? Digitos,
    int? Passo,
    bool? IgnorarExistentes);
