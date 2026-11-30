# Design

## Context

A SPA usa Angular 22 standalone, Signals, Zoneless e Tailwind CSS 4.3.5. Cada tela repete cadeias extensas de utilitários, e o corpo principal acumula parágrafos técnicos, avisos duplicados e notas que competem com a ação. O shell atual é somente escuro e a navegação não separa operação de administração. O PRD §5.7 e o TDD DT-28/§4.5 definem o recorte; esta mudança não altera API, banco, permissões ou cálculos.

## Goals / Non-Goals

**Goals:**

- Criar tokens semânticos e componentes compartilhados que substituam a estilização isolada em todas as telas.
- Entregar temas claro e escuro equivalentes, com preferência inicial do sistema e alternância manual persistida.
- Reduzir a densidade textual no caminho principal, movendo detalhes para tooltips contextuais acionados por ícone.
- Manter ou melhorar acessibilidade, responsividade e consistência de estados.
- Preservar todos os comportamentos cobertos pelas especificações e permitir atualização incremental dos testes.

**Non-Goals:**

- Adicionar funcionalidades, rotas, campos, relatórios ou regras de negócio.
- Trocar Angular, Tailwind, componentes nativos ou adotar Angular Material/design system externo.
- Criar temas por perfil, editor de tema, internacionalização ou preferências além de claro/escuro.
- Alterar contratos HTTP, migrations, segurança, retenção, polling ou cálculos.
- Declarar conformidade WCAG ou validar tecnologia assistiva apenas por esta implementação.

## Decisions

### 1. Tokens CSS semânticos em vez de paleta por tela

Definir em `src/styles.css`, usando `@theme` e CSS custom properties, tokens de fundo, superfície, borda, texto, marca, sucesso, atenção, perigo, foco e contraste de botão. As telas usam classes semânticas, não valores `slate-*`/`sky-*` repetidos. Alternativa descartada: manter utilitários por tela, que perpetuaria inconsistência e dificultaria os dois temas.

### 2. Tema por atributo no elemento raiz e preferência não sensível

O tema é aplicado em `<html data-tema="claro|escuro">`, com `color-scheme` correspondente. Um script inline mínimo em `index.html` lê `estacionamento.tema` ou `prefers-color-scheme` antes da primeira pintura para evitar flash. Um `TemaService` Angular expõe o tema atual, alterna e persiste somente a preferência. O alternador fica na navbar do shell e permanece visível no login. JWT, refresh e dados de sessão continuam fora de `localStorage`, `sessionStorage` e IndexedDB conforme `shell-acesso-frontend`. Alternativa descartada: tema apenas por classe em `body`, que atrasa a aplicação inicial e não informa `color-scheme` aos controles nativos.

### 3. Componentes compartilhados pequenos e CSS de componentes

Concentrar em `@layer components` as classes `pagina`, `cartao`, `botao*`, `campo`, `alerta*`, `badge*`, `tabela` e `estado-vazio`. Criar componentes standalone apenas para comportamento reutilizável: `app-cabecalho-pagina`, `app-alerta`, `app-ajuda-tooltip`, `app-estado-vazio` e `app-alternador-tema`. Alternativa descartada: criar um componente Angular para cada elemento visual, o que aumenta indirection e o custo de migração sem ganho proporcional.

### 4. Tooltip contextual acionado por ícone `?`/`!`

A ajuda é um botão de ícone inline ao lado do título, campo ou ação relacionada: `?` para explicação e `!` para atenção/limitação. O tooltip usa `role="tooltip"`, `aria-expanded`, `aria-controls` e `aria-describedby`, abre por hover, foco de teclado e clique/toque, e fecha com Escape, perda de foco ou clique fora. O conteúdo é compacto (no máximo alguns itens), com largura limitada e posicionamento ajustado à viewport para não cortar em telas estreitas; a posição é recalculada ao abrir e o tooltip fecha ao rolar ou redimensionar. O glifo é compacto (~20 px visuais) dentro de um alvo interativo de 24 px, preservando o mínimo de toque. Erros, bloqueios e pendências permanecem no fluxo principal com `role="alert"`/`status`; o tooltip nunca é o único lugar de uma informação que impede concluir a tarefa.

Alternativas descartadas: `details/summary` em seção própria, que foi o padrão anterior e ainda ocupava espaço no layout; `title` nativo apenas no hover, inacessível a teclado e toque; modal para toda explicação, com custo e interrupção desproporcionais.

### 5. Sidebar retrátil com ícones

O topo mantém apenas a marca, o acesso ao menu e um dropdown de conta; tema e logout ficam dentro dele, separados por contexto. A navegação migra para uma sidebar fixa abaixo do cabeçalho, com grupos **Operação** e **Administração**, ícones e item atual marcado por `aria-current="page"`. No desktop, a sidebar abre com 248 px e pode ser recolhida para 72 px, exibindo apenas ícones; os textos permanecem no DOM como conteúdo acessível. No mobile, vira um drawer de 280 px aberto pelo botão do cabeçalho, com overlay e fechamento por overlay, Escape ou clique em um item. O estado de recolhimento é somente em memória: não cria nova preferência persistida. Alternativas descartadas: manter a faixa superior, que consome largura e comprime telas de operação; sidebar fixa sem recolhimento, que reduz a área útil em telas menores.

### 6. Migração em três ondas

1. Tokens, shell, login e componentes base.
2. Telas operacionais: área de trabalho, consulta, check-in, retiradas/caixa e entrega.
3. Telas administrativas e revisão transversal.

Cada onda mantém os testes verdes e pode ser revertida isoladamente. Não há migração de dados.

### 7. Linguagem e conteúdo

Adotar um guia curto em `docs/experiencia-visual.md`: título orientado à tarefa, contexto de no máximo uma frase, ação principal no início, termos proibidos no caminho principal, mensagens com fato → impacto → próxima ação. Regras completas vão para os tooltips contextuais. Alternativa descartada: reescrever toda a documentação de produto na UI, que reproduz o problema atual.

## Prototype

Os protótipos ficam em `prototypes/` e usam CSS inline com os mesmos tokens e componentes descritos acima, sem CDN ou dependência externa:

| Arquivo | Cobertura visual |
| --- | --- |
| `login.html` | Tema, validação, foco e resumo de erro. |
| `area-de-trabalho.html` | Shell, sidebar retrátil, sessão, atalhos e tooltip de sessão. |
| `consulta-operacional.html` | Abas Vagas/Atendimentos, filtros, estados, leitura sensível e tooltips inline. |
| `check-in.html` | Formulário completo, validação, fotos opcionais e confirmação. |
| `retiradas-e-caixa.html` | Fila, novo pedido, caixa, acerto, ajustes administrativos e tooltips inline. |
| `entrega.html` | Vistoria, prontidão, fotos, diálogo de confirmação e recibo. |
| `administracao.html` | Funcionários, tarifas, histórico e tooltips inline. |

A biblioteca visual é o próprio Tailwind CSS 4.3.5 já adotado; os protótipos reproduzem os tokens em CSS puro porque um documento `file://` não executa o build do Tailwind. A implementação usará as classes nativas do Tailwind e as variáveis do tema, preservando a equivalência visual. Os protótipos usam os ícones `?` e `!` como único ponto de ajuda contextual; não há blocos “Como funciona” nem cartões laterais de tutorial. Não há `[unspecified]` que altere comportamento. As abas dos protótipos apenas reúnem telas existentes para revisão; a implementação mantém as rotas atuais.

## Risks / Trade-offs

- **Migração ampla em um único change** → dividir em ondas, manter testes por tela e evitar alterações de comportamento no mesmo commit.
- **Contraste insuficiente em um dos temas** → fixar pares de tokens com contraste medido, revisar texto/componentes e testar estados desabilitados/foco.
- **Persistência de tema confundida com persistência de sessão** → documentar e testar que apenas `estacionamento.tema` é gravado; tokens e sessão continuam em memória.
- **Testes quebrados por texto/rótulo** → atualizar seletores para roles/nomes estáveis e evitar depender de parágrafos explicativos.
- **Tooltip esconder informação necessária** → manter bloqueios, erros e limites acionáveis no fluxo principal; o tooltip é complementar e usa `?`/`!` apenas quando o conteúdo é explicativo.
- **Tooltip cortado ou inacessível em tela estreita/toque** → largura limitada, posicionamento ajustado à viewport, abertura por toque e teste em 320 px; nunca depender apenas de hover.
- **Excesso de componentes/abstração** → limitar componentes Angular aos comportamentos reutilizáveis e usar CSS semântico para o restante.
- **Regressão de acessibilidade em telas densas** → jornadas por teclado, zoom 200%, viewport 320 px e inspeção manual nos dois temas.

## Migration Plan

1. Introduzir tokens, script de tema, serviço e alternador; manter o visual antigo funcionando até a primeira onda.
2. Migrar shell/login e componentes base; atualizar testes do shell e login.
3. Migrar telas operacionais em ondas; atualizar Vitest/Playwright por tela.
4. Migrar administração; revisar todas as telas nos dois temas e viewports.
5. Publicar evidências e atualizar README/guia visual. Rollback = reverter a SPA; a preferência local de tema é inofensiva e ignorada por versões anteriores. Não há migração de banco.

## Open Questions

Nenhuma pendência que altere specs, abordagem ou tarefas. A revisão manual de contraste/tecnologia assistiva será registrada após a implementação, sem declarar conformidade antecipada.
