# experiencia-visual Specification

## Purpose

Define uma linguagem visual única, temas claro e escuro, hierarquia clara, divulgação progressiva de explicações e componentes acessíveis para todas as telas da SPA, sem alterar regras de negócio ou segurança.

## Requirements

### Requirement: Sistema visual único com tokens

A SPA SHALL expressar cores, superfícies, bordas, tipografia, espaçamento, raios e foco por tokens semânticos e componentes compartilhados, mantendo a mesma linguagem visual em todas as telas.

#### Scenario: Tela aderente ao sistema

- **WHEN** qualquer tela autenticada, login ou acesso negado é inspecionada
- **THEN** ela usa os tokens e componentes compartilhados do sistema visual, sem paleta, tipografia ou padrão de foco definido localmente

#### Scenario: Evolução de um componente

- **WHEN** um novo estado ou variante visual é necessário
- **THEN** ele reutiliza um componente existente ou evolui o sistema de forma central, sem duplicar a combinação de utilitários na tela

### Requirement: Temas claro e escuro equivalentes

A SPA SHALL oferecer temas claro e escuro em todas as telas, iniciar conforme a preferência do sistema, permitir alternância manual acessível e persistir somente a preferência visual, mantendo JWT, refresh e dados de sessão exclusivamente em memória.

#### Scenario: Primeira visita sem preferência salva

- **WHEN** a SPA é aberta sem preferência visual persistida e o sistema operacional prefere tema escuro
- **THEN** a interface inicia no tema escuro sem piscar o tema oposto

#### Scenario: Alternância manual persistida

- **WHEN** o funcionário alterna para o tema claro e recarrega a página
- **THEN** a aplicação mantém o tema claro na tela de login e nas telas seguintes, sem restaurar a sessão

#### Scenario: Nenhum dado de sessão no armazenamento

- **WHEN** o armazenamento local é inspecionado após alternar o tema e autenticar
- **THEN** existem apenas preferências visuais permitidas, sem JWT, refresh, credenciais ou dados de negócio

#### Scenario: Alternador acessível

- **WHEN** o alternador de tema recebe foco ou é acionado por teclado
- **THEN** ele tem nome acessível, indica o tema atual e altera a interface sem remover o foco do controle

### Requirement: Hierarquia e ação principal

Cada tela SHALL apresentar um título principal, no máximo uma frase curta de contexto e uma ação principal evidente; ações secundárias SHALL NOT competir visualmente com a conclusão da tarefa.

#### Scenario: Ação principal na primeira dobra

- **WHEN** uma tela operacional é aberta em viewport de 320 px
- **THEN** o título, o contexto essencial e a ação principal são identificáveis sem rolagem horizontal da página

#### Scenario: Ações secundárias subordinadas

- **WHEN** a tela oferece ações auxiliares, como voltar, atualizar ou acionar um tooltip de ajuda
- **THEN** elas são visualmente secundárias e não se confundem com a ação que conclui a tarefa

### Requirement: Ajuda contextual por ícone com tooltip

Detalhes de regra, segurança, imutabilidade, idempotência e funcionamento interno SHALL ficar em tooltip contextual compacto, acionado por ícone `?` (explicação) ou `!` (atenção/limitação) ao lado do título, campo ou ação, sem criar seção própria; erros e bloqueios que impedem a tarefa SHALL permanecer visíveis e textuais.

#### Scenario: Ícone inline sem seção própria

- **WHEN** uma tela oferece ajuda sobre uma regra ou limitação
- **THEN** o ícone correspondente aparece ao lado do título, campo ou ação relacionada, e nenhum bloco ou cartão separado de tutorial ocupa o layout

#### Scenario: Ícone escolhido pelo tipo de conteúdo

- **WHEN** o conteúdo é uma explicação de funcionamento
- **THEN** o ícone `?` é exibido; quando o conteúdo é uma atenção ou limitação, o ícone `!` é exibido

#### Scenario: Tooltip fechado por padrão

- **WHEN** a tela é carregada
- **THEN** o tooltip está fechado e a tarefa pode ser concluída sem abri-lo

#### Scenario: Abertura e fechamento acessíveis

- **WHEN** o ícone recebe foco, é clicado ou é tocado
- **THEN** o tooltip abre com associação semântica, nome acessível e sem armadilha de foco; Escape, perda de foco ou clique fora fecham o tooltip e devolvem o foco ao ícone quando aplicável

#### Scenario: Ícone compacto com alvo de toque

- **WHEN** o ícone de ajuda é exibido em uma tela sensível ao toque
- **THEN** o glifo permanece compacto, mas a área interativa tem pelo menos 24 px e não sobrepõe outros controles

#### Scenario: Bloqueio permanece visível

- **WHEN** uma condição impede concluir a tarefa, como falta de vistoria, saldo pendente ou conferência divergente
- **THEN** o bloqueio aparece em texto no caminho principal, com a próxima ação possível, e não apenas dentro do tooltip

#### Scenario: Sem explicação duplicada

- **WHEN** uma regra ou aviso é exibido na tela
- **THEN** ele aparece uma única vez no caminho principal ou no tooltip, sem repetição entre cabeçalho, dica e rodapé

### Requirement: Linguagem operacional

Textos visíveis SHALL usar vocabulário da operação e informar o que ocorreu, o impacto e a próxima ação, sem exigir termos de implementação no caminho principal.

#### Scenario: Auditoria de termos técnicos

- **WHEN** os textos visíveis das telas são revisados
- **THEN** termos como `Idempotency-Key`, `snapshot`, `append-only`, `polling`, `DTO`, `no-store`, `AES` e `bearer` não aparecem no caminho principal

#### Scenario: Mensagem acionável

- **WHEN** uma operação falha ou é recusada
- **THEN** a mensagem identifica o que aconteceu, o impacto e a correção ou nova tentativa permitida

#### Scenario: Detalhe técnico quando necessário

- **WHEN** um detalhe técnico é necessário para entender uma garantia ou limitação
- **THEN** ele aparece no tooltip contextual em linguagem de operação, sem substituir o aviso acionável

### Requirement: Componentes e estados consistentes

Botões, campos, alertas, indicadores, cartões, tabelas e estados de carregamento, vazio, erro, sucesso e pendência SHALL ter aparência, semântica e comportamento consistentes entre telas, sem comunicar estado apenas por cor.

#### Scenario: Mesmo estado, mesma leitura

- **WHEN** duas telas apresentam o mesmo estado semântico, como erro, sucesso ou pendência
- **THEN** ambas usam o mesmo padrão visual, o mesmo tipo de anúncio assistivo e um texto que identifica o estado

#### Scenario: Estado vazio orienta a próxima ação

- **WHEN** uma lista ou consulta não retorna itens
- **THEN** o estado vazio é anunciado, explica por que está vazio e indica a próxima ação permitida

#### Scenario: Estado sem depender de cor

- **WHEN** um indicador de situação é exibido
- **THEN** ele inclui texto ou outro sinal além da cor

### Requirement: Acessibilidade e preservação de comportamento

O refinamento SHALL manter o alvo WCAG 2.2 AA nos dois temas, com foco visível, operação por teclado, landmarks, rótulos, zoom de 200%, layout a partir de 320 px e movimento reduzido, sem alterar autenticação, autorização, idempotência, polling, leituras sensíveis, cálculos ou garantias de sessão.

#### Scenario: Jornada somente por teclado

- **WHEN** o funcionário percorre login, check-in e registro de pagamento usando somente teclado
- **THEN** todos os controles são alcançáveis, o foco é visível e cada etapa pode ser concluída sem mouse

#### Scenario: Contraste nos dois temas

- **WHEN** cores de texto, componentes e estados são medidas nos temas claro e escuro
- **THEN** o contraste atende aos mínimos aplicáveis e nenhum estado depende apenas de cor

#### Scenario: Zoom e viewport estreito

- **WHEN** a interface é usada com zoom de 200% ou em viewport de 320 px
- **THEN** conteúdo, ações e mensagens permanecem acessíveis, sem sobreposição ou perda de informação

#### Scenario: Comportamentos existentes preservados

- **WHEN** as suítes de regressão são executadas após o refinamento
- **THEN** autenticação, perfis, polling, leituras explícitas, idempotência, cálculos e entrega continuam com o comportamento especificado, e os tokens permanecem apenas em memória

#### Scenario: Movimento reduzido

- **WHEN** o sistema operacional solicita movimento reduzido
- **THEN** animações não essenciais são suprimidas sem esconder estados ou feedback
