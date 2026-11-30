# Refino visual e de linguagem do frontend

**Data da implementação:** 30/11/2026  
**Branch:** `feat/refino-visual-frontend`  
**Escopo:** PRD §5.7, TDD DT-28/§4.5 e mudança OpenSpec `refino-visual-frontend`. Aplicação local; sem alteração de API, banco, permissões, cálculos ou publicação.

## 1. Entregue

- Tokens semânticos de fundo, superfície, borda, texto, marca, estados, foco, tipografia, espaçamento e raio em `src/styles.css`.
- Temas claro e escuro em todas as telas. O tema inicial segue a preferência do sistema; a alternância manual grava apenas `estacionamento.tema` em `localStorage`. JWT, refresh e sessão continuam somente em memória.
- Script inline em `src/index.html` para aplicar o tema antes da primeira pintura.
- `TemaService`, `AlternadorTema`, `CabecalhoPagina`, `Alerta`, `EstadoVazio` e `AjudaContextual` como componentes compartilhados.
- Tooltip contextual por `?` (explicação) e `!` (atenção/limitação), inline ao lado de título, campo ou ação. Abre por hover, foco, clique/toque e fecha por Escape, perda de foco, clique fora, rolagem ou redimensionamento. O alvo interativo permanece com 24 px e o glifo visual é compacto (~20 px).
- Remoção das seções “Como funciona” e cartões laterais de ajuda. Erros, bloqueios e pendências continuam visíveis como alertas.
- Navegação em **sidebar retrátil** com grupos Operação e Administração, modo ícone-only no desktop e drawer no mobile. Check-in aparece antes de Fila de retiradas. O item atual usa `aria-current="page"`.
- Ações do topo em **dropdown de conta**, com identificação do funcionário e seções Aparência e Sessão; tema e logout não ficam lado a lado.
- Migração das telas de login, área de trabalho, vagas, atendimentos, check-in, fila e pedido de retirada, caixa, entrega, tarifas, funcionários, administração, acesso negado e fotos de vistoria.
- Guia de tokens, componentes, temas, tooltip, linguagem e acessibilidade em `docs/experiencia-visual.md`; README atualizado.

## 2. Capturas

As capturas foram geradas contra a SPA local, com a API interceptada por dados sintéticos no Playwright. Nenhum dado real é usado.

| Tela | Arquivo |
| --- | --- |
| Login claro | [login-claro.png](evidencias/refino-visual/login-claro.png) |
| Login escuro | [login-escuro.png](evidencias/refino-visual/login-escuro.png) |
| Área de trabalho clara | [dashboard-claro.png](evidencias/refino-visual/dashboard-claro.png) |
| Sidebar expandida | [sidebar-expandida.png](evidencias/refino-visual/sidebar-expandida.png) |
| Sidebar recolhida | [sidebar-recolhida.png](evidencias/refino-visual/sidebar-recolhida.png) |
| Sidebar mobile aberta | [sidebar-mobile-aberta.png](evidencias/refino-visual/sidebar-mobile-aberta.png) |
| Dropdown de conta claro | [menu-conta-claro.png](evidencias/refino-visual/menu-conta-claro.png) |
| Dropdown de conta escuro | [menu-conta-escuro.png](evidencias/refino-visual/menu-conta-escuro.png) |
| Área de trabalho escura | [dashboard-escuro.png](evidencias/refino-visual/dashboard-escuro.png) |
| Check-in claro | [check-in-claro.png](evidencias/refino-visual/check-in-claro.png) |
| Check-in com tooltip | [check-in-tooltip.png](evidencias/refino-visual/check-in-tooltip.png) |
| Check-in em 320 px | [check-in-320.png](evidencias/refino-visual/check-in-320.png) |
| Fila de retiradas | [fila-retiradas-claro.png](evidencias/refino-visual/fila-retiradas-claro.png) |
| Caixa | [caixa-claro.png](evidencias/refino-visual/caixa-claro.png) |
| Entrega | [entrega-claro.png](evidencias/refino-visual/entrega-claro.png) |
| Funcionários | [funcionarios-claro.png](evidencias/refino-visual/funcionarios-claro.png) |
| Tarifas | [tarifas-claro.png](evidencias/refino-visual/tarifas-claro.png) |

## 3. Verificações executadas

Ambiente: Linux x86-64, Node 26.13.1, npm 12.2.2, Chromium do Playwright 1.65.1.

| Verificação | Comando | Resultado |
| --- | --- | --- |
| Build da SPA | `npm run build` | Sucesso; bundle inicial 422,61 kB e CSS 28,90 kB. |
| Vitest | `npm test -- --run` | **99 aprovados** em 21 arquivos, incluindo tema, ajuda contextual, shell e telas migradas. |
| Playwright do refinamento | `E2E_SPA_URL=http://127.0.0.1:4200 npx playwright test e2e/refino-visual.spec.ts` | **2 aprovados**: tema/tooltip/320 px e login + tooltip somente por teclado. |
| Playwright do alinhamento | `E2E_SPA_URL=http://127.0.0.1:4200 npx playwright test e2e/alinhamento-campos.spec.ts` | **2 aprovados**: ações alinhadas ao controle em todas as telas, inclusive após validação, e coluna única em 420 px. |
| Listagem Playwright completa | `npx playwright test --list` | **29 testes** reconhecidos em 8 arquivos. |
| OpenSpec | `openspec validate --all --strict` | **20 itens aprovados, 0 falhas**. |

### 3.1. Correção do alinhamento de ações com validação (30/11/2026)

A primeira entrega alinhava o botão ao rodapé do campo. Quando a validação acrescentava uma mensagem `.erro` abaixo do controle, o rodapé do campo descia e o botão acompanhava, quebrando o alinhamento horizontal. A correção em `src/styles.css`:

- alinha `.linha-campos > .campo-acao` à linha do controle (rótulo de 13 px com entrelinha de 1,5 + 5 px de espaçamento), independentemente da mensagem de erro;
- remove o deslocamento quando a grade colapsa em uma coluna, usando `container-type: inline-size` e `@container (max-width: 391px)`;
- preserva `.campo-acao` fora de `.linha-campos` (por exemplo, a leitura do documento no pedido de retirada) sem deslocamento adicional;
- cobre vagas, tarifas, atendimentos, fila de retiradas, pedido de retirada e caixa.

O teste `e2e/alinhamento-campos.spec.ts` mede o topo do controle e do primeiro botão em 1280 px, confirma a mensagem de erro de vagas e tarifas e verifica a ausência de sobreposição em 420 px.

## 4. Contraste

Pares medidos com a fórmula WCAG:

| Tema | Par | Contraste |
| --- | --- | --- |
| Claro | Texto principal / superfície | 17,28:1 |
| Claro | Texto suave / superfície | 6,74:1 |
| Claro | Texto fraco / superfície | 4,54:1 |
| Claro | Marca / superfície | 5,67:1 |
| Claro | Texto do botão / marca | 5,67:1 |
| Claro | Borda de controle / superfície | 3,68:1 |
| Escuro | Texto principal / superfície | 14,62:1 |
| Escuro | Texto suave / superfície | 8,54:1 |
| Escuro | Texto fraco / superfície | 6,37:1 |
| Escuro | Marca / superfície | 10,23:1 |
| Escuro | Texto do botão / marca | 11,31:1 |
| Escuro | Borda de controle / superfície | 3,88:1 |

Todos os pares de texto ficaram acima de 4,5:1 e as bordas de controles acima de 3:1. O contraste foi medido nos tokens, não declarado como conformidade WCAG.

## 5. Acessibilidade e responsividade

- Tooltip abre por foco e clique, fecha com Escape e devolve o foco; o alvo interativo mede 24 px.
- Jornadas Vitest e Playwright cobrem resumo de erro focado, `aria-invalid`, `aria-describedby`, diálogos, retorno de foco e ausência de armadilha.
- Layout verificado em 1280 px e 320 px sem rolagem horizontal da página. A sidebar recolhe para 72 px no desktop e abre como drawer de 280 px no mobile, com overlay, Escape e fechamento ao navegar.
- Cabeçalho e cartões quebram linha em telas estreitas; as margens horizontais do cabeçalho acompanham o conteúdo principal nos estados expandido e recolhido. A captura de check-in em 320 px registra o resultado.
- `prefers-reduced-motion` desativa animações não essenciais no CSS.
- A preferência de tema é a única chave local; o teste automatizado confirma `['estacionamento.tema']`.

## 6. Divergências intencionais dos protótipos

- A implementação usa Tailwind CSS nativo e variáveis de tema; os protótipos usam CSS puro autossuficiente.
- O shell implementado usa uma faixa de navegação em linha própria para manter todos os itens visíveis; o protótipo concentra a navegação em uma única linha em desktop largo.
- As autorizações administrativas do caixa continuam em blocos recolhíveis (`details`) por serem formulários secundários, não tutoriais. As explicações de ajuda usam exclusivamente o tooltip `?`/`!`.
- Dados de placa, nomes, valores e horários nas capturas são sintéticos.

## 7. Limitações e pendências

- A suíte Playwright completa depende de `E2E_*`, banco e API locais; nesta execução foram feitos a listagem dos 29 testes, os testes isolados de tema/tooltip/teclado/320 px, alinhamento de campos e vistorias, além da inspeção visual com API interceptada. As jornadas completas devem ser executadas no ambiente de integração antes do merge; a tarefa 6.2 da mudança permanece pendente por essa dependência.
- A revisão manual com tecnologia assistiva e a declaração de conformidade WCAG 2.2 AA não foram executadas nesta evidência; o alvo permanece, sem declaração de conformidade.
- Não houve alteração de API, migrations, R2, Azure, CI ou publicação.
- O item de archive da mudança permanece para depois da revisão, aprovação e execução das verificações exigidas no PR.
