# Visualização interativa das vagas

**Data da implementação:** 30/11/2026  
**Branch:** `feat/visualizacao-interativa-vagas`  
**Escopo:** PRD §5.8, TDD DT-29/§4.6 e mudança OpenSpec `visualizacao-interativa-vagas`. Aplicação local; sem nova rota de negócio, endpoint, migration, permissão ou regra de ocupação.

## 1. Entregue

- Consulta de vagas em **retângulos compactos** com apenas o código visível; livre usa preenchimento sólido e ocupada usa padrão hachurado, com legenda textual e nome acessível completo.
- Três tamanhos de retângulo: pequeno (padrão), médio e grande, com alvo mínimo de 44 px.
- **Detalhe flutuante por hover e foco** com identificador, placa, modelo e entrada da ocupação, sem documento, vistoria ou valores.
- **Painel lateral por clique, toque, Enter ou Espaço**, com foco contido, fechamento por Escape/botão/clique fora e retorno do foco ao retângulo de origem.
- **Preferência local versionada** em `estacionamento.vagas.layout`, contendo somente visualização (grade/lista), agrupamento por setor e tamanho.
- Agrupamento pelo prefixo alfabético do código e ordenação natural (`A-1`, `A-2`, `A-10`), com grupo “Outras”.
- Alternância para **lista** com código, situação, veículo, atendimento e entrada.
- **Check-in** com retângulos compactos de opção única, radios nativos, detalhe por hover/foco, resumo da vaga escolhida, erro associado ao `fieldset` e recarga após conflito de ocupação.
- **Abertura da busca de atendimentos** a partir do painel, com `?tipo=identificador&termo=...`, executando a busca exata sem abrir documento, vistoria ou fotos.
- Contrato aditivo em `GET /api/v1/spaces`: `atendimentoId`, `atendimentoIdentificador`, `placa`, `modelo` e `entradaUtc` somente em vaga ocupada; os campos existentes continuam disponíveis.

## 2. Arquivos principais

- Backend: `ContratosVagas.cs`, `ServicoVagas.cs` e `VagasTarifasTestes.cs`.
- Frontend: `features/vagas/vagas.ts`, `vagas.html`, `layout-vagas.service.ts`; `features/check-in/check-in.ts` e `check-in.html`; `features/atendimentos/atendimentos.ts`; `src/styles.css`.
- Testes: `vagas.spec.ts`, `layout-vagas.service.spec.ts`, `check-in.spec.ts`, `atendimentos.spec.ts`, `e2e/vagas-grade.spec.ts`; seletores de `e2e/fase2.spec.ts` e `e2e/fase5.spec.ts` atualizados para a grade.

## 3. Validação executada

| Verificação | Comando | Resultado |
| --- | --- | --- |
| Build da SPA | `npm run build` | Sucesso. |
| Vitest | `npm test -- --run` | **111 aprovados** em 22 arquivos. |
| Playwright da mudança | `E2E_SPA_URL=http://127.0.0.1:4200 npx playwright test e2e/vagas-grade.spec.ts` | **3 aprovados**: grade/detalhe/painel/lista, check-in e 320 px. |
| Playwright de regressão | `E2E_SPA_URL=http://127.0.0.1:4200 npx playwright test e2e/alinhamento-campos.spec.ts e2e/refino-visual.spec.ts e2e/vistorias-visiveis.spec.ts` | **5 aprovados**. |
| Listagem Playwright | `npx playwright test --list` | **32 testes** em 9 arquivos. |
| Build do backend | `dotnet build app/backend/Estacionamento.slnx` | Sucesso, sem erros; avisos preexistentes. |
| Testes unitários .NET | `dotnet test app/backend/tests/Estacionamento.UnitTests` | **79 aprovados**. |
| Integração .NET com SQL Server real | `ESTACIONAMENTO_TESTE_CONEXAO=... dotnet test app/backend/tests/Estacionamento.IntegrationTests` | **111 aprovados, 1 ignorado** (contrato R2 sem `ESTACIONAMENTO_TESTE_R2=1`). |
| OpenSpec | `openspec validate --all --strict` | **20 itens aprovados, 0 falhas** após o archive das mudanças. |

## 4. Evidências visuais

- `docs/fases/evidencias/visualizacao-vagas/consulta-grade-1280.png`
- `consulta-detalhe-hover-1280.png`
- `consulta-painel-1280.png`
- `consulta-lista-1280.png`
- `consulta-grade-escuro-1280.png`
- `consulta-detalhe-320.png`
- `check-in-selecao-1280.png`
- `check-in-selecao-320.png`

As capturas usam API interceptada com dados sintéticos; não representam dados reais.

## 5. Limitações e pendências

- A suíte Playwright completa depende de `E2E_*`, banco e API locais; nesta execução foram executados os testes isolados acima com API interceptada e as jornadas de regressão com servidor local. O contrato R2 permanece ignorado sem `ESTACIONAMENTO_TESTE_R2=1`.
- A revisão manual com tecnologia assistiva e a declaração de conformidade WCAG 2.2 AA permanecem pendentes.
- A medição de p95 no perfil acadêmico não foi executada; o novo contrato é aditivo e a consulta continua limitada a 100 itens por página.
- Não há migration, alteração de banco, nova permissão, cálculo, retenção ou publicação.
