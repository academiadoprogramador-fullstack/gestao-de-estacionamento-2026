using System.Globalization;

namespace Estacionamento.Domain.Vagas;

/// <summary>Códigos de erro da geração de faixa de vagas.</summary>
public static class ErrosFaixaVagas
{
    public const string PrefixoInvalido = "prefixo_vaga_invalido";
    public const string SeparadorInvalido = "separador_vaga_invalido";
    public const string FaixaInvalida = "faixa_vaga_invalida";
    public const string DigitosInvalidos = "digitos_vaga_invalidos";
    public const string LoteInvalido = "lote_vaga_invalido";
    public const string CodigoInvalido = "codigo_vaga_invalido";
}

/// <summary>
/// Geração determinística de códigos de vaga em uma faixa numerada. O gerador
/// é puro: não consulta banco, não normaliza códigos existentes e não decide
/// conflitos. O serviço usa os códigos devolvidos e mantém a autoridade sobre
/// unicidade, transação e auditoria.
/// </summary>
public static class GeradorFaixasVagas
{
    /// <summary>Limite de vagas criadas por lote.</summary>
    public const int LimitePorLote = 100;

    /// <summary>Tamanho máximo do prefixo/setor antes do número.</summary>
    public const int TamanhoMaximoPrefixo = 12;

    /// <summary>Quantidade mínima de dígitos do número.</summary>
    public const int DigitosMinimos = 1;

    /// <summary>Quantidade máxima de dígitos do número.</summary>
    public const int DigitosMaximos = 6;

    /// <summary>Menor número aceito na faixa.</summary>
    public const int NumeroMinimo = 1;

    /// <summary>Maior número aceito na faixa.</summary>
    public const int NumeroMaximo = 9999;

    /// <summary>Menor passo aceito entre números consecutivos.</summary>
    public const int PassoMinimo = 1;

    /// <summary>Maior passo aceito entre números consecutivos.</summary>
    public const int PassoMaximo = 9;

    private static readonly char[] SeparadoresPermitidos = ['-', '_', '.', '/', ' '];

    /// <summary>
    /// Normaliza e valida os parâmetros, devolvendo os códigos na ordem da
    /// faixa. Em caso de erro, <paramref name="codigos"/> fica vazio e
    /// <paramref name="codigoErro"/> recebe um dos valores de
    /// <see cref="ErrosFaixaVagas"/>.
    /// </summary>
    public static bool TentarGerar(
        string? prefixo,
        string? separador,
        int numeroInicial,
        int numeroFinal,
        int digitos,
        int passo,
        out IReadOnlyList<string> codigos,
        out string? codigoErro)
    {
        codigos = Array.Empty<string>();
        codigoErro = null;

        var prefixoNormalizado = CodigoVaga.Normalizar(prefixo);
        if (!PrefixoEhValido(prefixoNormalizado))
        {
            codigoErro = ErrosFaixaVagas.PrefixoInvalido;
            return false;
        }

        var separadorNormalizado = separador ?? string.Empty;
        if (!SeparadorEhValido(separadorNormalizado))
        {
            codigoErro = ErrosFaixaVagas.SeparadorInvalido;
            return false;
        }

        if (prefixoNormalizado.Length == 0)
        {
            // Sem prefixo o código é apenas o número; o separador não tem efeito.
            separadorNormalizado = string.Empty;
        }

        if (digitos is < DigitosMinimos or > DigitosMaximos)
        {
            codigoErro = ErrosFaixaVagas.DigitosInvalidos;
            return false;
        }

        if (numeroInicial is < NumeroMinimo or > NumeroMaximo ||
            numeroFinal is < NumeroMinimo or > NumeroMaximo ||
            numeroInicial > numeroFinal ||
            passo is < PassoMinimo or > PassoMaximo)
        {
            codigoErro = ErrosFaixaVagas.FaixaInvalida;
            return false;
        }

        var quantidade = (numeroFinal - numeroInicial) / passo + 1;
        if (quantidade > LimitePorLote)
        {
            codigoErro = ErrosFaixaVagas.LoteInvalido;
            return false;
        }

        var gerados = new List<string>(quantidade);
        for (var numero = numeroInicial; numero <= numeroFinal; numero += passo)
        {
            var numeroFormatado = numero.ToString($"D{digitos}", CultureInfo.InvariantCulture);
            var codigo = prefixoNormalizado.Length == 0
                ? numeroFormatado
                : $"{prefixoNormalizado}{separadorNormalizado}{numeroFormatado}";

            if (!CodigoVaga.EhValido(codigo))
            {
                codigoErro = ErrosFaixaVagas.CodigoInvalido;
                return false;
            }

            gerados.Add(codigo);
        }

        codigos = gerados;
        return true;
    }

    private static bool PrefixoEhValido(string prefixo)
    {
        if (prefixo.Length > TamanhoMaximoPrefixo)
        {
            return false;
        }

        return prefixo.All(caractere =>
            caractere is >= 'A' and <= 'Z' or >= '0' and <= '9');
    }

    private static bool SeparadorEhValido(string separador) =>
        separador.Length == 0 ||
        (separador.Length == 1 && Array.IndexOf(SeparadoresPermitidos, separador[0]) >= 0);
}
