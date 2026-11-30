# Geração assistida de vagas — implementação

**Data:** 30/11/2026
**Branch:** `feat/geracao-assistida-vagas`
**Escopo:** PRD §5.9, TDD DT-30/§4.7 e mudança OpenSpec `geracao-assistida-vagas`. Aplicação local; sem migration, novo campo de setor, reserva, nova permissão ou alteração da ocupação.

## Entregue

- **Gerador de faixa no domínio** (`GeradorFaixasVagas`): prefixo opcional normalizado (até 12 letras/números), separador permitido, números de 1 a 9999, inicial ≤ final, preenchimento de 1 a 6 dígitos, passo de 1 a 9 e limite de **100 vagas por lote**. Prefixo vazio ignora o separador.
- **Comando `POST /api/v1/spaces/batch`**, exclusivo do Administrador, com `201` quando cria ao menos uma vaga, `200` quando todas já existiam, `400` para validação, `403` para outros perfis e `409` para conflito de código.
- **Criação atômica**: conferência dos códigos normalizados, criação das vagas e eventos `vaga_cadastrada` (detalhe `lote`) na mesma transação. Violação de unicidade ou deadlock desfaz o lote e responde conflito, sem criação parcial.
- **Opção de ignorar existentes**: sem ela, qualquer código existente bloqueia o lote inteiro e a resposta devolve `errors.codigos`; com ela, somente as ausentes são criadas e a resposta devolve `ignoradas`.
- **Tela `/spaces` em dois modos**: `Uma vaga` preserva o cadastro individual; `Em lote` (modo inicial do Administrador) oferece prefixo/setor, separador, números, dígitos, passo, prévia local, marcação de conflitos por texto e ícone, “Ignorar códigos já cadastrados”, resumo de criadas/ignoradas e recarga da consulta pelo polling sem perder filtros, página, visualização ou preferência.
- **Acessibilidade**: rótulos, `aria-invalid`/`aria-describedby`, contagem da prévia em `aria-live="polite"`, foco no resumo ou no alerta de conflito, alvos de pelo menos 44 px, layout em 320 px e suporte a tema claro/escuro.
- **Fixture compartilhada** `app/frontend/src/app/features/vagas/faixas-vagas.casos.json`, exercitada por MSTest e Vitest para manter a prévia TypeScript alinhada ao domínio .NET.

## Arquivos principais

- `app/backend/src/Estacionamento.Domain/Vagas/GeradorFaixasVagas.cs`
- `app/backend/src/Estacionamento.Application/Vagas/ContratosVagas.cs`
- `app/backend/src/Estacionamento.Infrastructure/Servicos/ServicoVagas.cs`
- `app/backend/src/Estacionamento.Infrastructure/Servicos/ErrosSql.cs`
- `app/backend/src/Estacionamento.Api/Controllers/VagasController.cs`
- `app/backend/tests/Estacionamento.UnitTests/GeradorFaixasVagasTestes.cs`
- `app/backend/tests/Estacionamento.IntegrationTests/VagasTarifasTestes.cs`
- `app/frontend/src/app/features/vagas/faixa-vagas.ts`
- `app/frontend/src/app/features/vagas/faixas-vagas.casos.json`
- `app/frontend/src/app/features/vagas/vagas.ts`
- `app/frontend/src/app/features/vagas/vagas.html`
- `app/frontend/src/styles.css`
- `app/frontend/e2e/geracao-vagas.spec.ts`

## Verificações executadas

| Verificação | Comando | Resultado |
| --- | --- | --- |
| Build do backend | `dotnet build app/backend/Estacionamento.slnx` | **Sucesso**, sem erros; avisos preexistentes de `using` duplicado, `DataTestMethod` obsoleto e `SKCanvas.DrawText` obsoleto. |
| Testes unitários .NET | `dotnet test app/backend/tests/Estacionamento.UnitTests/Estacionamento.UnitTests.csproj` | **82 aprovados** (inclui os 3 novos de faixa/fixture). |
| Testes de integração .NET | `ESTACIONAMENTO_TESTE_CONEXAO=... dotnet test app/backend/tests/Estacionamento.IntegrationTests/Estacionamento.IntegrationTests.csproj` | **116 aprovados, 1 ignorado** (contrato R2 sem credencial de teste). Inclui lote, auditoria, conflito/ignorar, tudo existente, validação, perfis e concorrência. |
| Build da SPA | `npm run build` | **Sucesso**; bundle inicial de 460,04 kB (92,27 kB estimados). |
| Vitest | `npm test -- --run` | **138 aprovados em 23 arquivos** (21 do gerador/fixture e 6 novos do componente de vagas). |
| Playwright isolado | `E2E_SPA_URL=http://127.0.0.1:4200 npx playwright test e2e/geracao-vagas.spec.ts e2e/vagas-grade.spec.ts e2e/alinhamento-campos.spec.ts e2e/refino-visual.spec.ts e2e/vistorias-visiveis.spec.ts` | **12 aprovados** (4 da geração em lote + 8 de regressão). |
| Catálogo Playwright | `npx playwright test --list` | **36 testes em 10 arquivos**. |
| OpenSpec | `openspec validate --all --strict` | **21 itens aprovados** durante a implementação (20 specs + a mudança aberta); após o archive, **20 specs aprovadas**. |
| OpenAPI em execução | Login de Administrador e `GET /openapi/v1.json` em Development | **`/api/v1/spaces/batch` presente** com respostas 200/201/400/403/409 e schema `GerarVagasLoteRequisicao` com `prefixo`, `separador`, `numeroInicial`, `numeroFinal`, `digitos`, `passo` e `ignorarExistentes`. |

## Evidências visuais

- [Prévia e faixa preenchida](evidencias/geracao-vagas/previa-lote-1280.png)
- [Conflito com códigos existentes](evidencias/geracao-vagas/conflito-lote-1280.png)
- [Sucesso do lote e grade atualizada](evidencias/geracao-vagas/sucesso-lote-1280.png)
- [Tema escuro e 320 px](evidencias/geracao-vagas/lote-320.png)

As capturas usam somente dados sintéticos e desativam temporariamente `position: sticky` do cabeçalho/menu para o enquadramento `fullPage`; o comportamento não é alterado na aplicação.

## Paridade com o protótipo

Protótipo de referência: `openspec/changes/archive/2026-11-30-geracao-assistida-vagas/prototypes/geracao-lote-vagas.html`.

- Cenários representados e implementados: faixa válida com prévia, sem prefixo, faixa/limite inválidos, prefixo inválido, conflito bloqueando o lote, ignorar existentes, todas existentes, erro de rede, perfil Caixa, teclado, 320 px e temas.
- A aplicação usa Tailwind 4 e os tokens/classes de `styles.css`; o protótipo usa CSS inline com os mesmos tokens. A divergência é de camada de estilo, não de hierarquia, estados ou comportamento.
- O protótipo foi ajustado para desabilitar “Gerar vagas” depois do sucesso até uma nova prévia, igual à implementação; a barra de revisão do protótipo (perfil/cenário/tema) não faz parte da aplicação.
- Nenhum controle, campo ou funcionalidade extra foi introduzido: não há importação de planilha, edição/exclusão de vaga, setor persistido, mapa ou reserva.

## Limitações e pendências

- A suíte Playwright completa com `E2E_*` (API real, SQL e credenciais sintéticas) não foi executada nesta sessão; foram rodadas as jornadas isoladas com API interceptada e as regressões locais.
- O contrato real R2 continua ignorado sem `ESTACIONAMENTO_TESTE_R2=1` e credenciais de teste.
- A revisão manual com tecnologia assistiva e a declaração WCAG 2.2 AA permanecem pendentes.
- A medição de p95 no perfil acadêmico permanece pendente.
- O documento OpenAPI em execução foi verificado em Development, incluindo o schema do comando e as respostas previstas.
- O comportamento de deadlock concorrente passou a ser tratado como `409 concurrency_conflict`; a UI recarrega/tenta novamente e não cria lote parcial.

## Rollback

Não há migration, seed, backfill ou alteração de configuração. Reverter a SPA remove o fluxo em lote; o endpoint aditivo pode permanecer sem uso. Vagas já criadas permanecem e não são apagadas automaticamente, pois exclusão de vaga está fora do escopo.
