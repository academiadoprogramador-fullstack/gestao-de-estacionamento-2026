# Tasks

## 1. Contrato da consulta de vagas

- [ ] 1.1 Acrescentar a `VagaResumo` os campos opcionais `atendimentoId`, `atendimentoIdentificador`, `placa`, `modelo` e `entradaUtc`, projetados por uma única consulta com a ocupação aberta; verificar com teste de integração que vaga ocupada devolve os cinco campos e vaga livre devolve os campos vazios.
- [ ] 1.2 Garantir que Administrador, Caixa e Manobrista recebem a mesma projeção operacional e que a resposta não contém documento, vistoria, tarifa, valores, lançamentos ou justificativas; verificar por teste de contrato/JSON e por requisição direta de cada perfil.
- [ ] 1.3 Preservar `WHERE`, `ORDER BY`, `Count`, paginação padrão e limite de 100 ao incluir a projeção; verificar com teste de integração de página, total, ordem e `pageSize=100`.
- [ ] 1.4 Atualizar o contrato OpenAPI e a documentação da consulta com os campos adicionais e a ausência de dados sensíveis; verificar o schema gerado e executar `dotnet build` e os testes de integração de vagas.

## 2. Grade da consulta

- [ ] 2.1 Implementar a visualização em grade como padrão e a lista como alternativa, compartilhando itens, filtros e página; verificar por Vitest que alternar não repete a consulta nem perde o contexto e comparar com `prototypes/consulta-vagas.html`.
- [ ] 2.2 Renderizar cada vaga como cartão com código, situação em texto e ícone e, quando ocupada, identificador, placa, modelo e entrada; verificar nome acessível, ausência de dados sensíveis e estado livre sem ocupação inventada.
- [ ] 2.3 Exibir o resumo de livres e ocupadas em `aria-live="polite"` e implementar os estados de carregamento inicial, vazio e erro preservando os itens; verificar por Vitest e comparar os estados com o protótipo.
- [ ] 2.4 Preservar filtros, página e polling de 30 s durante a grade, sem requisições sobrepostas e sem fechar o painel; verificar por Vitest e Playwright com resposta atrasada e falha de atualização.
- [ ] 2.5 Adaptar a grade a 320 px, zoom de 200% e `prefers-reduced-motion`, sem rolagem horizontal ou corte de ações; verificar por Playwright em viewport estreito e registrar captura.

## 3. Preferência local de layout

- [ ] 3.1 Implementar o parser versionado de `estacionamento.vagas.layout` com validação por campo, fallback individual e gravação apenas ao alterar um controle; verificar por Vitest valores válidos, corrompidos, incompletos e fora das opções.
- [ ] 3.2 Adicionar os controles de grade/lista, agrupamento, densidade e colunas, aplicando a escolha sem recarregar e restaurando ao reabrir; verificar por Vitest e Playwright com recarga da página.
- [ ] 3.3 Implementar agrupamento pelo prefixo alfabético, ordem natural com `Intl.Collator` numérico e grupo “Outras”; verificar por Vitest os casos `A-1`/`A-2`/`A-10`, `12-B` e filtro que esvazia grupos.
- [ ] 3.4 Confirmar que o armazenamento local contém apenas a preferência de layout e nunca JWT, refresh, filtros, identificadores ou dados de atendimento; verificar por teste de inspeção de `localStorage`.

## 4. Painel de detalhe

- [ ] 4.1 Implementar o painel lateral como `role="dialog"` modal, com foco inicial, ciclo de foco, fechamento por Escape/botão/clique fora e retorno ao cartão de origem; verificar por Vitest e Playwright somente por teclado.
- [ ] 4.2 Exibir no painel o código, a situação e, para vaga ocupada, os dados operacionais e a ação “Abrir atendimento”; para vaga livre, exibir a situação sem ação de atendimento nem sugestão de reserva.
- [ ] 4.3 Reconciliar o painel aberto com cada polling: atualizar os dados sem fechar, remover ocupação quando a vaga ficar livre e avisar quando a vaga sair do filtro sem trocar a seleção; verificar por Vitest com estados simulados.
- [ ] 4.4 Implementar a abertura de `/attendances?tipo=identificador&termo=...`, preenchendo o tipo, executando a busca exata e sem solicitar documento, vistoria ou fotos; verificar por Vitest e Playwright, incluindo parâmetro inválido e identificador sem resultado.

## 5. Check-in com grade de vagas

- [ ] 5.1 Trocar o `select` por `fieldset` com radios nativos em grade, carregando até 100 vagas livres e mantendo a seleção entre páginas; verificar por Vitest a marcação única, a navegação por setas e a preservação do valor.
- [ ] 5.2 Associar o erro de vaga ao `fieldset` com `aria-invalid`, `aria-describedby` e foco no resumo; verificar por Vitest e Playwright que a validação local não chama a API.
- [ ] 5.3 Preservar a vaga escolhida durante comando pendente e após rejeição definitiva, e recarregar as vagas livres após conflito de ocupação; verificar por Playwright com respostas simuladas de erro e conflito.
- [ ] 5.4 Confirmar que a grade do check-in contém apenas vagas livres e que a seleção não altera a disponibilidade antes da confirmação; verificar por teste de componente e comparação com `prototypes/check-in-vagas.html`.

## 6. Integração e qualidade

- [ ] 6.1 Atualizar seletores e jornadas Vitest/Playwright afetados pela troca da tabela por grade, mantendo a lista como alternativa; verificar `npm test -- --run` e as jornadas existentes de vagas e check-in.
- [ ] 6.2 Adicionar jornada Playwright de grade, lista, painel, preferência, teclado, tema e 320 px; verificar os dois temas e registrar capturas em `docs/fases/`.
- [ ] 6.3 Executar `npm run build`, os testes unitários/integração do backend, o Vitest, os testes Playwright aplicáveis e `openspec validate --all --strict`; corrigir falhas e registrar resultados e limitações.
- [ ] 6.4 Atualizar `docs/prd.md` §5.8, `docs/tdd.md` DT-29/§4.6, `docs/experiencia-visual.md` e as evidências da fase com comandos, resultados, capturas, p95 quando medido e pendências; verificar que nenhuma evidência declara conformidade WCAG não executada.
- [ ] 6.5 Revisar a paridade nos dois sentidos com `prototypes/consulta-vagas.html`, `prototypes/check-in-vagas.html` e `prototypes/index.html`: todo cenário coberto está representado e nenhum controle, estado ou funcionalidade extra foi introduzido; registrar divergências de Tailwind, dados sintéticos e barra de revisão.

## Workflow follow-up

- Revisar o diff e dividir a implementação em commits atômicos em português, no padrão Conventional Commits.
- Abrir PR da feature branch para `main` com o template de `.github/pull_request_template.md`, rastreabilidade ao PRD §5.8, TDD DT-29/§4.6 e specs desta mudança, evidências e pendências.
- Aplicar labels informativas/contextuais disponíveis no repositório, sem criar labels globais.
- Arquivar a mudança somente após revisão, aprovação e verificações exigidas.
