# Experiência visual e linguagem da SPA

**Escopo:** sistema visual, temas claro/escuro, componentes, ajuda contextual e regras de linguagem da interface. Complementa o PRD §5.7 e o TDD DT-28/§4.5.

## 1. Princípios

- Uma tarefa principal por tela, com a ação que conclui o trabalho evidente.
- Título curto, no máximo uma frase de contexto e nenhuma explicação técnica no caminho principal.
- Regras e detalhes ficam em tooltip contextual; erros e bloqueios continuam visíveis.
- O mesmo estado deve ter a mesma leitura em todas as telas.
- A interface funciona por teclado, toque, zoom de 200% e viewport a partir de 320 px.
- JWT, refresh e dados de sessão nunca são persistidos. A única preferência local é `estacionamento.tema`.

## 2. Tokens

Os tokens ficam em `src/styles.css` e são aplicados por `data-tema="claro|escuro"` no elemento `html`. Não use cores literais nas telas; use as classes semânticas.

| Token | Uso |
| --- | --- |
| `--fundo` / `--fundo-alt` | Fundo da página e áreas rebaixadas |
| `--superficie` / `--superficie-2` | Cartões, campos e blocos internos |
| `--borda` / `--borda-forte` | Bordas comuns e controles |
| `--texto` / `--texto-suave` / `--texto-fraco` | Hierarquia de texto |
| `--marca` / `--marca-forte` / `--marca-suave` / `--marca-contraste` | Ações primárias e destaque |
| `--sucesso`, `--alerta`, `--perigo` e variantes `*-suave` | Estados semânticos |
| `--foco` | Anel de foco visível |
| `--raio` / `--raio-pequeno` | Cantos de cartões e controles |
| `--sombra` | Elevação de cartões |

## 3. Tema

- O script inline em `src/index.html` aplica o tema antes da primeira pintura.
- `TemaService` lê a preferência salva, depois a preferência do sistema; a alternância manual grava somente `estacionamento.tema`.
- O alternador fica na navbar do shell, visível também na tela de login, e é um botão com nome acessível (`Mudar para tema claro/escuro`) e `aria-pressed`.
- Tema e sessão ficam em grupos visuais separados dentro de um dropdown de conta, aberto pelo botão com avatar/nome.
- Os dois temas devem manter contraste mínimo de 4,5:1 para texto e 3:1 para componentes/estados. A medição atual está registrada em `docs/fases/refino-visual-frontend.md`.

## 4. Componentes e classes

- Estrutura: `.pagina`, `.cabecalho-pagina`, `.olho`, `.titulo-pagina`, `.contexto`, `.acoes-pagina`.
- Grades: `.grade`, `.grade-2`, `.grade-3`.
- Superfícies: `.cartao`, `.cartao-cabecalho`, `.cartao-corpo`, `.metricas`, `.metrica`.
- Ações: `.botao`, `.botao-primario`, `.botao-secundario`, `.botao-perigo`, `.botao-texto`, `.botao-pequeno`.
- Formulários: `.campo`, `.linha-campos`, `.campo-acao`, `.dica`, `.erro`, `.obrigatorio`. Em `.linha-campos`, `.campo-acao` acompanha a linha do controle (rótulo + 5 px) e não o rodapé do campo, para não descer quando a validação exibe `.erro`; em uma coluna o deslocamento é removido por container query.
- Feedback: `.alerta-*`, `.badge-*`, `.carregando`, `.estado-vazio`.
- Dados: `.tabela-rolagem`, `.mono`, `.lista-itens`.
- Grades de vagas: `.grade-vagas`, `.vaga-tile`, `.vaga-livre`, `.vaga-ocupada`, `.grupo-vagas`, `.barra-layout`, `.painel-vaga`, `.detalhe-flutuante`. O retângulo é um botão com nome acessível completo e mostra apenas o código; a situação usa cor, padrão e legenda, não apenas a cor.
- Componentes Angular compartilhados: `app-cabecalho-pagina`, `app-alerta`, `app-ajuda-contextual`, `app-estado-vazio`, `app-alternador-tema`.

## 5. Ações da conta

- O topo tem um único botão de conta, com avatar, nome e indicador de abertura.
- O dropdown mostra a identificação do funcionário e separa **Aparência** (tema) de **Sessão** (sair).
- O menu fecha com Escape, clique fora ou após sair; o foco retorna ao botão da conta ao fechar por Escape.
- No login, sem sessão, permanece apenas o alternador de tema na navbar.

## 6. Navegação

- A navegação autenticada fica em uma sidebar abaixo do cabeçalho.
- No desktop, alterna entre 248 px com rótulos e 72 px somente com ícones; os rótulos continuam disponíveis para tecnologias assistivas.
- No mobile, abre como drawer de 280 px, com overlay, botão de fechar, Escape e fechamento ao selecionar um item.
- O item atual usa `aria-current="page"`; o alternador usa `aria-expanded` e `aria-controls`.
- O estado recolhido/aberto fica apenas em memória e não é persistido.
- As margens horizontais do cabeçalho acompanham a coluna do conteúdo principal nos estados expandido e recolhido.

## 7. Tooltip contextual

- `app-ajuda-contextual` usa `?` para explicação e `!` para atenção/limitação.
- O ícone é inline ao lado de título, campo ou ação; não cria seção de tutorial.
- O alvo interativo tem 24 px; o glifo visual é compacto (~20 px).
- Abre por hover, foco de teclado e clique/toque. Fecha com Escape, perda de foco, clique fora, rolagem ou redimensionamento.
- Usa `role="tooltip"`, `aria-expanded`, `aria-controls` e `aria-describedby`.
- O conteúdo deve ser curto (idealmente até cinco itens). Erros e bloqueios nunca ficam somente no tooltip.

## 8. Linguagem

- Prefira verbos de operação: registrar, conferir, consultar, acertar, confirmar.
- Mensagens seguem fato → impacto → próxima ação.
- Evite no caminho principal: `Idempotency-Key`, `snapshot`, `append-only`, `polling`, `DTO`, `no-store`, `AES`, `bearer` e nomes de tabelas/classes.
- Use “atendimento”, “vistoria”, “pedido”, “entrega”, “saldo”, “diária”, “vaga” e “identificador”.
- Não repita a mesma regra no cabeçalho, em uma dica e no rodapé.

## 9. Acessibilidade

- Mantenha landmarks, um `h1` por tela e rótulos associados aos campos.
- Bordas de controles usam `--borda-forte` para atingir 3:1; textos auxiliares usam `--texto-suave` ou `--texto-fraco`, ambos acima de 4,5:1 nos temas atuais.
- Resumos de erro recebem foco e os campos inválidos usam `aria-invalid`/`aria-describedby`.
- Diálogos usam `role="dialog"`, `aria-modal`, foco inicial e retorno do foco ao disparador.
- Estados não podem depender apenas de cor.
- Respeite `prefers-reduced-motion`.
- Uma revisão manual de teclado, contraste e tecnologia assistiva deve ser registrada antes de declarar conformidade WCAG 2.2 AA.

## 10. Vistorias e documento

- Ao abrir o detalhe do atendimento ou a operação de retirada, as vistorias textuais de entrada e saída aparecem automaticamente para os perfis autorizados.
- As fotos confirmadas são carregadas como miniaturas no mesmo contexto, sem o passo “Consultar fotos”; a ampliação continua disponível.
- A vistoria recém-confirmada no check-in permanece visível no cartão de sucesso.
- O documento completo do titular continua sob ação explícita e auditada; não é carregado junto do detalhe.
- Falha de uma vistoria ou foto fica isolada no bloco afetado e não apaga os demais dados.

## 11. Grades de vagas

- A consulta abre em retângulos compactos e mantém a lista como alternativa; as duas usam os mesmos filtros, página e dados.
- Cada retângulo mostra apenas o código, com 58×44, 72×48 ou 88×54 px; livre usa preenchimento sólido e ocupada usa padrão hachurado, sempre com legenda textual e nome acessível completo.
- Agrupe pelo prefixo alfabético do código, ordene naturalmente (`A-1`, `A-2`, `A-10`) e use “Outras” para códigos sem prefixo.
- Grade/lista, agrupamento e tamanho são preferências locais; a chave `estacionamento.vagas.layout` guarda apenas layout, nunca sessão, filtros ou dados de atendimento.
- Hover ou foco abre um detalhe flutuante com identificador, placa, modelo e entrada; clique/toque abre o painel. Documento, vistoria e valores nunca aparecem na consulta de vagas.
- O detalhe fecha ao sair, perder o foco, pressionar Escape, rolar ou redimensionar, e não substitui o painel. O painel usa `role="dialog"`, foco contido, Escape, clique fora e retorno do foco; após polling, atualiza sem fechar e avisa se a vaga sair do filtro.
- No check-in, use radios nativos em retângulos compactos, apenas vagas livres, detalhe por hover/foco, erro associado ao `fieldset` e seleção preservada até a confirmação.
- Alvos de pelo menos 44 px, nomes acessíveis, resumo de livres/ocupadas em `aria-live="polite"`, quebra de linha a partir de 320 px e `prefers-reduced-motion` respeitado.
