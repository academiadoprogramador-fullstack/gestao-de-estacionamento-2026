using System.Text.Json;
using Estacionamento.Domain.Vagas;

namespace Estacionamento.UnitTests;

/// <summary>
/// Contrato compartilhado do gerador de faixas. A fixture também é lida pelo
/// Vitest para impedir que a prévia local e o domínio .NET divirjam.
/// </summary>
[TestClass]
public sealed class GeradorFaixasVagasTestes
{
    [TestMethod]
    public void FaixasValidasSaoGeradasConformeFixtureCompartilhada()
    {
        var fixture = CarregarFixture();

        foreach (var caso in fixture.Validos)
        {
            var sucesso = GeradorFaixasVagas.TentarGerar(
                caso.Prefixo,
                caso.Separador,
                caso.Inicio,
                caso.Fim,
                caso.Digitos,
                caso.Passo,
                out var codigos,
                out var erro);

            Assert.IsTrue(sucesso, caso.Nome);
            Assert.IsNull(erro, caso.Nome);
            CollectionAssert.AreEqual(caso.Codigos, codigos.ToArray(), caso.Nome);
        }
    }

    [TestMethod]
    public void FaixasInvalidasRetornamErroConformeFixtureCompartilhada()
    {
        var fixture = CarregarFixture();

        foreach (var caso in fixture.Invalidos)
        {
            var sucesso = GeradorFaixasVagas.TentarGerar(
                caso.Prefixo,
                caso.Separador,
                caso.Inicio,
                caso.Fim,
                caso.Digitos,
                caso.Passo,
                out var codigos,
                out var erro);

            Assert.IsFalse(sucesso, caso.Nome);
            Assert.AreEqual(caso.Erro, erro, caso.Nome);
            Assert.AreEqual(0, codigos.Count, caso.Nome);
        }
    }

    [TestMethod]
    public void SeparadorEEspacosSaoIgnoradosSemPrefixo()
    {
        Assert.IsTrue(GeradorFaixasVagas.TentarGerar(
            " ",
            "/",
            1,
            2,
            2,
            1,
            out var codigos,
            out _));

        CollectionAssert.AreEqual(new[] { "01", "02" }, codigos.ToArray());
    }

    private static FixtureFaixas CarregarFixture()
    {
        var raiz = new DirectoryInfo(AppContext.BaseDirectory);
        while (raiz is not null &&
               !File.Exists(Path.Combine(raiz.FullName, "app", "backend", "Estacionamento.slnx")))
        {
            raiz = raiz.Parent;
        }

        Assert.IsNotNull(raiz, "Raiz do repositório não encontrada para a fixture compartilhada.");
        var caminho = Path.Combine(
            raiz.FullName,
            "app",
            "frontend",
            "src",
            "app",
            "features",
            "vagas",
            "faixas-vagas.casos.json");
        Assert.IsTrue(File.Exists(caminho), caminho);

        var json = File.ReadAllText(caminho);
        return JsonSerializer.Deserialize<FixtureFaixas>(
            json,
            new JsonSerializerOptions { PropertyNameCaseInsensitive = true })
            ?? throw new InvalidOperationException("Fixture de faixas inválida.");
    }

    private sealed record FixtureFaixas(CasoValido[] Validos, CasoInvalido[] Invalidos);

    private sealed record CasoValido(
        string Nome,
        string Prefixo,
        string Separador,
        int Inicio,
        int Fim,
        int Digitos,
        int Passo,
        string[] Codigos);

    private sealed record CasoInvalido(
        string Nome,
        string Prefixo,
        string Separador,
        int Inicio,
        int Fim,
        int Digitos,
        int Passo,
        string Erro);
}
