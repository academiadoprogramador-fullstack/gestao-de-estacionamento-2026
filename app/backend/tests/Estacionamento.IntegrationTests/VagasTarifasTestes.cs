using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Estacionamento.Domain.Autenticacao;
using Estacionamento.Infrastructure.Persistencia;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Estacionamento.IntegrationTests;

[TestClass]
public sealed class VagasTarifasTestes
{
    [TestMethod]
    public async Task VagaEhCriadaComCodigoNormalizadoEListadaParaOsTresPerfis()
    {
        using var fabrica = Fase2Apoio.NovaFabrica();
        await fabrica.ProvisionarContasAsync();
        var (administrador, _) = await Fase2Apoio.EntrarAdministradorAsync(fabrica);
        var (caixa, _) = await Fase2Apoio.EntrarCaixaAsync(fabrica);
        var (manobrista, _) = await Fase2Apoio.EntrarManobristaAsync(fabrica);

        using var vaga = await Fase2Apoio.CriarVagaAsync(administrador, "  a-01  ");
        Assert.AreEqual("A-01", vaga.RootElement.GetProperty("codigo").GetString());
        Assert.AreEqual("livre", vaga.RootElement.GetProperty("situacao").GetString());

        foreach (var cliente in new[] { administrador, caixa, manobrista })
        {
            var resposta = await cliente.GetAsync("/api/v1/spaces?code=a-01&page=1&pageSize=20");
            Assert.AreEqual(HttpStatusCode.OK, resposta.StatusCode);
            using var json = JsonDocument.Parse(await resposta.Content.ReadAsStringAsync());
            Assert.AreEqual(1, json.RootElement.GetProperty("total").GetInt32());
        }

        Assert.AreEqual(
            HttpStatusCode.Forbidden,
            (await caixa.PostAsJsonAsync("/api/v1/spaces", new { codigo = "B-01" })).StatusCode);
        Assert.AreEqual(
            HttpStatusCode.Forbidden,
            (await manobrista.PostAsJsonAsync("/api/v1/spaces", new { codigo = "B-02" })).StatusCode);
    }

    [TestMethod]
    public async Task CodigoDuplicadoOuInvalidoNaoCriaVagaParcial()
    {
        using var fabrica = Fase2Apoio.NovaFabrica();
        await fabrica.ProvisionarContasAsync();
        var (administrador, _) = await Fase2Apoio.EntrarAdministradorAsync(fabrica);

        await Fase2Apoio.CriarVagaAsync(administrador, "A-01");

        var duplicada = await administrador.PostAsJsonAsync("/api/v1/spaces", new { codigo = " a-01 " });
        Assert.AreEqual(HttpStatusCode.Conflict, duplicada.StatusCode);
        Assert.AreEqual("space_code_conflict", await Fase2Apoio.CodigoDoErroAsync(duplicada));

        var vazia = await administrador.PostAsJsonAsync("/api/v1/spaces", new { codigo = "   " });
        Assert.AreEqual(HttpStatusCode.BadRequest, vazia.StatusCode);

        var longa = await administrador.PostAsJsonAsync(
            "/api/v1/spaces",
            new { codigo = new string('X', 33) });
        Assert.AreEqual(HttpStatusCode.BadRequest, longa.StatusCode);

        var listagem = await administrador.GetAsync("/api/v1/spaces?page=1&pageSize=20");
        using var json = JsonDocument.Parse(await listagem.Content.ReadAsStringAsync());
        Assert.AreEqual(1, json.RootElement.GetProperty("total").GetInt32());
    }

    [TestMethod]
    public async Task PaginacaoInvalidaEhRecusadaSemAjusteSilencioso()
    {
        using var fabrica = Fase2Apoio.NovaFabrica();
        await fabrica.ProvisionarContasAsync();
        var (administrador, _) = await Fase2Apoio.EntrarAdministradorAsync(fabrica);

        var paginaZero = await administrador.GetAsync("/api/v1/spaces?page=0");
        Assert.AreEqual(HttpStatusCode.BadRequest, paginaZero.StatusCode);
        Assert.AreEqual("paginacao_invalida", await Fase2Apoio.CodigoDoErroAsync(paginaZero));

        var tamanhoExcessivo = await administrador.GetAsync("/api/v1/spaces?pageSize=101");
        Assert.AreEqual(HttpStatusCode.BadRequest, tamanhoExcessivo.StatusCode);
        Assert.AreEqual("paginacao_invalida", await Fase2Apoio.CodigoDoErroAsync(tamanhoExcessivo));
    }

    [TestMethod]
    public async Task SituacaoDaVagaEhDerivadaDaOcupacaoAberta()
    {
        using var fabrica = Fase2Apoio.NovaFabrica();
        await fabrica.ProvisionarContasAsync();
        var (administrador, _) = await Fase2Apoio.EntrarAdministradorAsync(fabrica);
        var (caixa, _) = await Fase2Apoio.EntrarCaixaAsync(fabrica);

        var vagaId = await Fase2Apoio.PrepararEntradaAsync(administrador);
        var entrada = await Fase2Apoio.RegistrarEntradaAsync(caixa, vagaId, Guid.NewGuid());
        Assert.AreEqual(HttpStatusCode.Created, entrada.StatusCode);

        var ocupadas = await administrador.GetAsync("/api/v1/spaces?status=ocupada");
        using var jsonOcupadas = JsonDocument.Parse(await ocupadas.Content.ReadAsStringAsync());
        Assert.AreEqual(1, jsonOcupadas.RootElement.GetProperty("total").GetInt32());

        var livres = await administrador.GetAsync("/api/v1/spaces?status=livre");
        using var jsonLivres = JsonDocument.Parse(await livres.Content.ReadAsStringAsync());
        Assert.AreEqual(0, jsonLivres.RootElement.GetProperty("total").GetInt32());
    }

    [TestMethod]
    public async Task ConsultaDeVagasIncluiProjecaoOperacionalSemDadosSensiveis()
    {
        using var fabrica = Fase2Apoio.NovaFabrica();
        await fabrica.ProvisionarContasAsync();
        var (administrador, _) = await Fase2Apoio.EntrarAdministradorAsync(fabrica);
        var (caixa, _) = await Fase2Apoio.EntrarCaixaAsync(fabrica);
        var (manobrista, _) = await Fase2Apoio.EntrarManobristaAsync(fabrica);

        var vagaId = await Fase2Apoio.PrepararEntradaAsync(administrador, "A-01");
        var entrada = await Fase2Apoio.RegistrarEntradaAsync(caixa, vagaId, Guid.NewGuid());
        Assert.AreEqual(HttpStatusCode.Created, entrada.StatusCode);
        using var jsonEntrada = JsonDocument.Parse(await entrada.Content.ReadAsStringAsync());
        var identificador = jsonEntrada.RootElement.GetProperty("identificador").GetString();
        var atendimentoId = jsonEntrada.RootElement.GetProperty("atendimentoId").GetGuid();

        foreach (var cliente in new[] { administrador, caixa, manobrista })
        {
            var resposta = await cliente.GetAsync("/api/v1/spaces?code=A-01&page=1&pageSize=100");
            Assert.AreEqual(HttpStatusCode.OK, resposta.StatusCode);
            using var json = JsonDocument.Parse(await resposta.Content.ReadAsStringAsync());
            var item = json.RootElement.GetProperty("items")[0];

            Assert.AreEqual("ocupada", item.GetProperty("situacao").GetString());
            Assert.AreEqual(atendimentoId, item.GetProperty("atendimentoId").GetGuid());
            Assert.AreEqual(identificador, item.GetProperty("atendimentoIdentificador").GetString());
            Assert.AreEqual("ABC1D23", item.GetProperty("placa").GetString());
            Assert.AreEqual("Modelo Sintético", item.GetProperty("modelo").GetString());
            Assert.AreEqual(JsonValueKind.String, item.GetProperty("entradaUtc").ValueKind);

            foreach (var proibido in new[]
                     {
                         "documento", "documentoTitular", "vistoria", "tarifaVersao",
                         "tarifaValorSnapshot", "valor", "total", "saldo", "lancamentos"
                     })
            {
                Assert.IsFalse(item.TryGetProperty(proibido, out _), proibido);
            }
        }

        using var vagaLivre = await Fase2Apoio.CriarVagaAsync(administrador, "B-01");
        var livre = await administrador.GetAsync("/api/v1/spaces?code=B-01&page=1&pageSize=100");
        using var jsonLivre = JsonDocument.Parse(await livre.Content.ReadAsStringAsync());
        var itemLivre = jsonLivre.RootElement.GetProperty("items")[0];
        Assert.AreEqual("livre", itemLivre.GetProperty("situacao").GetString());
        Assert.AreEqual(JsonValueKind.Null, itemLivre.GetProperty("atendimentoId").ValueKind);
        Assert.AreEqual(JsonValueKind.Null, itemLivre.GetProperty("placa").ValueKind);
        Assert.AreEqual(JsonValueKind.Null, itemLivre.GetProperty("entradaUtc").ValueKind);
    }

    [TestMethod]
    public async Task TarifaSemValorInicialEhPublicadaComConcorrenciaPorVersaoBase()
    {
        using var fabrica = Fase2Apoio.NovaFabrica();
        await fabrica.ProvisionarContasAsync();
        var (administrador, _) = await Fase2Apoio.EntrarAdministradorAsync(fabrica);
        var (caixa, _) = await Fase2Apoio.EntrarCaixaAsync(fabrica);

        var semTarifa = await administrador.GetAsync("/api/v1/daily-rates/current");
        using (var jsonSem = JsonDocument.Parse(await semTarifa.Content.ReadAsStringAsync()))
        {
            Assert.IsFalse(jsonSem.RootElement.GetProperty("temTarifa").GetBoolean());
            Assert.IsNull(jsonSem.RootElement.GetProperty("valor").GetDecimalNullable());
            Assert.AreEqual(JsonValueKind.Null, jsonSem.RootElement.GetProperty("versaoBase").ValueKind);
        }

        await Fase2Apoio.PublicarTarifaAsync(administrador, 20.00m);

        var corrente = await administrador.GetAsync("/api/v1/daily-rates/current");
        using var jsonCorrente = JsonDocument.Parse(await corrente.Content.ReadAsStringAsync());
        Assert.IsTrue(jsonCorrente.RootElement.GetProperty("temTarifa").GetBoolean());
        Assert.AreEqual(20.00m, jsonCorrente.RootElement.GetProperty("valor").GetDecimal());
        Assert.AreEqual(1, jsonCorrente.RootElement.GetProperty("versaoBase").GetInt32());

        // Duas publicações a partir da mesma base: apenas uma é confirmada.
        var primeira = administrador.PostAsJsonAsync("/api/v1/daily-rates", new
        {
            valor = 25.00m,
            versaoBaseEsperada = 1
        });
        var segunda = administrador.PostAsJsonAsync("/api/v1/daily-rates", new
        {
            valor = 30.00m,
            versaoBaseEsperada = 1
        });

        var respostas = await Task.WhenAll(primeira, segunda);
        Assert.AreEqual(1, respostas.Count(resposta => resposta.StatusCode == HttpStatusCode.Created));
        Assert.AreEqual(1, respostas.Count(resposta => resposta.StatusCode == HttpStatusCode.Conflict));

        var conflito = respostas.Single(resposta => resposta.StatusCode == HttpStatusCode.Conflict);
        Assert.AreEqual("stale_rate_version", await Fase2Apoio.CodigoDoErroAsync(conflito));

        var historico = await administrador.GetAsync("/api/v1/daily-rates?page=1&pageSize=20");
        using var jsonHistorico = JsonDocument.Parse(await historico.Content.ReadAsStringAsync());
        Assert.AreEqual(2, jsonHistorico.RootElement.GetProperty("total").GetInt32());
        Assert.AreEqual(
            2,
            jsonHistorico.RootElement.GetProperty("items")[0].GetProperty("versao").GetInt32());

        Assert.AreEqual(
            HttpStatusCode.Forbidden,
            (await caixa.PostAsJsonAsync("/api/v1/daily-rates", new
            {
                valor = 10.00m,
                versaoBaseEsperada = 2
            })).StatusCode);

        var invalida = await administrador.PostAsJsonAsync("/api/v1/daily-rates", new
        {
            valor = 10.001m,
            versaoBaseEsperada = 2
        });
        Assert.AreEqual(HttpStatusCode.BadRequest, invalida.StatusCode);
        Assert.AreEqual("valor_tarifa_invalido", await Fase2Apoio.CodigoDoErroAsync(invalida));

        var zero = await administrador.PostAsJsonAsync("/api/v1/daily-rates", new
        {
            valor = 0m,
            versaoBaseEsperada = 2
        });
        Assert.AreEqual(HttpStatusCode.BadRequest, zero.StatusCode);
    }

    [TestMethod]
    public async Task GeracaoEmLoteCriaVagasNormalizadasEAuditaCadaUma()
    {
        using var fabrica = Fase2Apoio.NovaFabrica();
        await fabrica.ProvisionarContasAsync();
        var (administrador, _) = await Fase2Apoio.EntrarAdministradorAsync(fabrica);

        var resposta = await administrador.PostAsJsonAsync("/api/v1/spaces/batch", new
        {
            prefixo = "  b  ",
            separador = "-",
            numeroInicial = 1,
            numeroFinal = 5,
            digitos = 2,
            passo = 1
        });

        Assert.AreEqual(HttpStatusCode.Created, resposta.StatusCode, await resposta.Content.ReadAsStringAsync());
        using var json = JsonDocument.Parse(await resposta.Content.ReadAsStringAsync());
        var criadas = json.RootElement.GetProperty("criadas").EnumerateArray().ToArray();

        CollectionAssert.AreEqual(
            new[] { "B-01", "B-02", "B-03", "B-04", "B-05" },
            criadas.Select(vaga => vaga.GetProperty("codigo").GetString()).ToArray());
        Assert.IsTrue(criadas.All(vaga => vaga.GetProperty("situacao").GetString() == "livre"));
        Assert.AreEqual(0, json.RootElement.GetProperty("ignoradas").GetArrayLength());
        Assert.AreEqual(5, json.RootElement.GetProperty("totalSolicitado").GetInt32());

        var listagem = await administrador.GetAsync("/api/v1/spaces?code=b-&page=1&pageSize=100");
        using var jsonListagem = JsonDocument.Parse(await listagem.Content.ReadAsStringAsync());
        Assert.AreEqual(5, jsonListagem.RootElement.GetProperty("total").GetInt32());

        using var escopo = fabrica.Services.CreateScope();
        var db = escopo.ServiceProvider.GetRequiredService<EstacionamentoDbContext>();
        var ids = criadas.Select(vaga => vaga.GetProperty("id").GetGuid()).ToHashSet();
        var eventos = await db.EventosAuditoriaNegocio
            .AsNoTracking()
            .Where(evento => evento.Tipo == "vaga_cadastrada" && ids.Contains(evento.AlvoId))
            .ToListAsync();

        Assert.AreEqual(5, eventos.Count);
        Assert.IsTrue(eventos.All(evento => evento.Detalhe == "lote"));
    }

    [TestMethod]
    public async Task GeracaoEmLoteBloqueiaConflitoEPermiteIgnorarExistentes()
    {
        using var fabrica = Fase2Apoio.NovaFabrica();
        await fabrica.ProvisionarContasAsync();
        var (administrador, _) = await Fase2Apoio.EntrarAdministradorAsync(fabrica);

        await Fase2Apoio.CriarVagaAsync(administrador, "A-01");
        await Fase2Apoio.CriarVagaAsync(administrador, "A-03");

        var corpo = new
        {
            prefixo = "A",
            separador = "-",
            numeroInicial = 1,
            numeroFinal = 5,
            digitos = 2,
            passo = 1
        };

        var conflito = await administrador.PostAsJsonAsync("/api/v1/spaces/batch", corpo);
        Assert.AreEqual(HttpStatusCode.Conflict, conflito.StatusCode);
        Assert.AreEqual("space_code_conflict", await Fase2Apoio.CodigoDoErroAsync(conflito));

        using (var problema = JsonDocument.Parse(await conflito.Content.ReadAsStringAsync()))
        {
            var codigos = problema.RootElement
                .GetProperty("errors")
                .GetProperty("codigos")
                .EnumerateArray()
                .Select(item => item.GetString())
                .ToArray();
            CollectionAssert.AreEquivalent(new[] { "A-01", "A-03" }, codigos);
        }

        var aposConflito = await administrador.GetAsync("/api/v1/spaces?page=1&pageSize=100");
        using (var jsonAposConflito = JsonDocument.Parse(await aposConflito.Content.ReadAsStringAsync()))
        {
            Assert.AreEqual(2, jsonAposConflito.RootElement.GetProperty("total").GetInt32());
        }

        var comIgnorar = await administrador.PostAsJsonAsync("/api/v1/spaces/batch", new
        {
            corpo.prefixo,
            corpo.separador,
            corpo.numeroInicial,
            corpo.numeroFinal,
            corpo.digitos,
            corpo.passo,
            ignorarExistentes = true
        });
        Assert.AreEqual(HttpStatusCode.Created, comIgnorar.StatusCode);
        using (var json = JsonDocument.Parse(await comIgnorar.Content.ReadAsStringAsync()))
        {
            CollectionAssert.AreEqual(
                new[] { "A-02", "A-04", "A-05" },
                json.RootElement.GetProperty("criadas")
                    .EnumerateArray()
                    .Select(vaga => vaga.GetProperty("codigo").GetString())
                    .ToArray());
            CollectionAssert.AreEqual(
                new[] { "A-01", "A-03" },
                json.RootElement.GetProperty("ignoradas")
                    .EnumerateArray()
                    .Select(item => item.GetString())
                    .ToArray());
            Assert.AreEqual(5, json.RootElement.GetProperty("totalSolicitado").GetInt32());
        }

        var repetido = await administrador.PostAsJsonAsync("/api/v1/spaces/batch", new
        {
            corpo.prefixo,
            corpo.separador,
            corpo.numeroInicial,
            corpo.numeroFinal,
            corpo.digitos,
            corpo.passo,
            ignorarExistentes = true
        });
        Assert.AreEqual(HttpStatusCode.OK, repetido.StatusCode);
        using (var jsonRepetido = JsonDocument.Parse(await repetido.Content.ReadAsStringAsync()))
        {
            Assert.AreEqual(0, jsonRepetido.RootElement.GetProperty("criadas").GetArrayLength());
            Assert.AreEqual(5, jsonRepetido.RootElement.GetProperty("ignoradas").GetArrayLength());
            Assert.AreEqual(5, jsonRepetido.RootElement.GetProperty("totalSolicitado").GetInt32());
        }

        var final = await administrador.GetAsync("/api/v1/spaces?page=1&pageSize=100");
        using var jsonFinal = JsonDocument.Parse(await final.Content.ReadAsStringAsync());
        Assert.AreEqual(5, jsonFinal.RootElement.GetProperty("total").GetInt32());
    }

    [TestMethod]
    public async Task GeracaoEmLoteValidaEntradasENegaOutrosPerfis()
    {
        using var fabrica = Fase2Apoio.NovaFabrica();
        await fabrica.ProvisionarContasAsync();
        var (administrador, _) = await Fase2Apoio.EntrarAdministradorAsync(fabrica);
        var (caixa, _) = await Fase2Apoio.EntrarCaixaAsync(fabrica);
        var (manobrista, _) = await Fase2Apoio.EntrarManobristaAsync(fabrica);

        var corpo = new
        {
            prefixo = "A",
            separador = "-",
            numeroInicial = 1,
            numeroFinal = 5,
            digitos = 2,
            passo = 1
        };

        foreach (var cliente in new[] { caixa, manobrista })
        {
            var negado = await cliente.PostAsJsonAsync("/api/v1/spaces/batch", corpo);
            Assert.AreEqual(HttpStatusCode.Forbidden, negado.StatusCode);
        }

        var prefixoInvalido = await administrador.PostAsJsonAsync("/api/v1/spaces/batch", new
        {
            prefixo = "A-1",
            corpo.separador,
            corpo.numeroInicial,
            corpo.numeroFinal,
            corpo.digitos,
            corpo.passo
        });
        Assert.AreEqual(HttpStatusCode.BadRequest, prefixoInvalido.StatusCode);
        Assert.AreEqual("prefixo_vaga_invalido", await Fase2Apoio.CodigoDoErroAsync(prefixoInvalido));

        var separadorInvalido = await administrador.PostAsJsonAsync("/api/v1/spaces/batch", new
        {
            corpo.prefixo,
            separador = "|",
            corpo.numeroInicial,
            corpo.numeroFinal,
            corpo.digitos,
            corpo.passo
        });
        Assert.AreEqual(HttpStatusCode.BadRequest, separadorInvalido.StatusCode);
        Assert.AreEqual("separador_vaga_invalido", await Fase2Apoio.CodigoDoErroAsync(separadorInvalido));

        var digitosInvalidos = await administrador.PostAsJsonAsync("/api/v1/spaces/batch", new
        {
            corpo.prefixo,
            corpo.separador,
            corpo.numeroInicial,
            corpo.numeroFinal,
            digitos = 7,
            corpo.passo
        });
        Assert.AreEqual(HttpStatusCode.BadRequest, digitosInvalidos.StatusCode);
        Assert.AreEqual("digitos_vaga_invalidos", await Fase2Apoio.CodigoDoErroAsync(digitosInvalidos));

        var faixaInvalida = await administrador.PostAsJsonAsync("/api/v1/spaces/batch", new
        {
            corpo.prefixo,
            corpo.separador,
            numeroInicial = 10,
            numeroFinal = 1,
            corpo.digitos,
            corpo.passo
        });
        Assert.AreEqual(HttpStatusCode.BadRequest, faixaInvalida.StatusCode);
        Assert.AreEqual("faixa_vaga_invalida", await Fase2Apoio.CodigoDoErroAsync(faixaInvalida));

        var loteInvalido = await administrador.PostAsJsonAsync("/api/v1/spaces/batch", new
        {
            corpo.prefixo,
            corpo.separador,
            corpo.numeroInicial,
            numeroFinal = 101,
            corpo.digitos,
            corpo.passo
        });
        Assert.AreEqual(HttpStatusCode.BadRequest, loteInvalido.StatusCode);
        Assert.AreEqual("lote_vaga_invalido", await Fase2Apoio.CodigoDoErroAsync(loteInvalido));

        var listagem = await administrador.GetAsync("/api/v1/spaces?page=1&pageSize=100");
        using var json = JsonDocument.Parse(await listagem.Content.ReadAsStringAsync());
        Assert.AreEqual(0, json.RootElement.GetProperty("total").GetInt32());
    }

    [TestMethod]
    public async Task GeracaoEmLoteConcorrenteNaoDuplicaCodigos()
    {
        using var fabrica = Fase2Apoio.NovaFabrica();
        await fabrica.ProvisionarContasAsync();
        var (administrador, _) = await Fase2Apoio.EntrarAdministradorAsync(fabrica);

        var corpo = new
        {
            prefixo = "R",
            separador = "-",
            numeroInicial = 1,
            numeroFinal = 20,
            digitos = 2,
            passo = 1
        };

        var respostas = await Task.WhenAll(
            administrador.PostAsJsonAsync("/api/v1/spaces/batch", corpo),
            administrador.PostAsJsonAsync("/api/v1/spaces/batch", corpo));

        Assert.AreEqual(1, respostas.Count(resposta => resposta.StatusCode == HttpStatusCode.Created));
        Assert.AreEqual(1, respostas.Count(resposta => resposta.StatusCode == HttpStatusCode.Conflict));

        var listagem = await administrador.GetAsync("/api/v1/spaces?code=R-&page=1&pageSize=100");
        using var json = JsonDocument.Parse(await listagem.Content.ReadAsStringAsync());
        var itens = json.RootElement.GetProperty("items").EnumerateArray().ToArray();
        Assert.AreEqual(20, itens.Length);
        Assert.AreEqual(20, itens.Select(item => item.GetProperty("codigo").GetString()).Distinct().Count());
    }

    [TestMethod]
    public async Task CadastroIndividualContinuaComAuditoriaSemOrigemEmLote()
    {
        using var fabrica = Fase2Apoio.NovaFabrica();
        await fabrica.ProvisionarContasAsync();
        var (administrador, _) = await Fase2Apoio.EntrarAdministradorAsync(fabrica);

        using var vaga = await Fase2Apoio.CriarVagaAsync(administrador, "  s-01  ");
        var id = vaga.RootElement.GetProperty("id").GetGuid();
        Assert.AreEqual("S-01", vaga.RootElement.GetProperty("codigo").GetString());

        using var escopo = fabrica.Services.CreateScope();
        var db = escopo.ServiceProvider.GetRequiredService<EstacionamentoDbContext>();
        var evento = await db.EventosAuditoriaNegocio
            .AsNoTracking()
            .SingleAsync(auditoria => auditoria.Tipo == "vaga_cadastrada" && auditoria.AlvoId == id);

        Assert.IsNull(evento.Detalhe);
    }
}

internal static class JsonElementExtensoes
{
    public static decimal? GetDecimalNullable(this JsonElement elemento) =>
        elemento.ValueKind == JsonValueKind.Null ? null : elemento.GetDecimal();
}
