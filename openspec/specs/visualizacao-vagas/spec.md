# visualizacao-vagas Specification

## Purpose

Define como a equipe explora e seleciona vagas em retângulos compactos, com detalhe sob demanda, painel, preferências locais de layout e adaptação a teclado, toque e telas estreitas, sem reservar vaga ou expor dados sensíveis.

## Requirements

### Requirement: Grade interativa da consulta

A consulta de vagas SHALL apresentar uma grade de retângulos compactos como visualização padrão, com alternativa de lista, resumo de vagas livres e ocupadas, legenda de situação e preservação de filtros, página e polling.

#### Scenario: Grade padrão

- **WHEN** um funcionário abre a consulta de vagas e existem vagas para os filtros atuais
- **THEN** a tela mostra retângulos compactos, um por vaga, com apenas o código visível, além do resumo de livres e ocupadas e da legenda de situação

#### Scenario: Alternância para lista

- **WHEN** o funcionário escolhe a visualização em lista
- **THEN** a mesma página, os mesmos filtros e os mesmos dados passam a ser exibidos em lista, com a escolha aplicada imediatamente

#### Scenario: Página ampliada e paginação

- **WHEN** existem mais vagas do que o tamanho da página da grade
- **THEN** a grade carrega até 100 vagas por página, informa o total e permite navegar por todas as páginas sem perder filtros ou visualização

#### Scenario: Atualização periódica preserva contexto

- **WHEN** o polling conclui uma atualização enquanto a grade está aberta
- **THEN** os retângulos e o resumo refletem o estado atual sem apagar filtros, trocar a página ou fechar o painel de detalhe aberto

#### Scenario: Falha preserva os itens exibidos

- **WHEN** uma atualização periódica ou manual falha
- **THEN** a tela informa a falha, mantém os retângulos e filtros atuais e tenta novamente no próximo ciclo sem empilhar requisições

#### Scenario: Estado vazio

- **WHEN** os filtros não encontram nenhuma vaga
- **THEN** a tela mostra um estado vazio textual com ação para limpar os filtros, sem exibir retângulos inventados

#### Scenario: Carregamento inicial

- **WHEN** a primeira carga da consulta ainda não terminou
- **THEN** a tela anuncia o carregamento de forma textual e acessível, sem apresentar uma grade vazia como se fosse resultado definitivo

### Requirement: Retângulo compacto de vaga

Cada vaga SHALL ser representada por um retângulo pequeno com apenas o código visível, usando cor e padrão para distinguir livre de ocupada, nome acessível completo e legenda de situação; os dados operacionais aparecem sob demanda.

#### Scenario: Apenas a designação visível

- **WHEN** a grade é exibida
- **THEN** cada retângulo mostra somente o código da vaga, sem placa, modelo, identificador, horário ou situação escrita dentro dele

#### Scenario: Vaga livre

- **WHEN** a vaga não possui ocupação aberta
- **THEN** o retângulo usa o tratamento visual de livre e seu nome acessível informa “Vaga <código>, livre”

#### Scenario: Vaga ocupada

- **WHEN** a vaga possui ocupação aberta
- **THEN** o retângulo usa o tratamento visual de ocupada e seu nome acessível inclui código, situação, placa, modelo, entrada e identificador do atendimento atual

#### Scenario: Situação não depende apenas de cor

- **WHEN** a grade é lida visualmente ou por tecnologia assistiva
- **THEN** livre e ocupada se distinguem por cor, padrão visual, legenda textual e nome acessível, sem depender apenas da cor do retângulo

#### Scenario: Dados operacionais para os três perfis

- **WHEN** Administrador, Caixa ou Manobrista abre o detalhe de uma vaga ocupada
- **THEN** os três recebem a mesma projeção operacional e nenhum deles recebe documento, vistoria, valores ou dados financeiros pela consulta de vagas

#### Scenario: Ocupação sem detalhe disponível

- **WHEN** a consulta informa a vaga como ocupada sem os dados operacionais do atendimento
- **THEN** o retângulo continua mostrando apenas o código e o detalhe informa somente a situação, sem inventar placa, modelo, identificador ou horário

### Requirement: Detalhe sob demanda na grade

Passar o mouse ou focar um retângulo SHALL mostrar um detalhe flutuante com código, situação e, quando ocupada, identificador, placa, modelo e entrada; o detalhe SHALL fechar ao sair, perder o foco ou pressionar Escape e SHALL NOT substituir o painel aberto por clique ou toque.

#### Scenario: Hover em vaga ocupada

- **WHEN** o funcionário posiciona o mouse sobre um retângulo de vaga ocupada
- **THEN** aparece um detalhe flutuante com código, situação, identificador, placa, modelo e entrada, sem documento, vistoria ou valores

#### Scenario: Hover em vaga livre

- **WHEN** o funcionário posiciona o mouse sobre um retângulo de vaga livre
- **THEN** aparece um detalhe flutuante informando que a vaga está livre e que a disponibilidade não reserva

#### Scenario: Foco por teclado

- **WHEN** o retângulo recebe foco por Tab
- **THEN** o mesmo detalhe flutuante é exibido, o foco permanece visível e Escape fecha apenas o detalhe, sem abrir o painel

#### Scenario: Saída do retângulo

- **WHEN** o mouse sai do retângulo ou o elemento perde o foco
- **THEN** o detalhe flutuante fecha e não permanece sobre a grade

#### Scenario: Clique abre o painel

- **WHEN** o funcionário clica no retângulo enquanto o detalhe flutuante está visível
- **THEN** o detalhe flutuante fecha e o painel de detalhe da vaga é aberto

#### Scenario: Toque sem hover

- **WHEN** o funcionário toca em um retângulo em tela sensível ao toque
- **THEN** o painel de detalhe é aberto, sem depender da existência de hover

#### Scenario: Posicionamento do detalhe

- **WHEN** o detalhe flutuante é exibido próximo da borda da viewport
- **THEN** ele permanece legível e dentro da área visível, sem corte ou rolagem horizontal da página

#### Scenario: Atualização durante o detalhe

- **WHEN** uma atualização muda os dados da vaga enquanto o detalhe flutuante está visível
- **THEN** o detalhe não mantém dados antigos: ele é fechado ou reconstruído com os dados atuais, sem reaproveitar placa ou horário anteriores

### Requirement: Painel de detalhe da vaga

Ao clicar ou tocar em um retângulo, a SPA SHALL abrir um painel de detalhe com código, situação, ocupação e ações aplicáveis, permitindo fechar pelo botão próprio, por Escape ou por clique fora e devolvendo o foco ao retângulo de origem.

#### Scenario: Abrir vaga ocupada

- **WHEN** o funcionário clica ou toca em uma vaga ocupada
- **THEN** o painel mostra o código, a situação, identificador, placa, modelo, entrada e a ação “Abrir atendimento”, sem carregar documento, vistoria ou valores

#### Scenario: Abrir vaga livre

- **WHEN** o funcionário clica ou toca em uma vaga livre
- **THEN** o painel mostra o código e a situação “Livre”, sem ação de atendimento e sem sugerir que a vaga está reservada

#### Scenario: Hover não abre o painel

- **WHEN** o funcionário apenas passa o mouse ou foca o retângulo
- **THEN** somente o detalhe flutuante é exibido; o painel permanece fechado até clique, toque, Enter ou Espaço

#### Scenario: Fechamento por teclado

- **WHEN** o painel está aberto e o funcionário pressiona Escape
- **THEN** o painel fecha e o foco retorna ao retângulo que o abriu

#### Scenario: Fechamento por clique fora

- **WHEN** o painel está aberto e o funcionário clica fora dele ou aciona o botão de fechar
- **THEN** o painel fecha e o foco retorna ao retângulo de origem

#### Scenario: Foco contido no painel

- **WHEN** o painel está aberto e o funcionário navega por Tab
- **THEN** o foco permanece nos controles do painel até que ele seja fechado, sem alcançar o conteúdo de fundo

#### Scenario: Atualização com painel aberto

- **WHEN** o polling altera a situação da vaga selecionada
- **THEN** o painel atualiza os dados sem fechar, e a grade mantém a seleção e o contexto

#### Scenario: Vaga sai do filtro durante a seleção

- **WHEN** uma atualização remove a vaga selecionada dos resultados do filtro atual
- **THEN** o painel informa que a vaga saiu do filtro, mantém a ação de fechar e não substitui a seleção por outra vaga

### Requirement: Preferência local de layout

A SPA SHALL permitir escolher entre grade e lista, agrupar por setor e definir o tamanho dos retângulos como pequeno, médio ou grande, aplicar a escolha imediatamente e persistir somente essa preferência no navegador.

#### Scenario: Preferência aplicada sem recarregar

- **WHEN** o funcionário altera a visualização, o agrupamento ou o tamanho dos retângulos
- **THEN** a grade ou lista reflete a escolha imediatamente, sem recarregar a página nem repetir a consulta

#### Scenario: Preferência restaurada ao reabrir

- **WHEN** o funcionário reabre a consulta de vagas no mesmo navegador
- **THEN** a visualização, o agrupamento e o tamanho escolhidos são restaurados

#### Scenario: Padrão sem preferência salva

- **WHEN** não existe preferência válida salva
- **THEN** a consulta abre em grade, agrupada por setor e com retângulos pequenos

#### Scenario: Preferência inválida

- **WHEN** o valor salvo está corrompido, incompleto ou fora das opções conhecidas
- **THEN** a tela ignora o valor inválido, usa o padrão por campo e continua operando sem erro visível

#### Scenario: Nenhum dado de sessão ou negócio na preferência

- **WHEN** o armazenamento local é inspecionado depois de alterar o layout e usar a consulta
- **THEN** existem apenas preferências visuais permitidas (tema e layout), sem JWT, refresh, filtros, identificadores de vaga ou dados de atendimento

#### Scenario: Preferência não altera a consulta

- **WHEN** o funcionário altera o layout
- **THEN** filtros, página, polling e a autoridade do servidor sobre a disponibilidade permanecem inalterados

#### Scenario: Tamanho preserva o alvo de toque

- **WHEN** o funcionário escolhe o tamanho pequeno, médio ou grande
- **THEN** os retângulos mantêm alvo de pelo menos 44 px e apenas a largura, a altura e a tipografia variam

### Requirement: Agrupamento e ordenação por código

Com o agrupamento ativo, a grade SHALL agrupar as vagas pelo prefixo alfabético do código, ordenar naturalmente dentro de cada grupo e reunir em “Outras” os códigos sem prefixo alfabético.

#### Scenario: Prefixo alfabético

- **WHEN** existem as vagas `A-01`, `A-02` e `B-01`
- **THEN** a grade forma os grupos `A` e `B`, com cada vaga no grupo do seu prefixo

#### Scenario: Ordenação natural

- **WHEN** o grupo contém `A-2`, `A-10` e `A-1`
- **THEN** a ordem exibida é `A-1`, `A-2`, `A-10`, sem ordenação apenas textual

#### Scenario: Código sem prefixo

- **WHEN** existem vagas como `101` ou `12-B`
- **THEN** elas são reunidas no grupo “Outras”, sem alterar o código exibido

#### Scenario: Grupos vazios não aparecem

- **WHEN** um filtro reduz os resultados
- **THEN** somente os grupos com vagas correspondentes são exibidos, com a contagem atualizada

#### Scenario: Tamanho e quebra de linha

- **WHEN** o funcionário escolhe um tamanho ou usa a consulta em tela estreita
- **THEN** os retângulos quebram para novas linhas conforme a largura disponível, sem rolagem horizontal da página e sem reduzir o alvo abaixo de 44 px

### Requirement: Acessibilidade e responsividade das grades

As grades SHALL ser operáveis por teclado e toque, com foco visível, retângulos de pelo menos 44 px, nomes acessíveis completos, detalhe por foco, legenda de situação e resumo anunciado, com layout utilizável a partir de 320 px.

#### Scenario: Operação por teclado na consulta

- **WHEN** o funcionário percorre a grade apenas com Tab, Enter, Espaço e Escape
- **THEN** alcança cada retângulo, vê o detalhe ao receber foco, abre o painel com Enter ou Espaço e fecha o painel com Escape, mantendo foco visível

#### Scenario: Operação por toque

- **WHEN** o funcionário toca em um retângulo em tela sensível ao toque
- **THEN** o painel abre, os retângulos têm alvo de pelo menos 44 px e o gesto não depende de hover

#### Scenario: Leitura por tecnologia assistiva

- **WHEN** a grade é lida por leitor de tela
- **THEN** cada retângulo tem nome que inclui código e situação, a vaga ocupada inclui a placa e o resumo informa a quantidade de livres e ocupadas

#### Scenario: Legenda e padrão visual

- **WHEN** um funcionário não distingue as cores ou usa alto contraste
- **THEN** a legenda textual e o padrão visual dos retângulos permitem identificar livre e ocupada sem depender da cor

#### Scenario: Tela estreita

- **WHEN** a consulta é usada em 320 px ou com zoom de 200%
- **THEN** os retângulos quebram em linhas, o painel ocupa a largura disponível e não há rolagem horizontal da página nem corte de ações

#### Scenario: Movimento reduzido

- **WHEN** o sistema prefere movimento reduzido
- **THEN** a abertura e o fechamento do detalhe e do painel não dependem de animação para serem compreendidos ou operados

### Requirement: Seleção de vaga livre em grade no check-in

No check-in, a SPA SHALL oferecer as vagas livres em retângulos compactos de opção única, marcando a escolha com estado visual e acessível, associando o erro ao grupo e mantendo a seleção enquanto o comando estiver pendente.

#### Scenario: Escolha de uma vaga livre

- **WHEN** o operador clica ou toca em um retângulo de vaga livre no check-in
- **THEN** a vaga fica marcada como escolhida, o resumo confirma a seleção e o formulário passa a considerar essa vaga, sem alterar a disponibilidade no servidor

#### Scenario: Apenas vagas livres

- **WHEN** o check-in carrega as opções de vaga
- **THEN** a grade contém somente retângulos de vagas livres e informa o total disponível, sem oferecer vaga ocupada

#### Scenario: Detalhe por hover ou foco no check-in

- **WHEN** o operador passa o mouse ou foca um retângulo de vaga livre
- **THEN** aparece um detalhe informando código, situação livre e que a escolha não reserva, sem inventar ocupação

#### Scenario: Navegação por teclado no grupo

- **WHEN** o foco está na grade de vagas do check-in e o operador usa as setas
- **THEN** a escolha se move entre as opções do grupo, e Tab segue para o próximo controle do formulário

#### Scenario: Erro de vaga não escolhida

- **WHEN** o operador tenta confirmar o check-in sem escolher uma vaga
- **THEN** o resumo de erros recebe foco e o grupo de vagas é identificado como inválido, com mensagem textual associada

#### Scenario: Comando pendente

- **WHEN** o check-in foi enviado e o resultado ainda é desconhecido
- **THEN** a grade permanece com a vaga escolhida visível, não permite troca silenciosa e mantém o bloqueio de navegação já existente

#### Scenario: Rejeição definitiva preserva a escolha

- **WHEN** a API rejeita o check-in por validação antes de criar o atendimento
- **THEN** a vaga escolhida continua marcada para correção e o operador pode confirmar novamente com uma nova chave

#### Scenario: Conflito de ocupação

- **WHEN** a vaga escolhida foi ocupada por outra entrada antes da confirmação
- **THEN** a tela informa o conflito, recarrega as vagas livres e permite escolher outra sem criar atendimento duplicado

#### Scenario: Seleção entre páginas

- **WHEN** o operador escolhe uma vaga, navega para outra página de vagas livres e retorna
- **THEN** a vaga escolhida continua marcada e o valor do formulário não é perdido
