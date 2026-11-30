# Refino visual e de linguagem do frontend

## Why

As telas acumularam explicações longas, avisos repetidos e termos de implementação no caminho principal. O resultado é sobrecarga de informação: a pessoa precisa ler parágrafos para descobrir a próxima ação, e regras importantes se misturam com detalhes internos. Antes dos relatórios e da publicação da Fase 6, a SPA precisa de uma base visual e de linguagem estável, consistente e acessível.

## What Changes

- Criar um sistema visual único com tokens semânticos de cor, tipografia, espaçamento, raio e foco, substituindo combinações isoladas de utilitários por componentes compartilhados de página, seção, formulário, alerta, estado e tabela.
- Disponibilizar **temas claro e escuro** em todas as telas, com o tema inicial seguindo a preferência do sistema, alternância manual acessível e persistência local apenas da preferência visual. JWT, refresh e dados de sessão continuam exclusivamente em memória.
- Reorganizar a hierarquia: um `h1` por tela, no máximo uma frase curta de contexto, uma ação principal evidente e ações secundárias subordinadas.
- Substituir a faixa horizontal de navegação por uma **sidebar retrátil** com ícones, grupos Operação/Administração, modo compacto e drawer no mobile, liberando espaço horizontal para o conteúdo.
- Reunir as ações do topo em um **dropdown de conta**, com identificação do funcionário, seção Aparência (tema) e seção Sessão (sair), em vez de controles lado a lado.
- Mover regras detalhadas, limites, segurança, imutabilidade, idempotência e funcionamento interno para tooltip contextual compacto, acionado por ícone `?` (explicação) ou `!` (atenção/limitação) ao lado do título, campo ou ação. O tooltip abre por hover, foco de teclado e clique/toque, fecha com Escape, perda de foco ou clique fora e não ocupa uma seção própria no layout. Erros e bloqueios que impedem a tarefa continuam visíveis.
- Remover os blocos “Como funciona” e cartões laterais de ajuda, mantendo o conteúdo essencial em tooltips e os avisos acionáveis no caminho principal.
- Consolidar avisos duplicados e remover do texto visível termos como `Idempotency-Key`, `snapshot`, `append-only`, `polling`, `DTO`, `no-store`, `AES` e `bearer`, usando vocabulário de operação.
- Padronizar estados de carregamento, vazio, erro, sucesso, pendência e acesso negado em todas as telas.
- Garantir layout utilizável a partir de 320 px, zoom de 200%, operação por teclado, foco visível, contraste WCAG 2.2 AA nos dois temas e estados nunca comunicados apenas por cor.
- Atualizar testes Vitest e Playwright afetados por rótulos, agrupamento de navegação, estrutura e textos; adicionar cobertura de tema, tooltip contextual e ausência de dados de sessão em storage.
- Registrar o recorte no PRD §5.7, no TDD DT-28/§4.5 e em documentação de experiência visual reutilizável.

Fora do escopo: relatórios da Fase 6, novas funcionalidades, novas rotas, mudanças de regra comercial, permissões, contratos da API, cálculos, retenção, polling ou segurança; Angular Material, biblioteca externa de componentes/design system, temas por perfil e dados reais.

## Capabilities

### New Capabilities

- `experiencia-visual`: sistema visual, temas claro/escuro, hierarquia, linguagem operacional, divulgação progressiva, componentes e estados consistentes, responsividade e acessibilidade em todas as telas da SPA.

### Modified Capabilities

<!-- Nenhuma capacidade existente muda de requisito: o refinamento preserva os comportamentos já especificados. -->

## Impact

- **Frontend:** `src/styles.css`, `src/index.html`, shell (`app.html`, `app.ts`), telas de login, área de trabalho, vagas, atendimentos, check-in, fila e pedido de retirada, caixa, entrega, tarifas, funcionários, acesso negado e `shared/`; novo serviço/componente de tema, componente de tooltip contextual e cabeçalho de página.
- **Testes:** Vitest de tema, tooltip e shell; atualização de seletores/textos em Vitest e Playwright; jornadas de teclado e capturas nos dois temas e em viewport estreito.
- **Documentação:** `docs/prd.md` §5.7, `docs/tdd.md` DT-28/§4.5, `README.md` quando aplicável, novo guia de experiência visual e evidências em `docs/fases/`.
- **Sem impacto:** API, banco, migrations, contratos HTTP, permissões, cálculos, retenção, Cloudflare R2 e Azure.
- **Rastreabilidade:** [PRD §5.7](../../../docs/prd.md), [TDD DT-28 e §4.5](../../../docs/tdd.md), protótipos desta mudança e specs de `experiencia-visual`.
