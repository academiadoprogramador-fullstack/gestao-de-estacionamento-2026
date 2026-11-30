# Tasks

## 1. Fundação visual e temas

- [x] 1.1 Substituir a paleta isolada por tokens semânticos de cor, superfície, borda, texto, marca, estados, foco, tipografia, espaçamento e raio em `src/styles.css`; verificar `npm run build` e a renderização de uma tela em cada tema.
- [x] 1.2 Adicionar o script inline de tema em `src/index.html` e o serviço de tema Angular, lendo `prefers-color-scheme` e `estacionamento.tema`; verificar por Vitest que só a preferência é gravada e que nenhum token/sessão aparece em storage.
- [x] 1.3 Criar o alternador de tema no shell, inclusive na navbar do login, com nome acessível, `aria-pressed`, ícone e persistência; verificar alternância por teclado, recarga e ausência de flash.
- [x] 1.4 Implementar as classes/componentes compartilhados de página, cartão, seção, botão, campo, alerta, badge, tabela, estado vazio, tooltip de ajuda e carregamento; verificar com testes de componente os estados, rótulos, alvo interativo de 24 px com glifo compacto, abertura por hover/foco/clique, fechamento por Escape e foco.
- [x] 1.5 Documentar os tokens, o contrato do alternador e o comportamento dos tooltips `?`/`!` em `docs/experiencia-visual.md`; verificar que os nomes documentados existem no CSS e nos componentes.

## 2. Shell, login e acesso negado

- [x] 2.1 Reorganizar o shell com marca/ações no topo e sidebar retrátil por Operação e Administração, com modo ícone-only, drawer no mobile, `aria-current`, foco visível e teclado, além de agrupar tema e logout em um dropdown de conta por contexto; atualizar `app.spec.ts` e verificar a navegação.
- [x] 2.2 Migrar `login.html` para o novo cartão, alertas, campos e tooltip de sessão, mantendo resumo focado, `aria-invalid` e mensagem genérica de credenciais; atualizar Vitest e Playwright de login.
- [x] 2.3 Migrar a tela de acesso negado e o feedback de logout não confirmado para os componentes compartilhados; verificar que o motivo e os perfis permanecem legíveis e que a sessão não é alterada por `403`.

## 3. Telas operacionais

- [x] 3.1 Migrar a área de trabalho para cabeçalho, cartões de sessão/atalhos e tooltip de sessão; verificar que nenhum dado novo é exibido e que os atalhos levam às rotas existentes.
- [x] 3.2 Migrar a consulta de vagas e atendimentos para abas/estados consistentes, filtros, busca exata, detalhe, leitura sensível explícita e tooltips de vagas/leitura; verificar filtros preservados em erro, estado vazio e respostas tardias descartadas.
- [x] 3.3 Migrar o check-in para o formulário hierarquizado, resumo de erro, fotos opcionais, tooltip de entrada e confirmação com identificador copiável; verificar validação local sem chamada, sucesso e limpeza de dados sensíveis.
- [x] 3.4 Migrar a fila e o pedido de retirada para estados, conferência presencial, cálculo resumido, tooltips de fila/pedido e ações secundárias subordinadas; verificar que o aviso de titular presente e de vaga não liberada permanece visível.
- [x] 3.5 Migrar o caixa para resumo financeiro, acerto integral, lançamentos e ajustes administrativos, com tooltips de acerto/ajustes, bloqueios e feedback de sucesso; verificar que valores, justificativas e permissões continuam iguais.
- [x] 3.6 Migrar a entrega para vistoria, prontidão, fotos, tooltips de vistoria/confirmação, diálogo de confirmação e recibo; verificar foco no diálogo, Escape, confirmação explícita e recibo com vaga histórica.
- [x] 3.7 Comparar cada tela operacional com o protótipo correspondente em `prototypes/` nos dois temas; registrar qualquer divergência intencional e remover controles/estados que as specs não descrevem.

## 4. Telas administrativas

- [x] 4.1 Migrar a gestão de funcionários para lista, criação e alteração de acesso usando os componentes compartilhados e tooltip de acessos; verificar mensagens de sucesso, validação e proteção do último administrador.
- [x] 4.2 Migrar a publicação/histórico de tarifas para versão corrente, formulário, histórico legíveis e tooltips de tarifa; verificar validação de valor positivo e preservação do histórico.
- [x] 4.3 Revisar a página de administração e seus atalhos no shell; verificar que apenas o Administrador vê e acessa as ações administrativas.

## 5. Linguagem, acessibilidade e qualidade

- [x] 5.1 Revisar os textos visíveis de todas as telas, remover os termos técnicos do caminho principal e consolidar avisos duplicados em um único ponto; verificar por busca textual e inspeção manual que os tooltips `?`/`!` cobrem os detalhes removidos e que não restou seção de tutorial.
- [x] 5.2 Executar jornadas somente por teclado em login, check-in, caixa e entrega, confirmando foco visível, ordem lógica, Escape em diálogos, abertura/fechamento de tooltips por foco, clique/toque e clique fora, e ausência de armadilhas; registrar navegador e resultado.
- [x] 5.3 Verificar layout em 320 px e zoom de 200%, sem rolagem horizontal da página, sobreposição, corte de tooltip ou perda de ações; corrigir e repetir.
- [x] 5.4 Medir contraste de texto, componentes, foco e estados nos temas claro e escuro, documentando os pares e valores, inclusive ícones e tooltips; corrigir qualquer par abaixo de 4,5:1 para texto ou 3:1 para componentes/estados.
- [x] 5.5 Verificar `prefers-reduced-motion` e estados que não dependem apenas de cor; documentar o resultado da inspeção.
- [x] 5.6 Adicionar ou atualizar capturas Playwright dos fluxos principais nos dois temas e em desktop/320 px; revisar as imagens e registrar as limitações da comparação visual.

## 6. Testes, documentação e integração

- [x] 6.1 Atualizar os testes Vitest afetados por rótulos, estrutura e componentes; verificar `npm test` com todos os testes aprovados.
- [ ] 6.2 Atualizar os seletores e jornadas Playwright para roles/nomes estáveis; verificar `npx playwright test` com as jornadas das Fases 1–5 verdes.
- [x] 6.3 Executar `npm run build` e confirmar que os orçamentos de bundle continuam válidos.
- [x] 6.4 Atualizar `README.md` com o tema, o guia visual e a forma de revisar as telas; verificar os links e comandos documentados.
- [x] 6.5 Registrar implementação, comandos, resultados, capturas, contraste, limitações e pendências em `docs/fases/refino-visual-frontend.md`; verificar que nenhuma evidência declara conformidade WCAG não executada.
- [x] 6.6 Executar `openspec validate --all --strict` e corrigir qualquer falha; confirmar a mudança pronta para revisão.
- [x] 6.7 Revisar a paridade nos dois sentidos com os protótipos: todo cenário coberto está representado e nenhum controle, estado ou funcionalidade extra foi introduzido; registrar divergências de CSS/Tailwind e de dados sintéticos.

## Workflow follow-up

- Revisar o diff e dividir a implementação em commits atômicos em português, no padrão Conventional Commits.
- Abrir PR da feature branch para `main` com o template de `.github/pull_request_template.md`, rastreabilidade ao PRD §5.7/TDD DT-28 e §4.5, evidências e pendências.
- Aplicar labels informativas/contextuais disponíveis no repositório, sem criar labels globais.
- Arquivar a mudança somente após revisão, aprovação e verificações exigidas.
