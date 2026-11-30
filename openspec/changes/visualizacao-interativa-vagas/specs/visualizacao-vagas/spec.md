# Spec Delta

## Purpose

Define como a equipe explora e seleciona vagas em grade, com painel de detalhe, preferências locais de layout e adaptação a teclado, toque e telas estreitas, sem reservar vaga ou expor dados sensíveis.

## ADDED Requirements

### Requirement: Grade interativa da consulta

A consulta de vagas SHALL apresentar uma grade como visualização padrão, com alternativa de lista, cartões de código e situação textual, resumo de vagas livres e ocupadas e preservação de filtros, página e polling.

#### Scenario: Grade padrão

- **WHEN** um funcionário abre a consulta de vagas e existem vagas para os filtros atuais
- **THEN** a tela mostra a grade com um cartão por vaga, o resumo de livres e ocupadas e a situação em texto em cada cartão

#### Scenario: Alternância para lista

- **WHEN** o funcionário escolhe a visualização em lista
- **THEN** a mesma página, os mesmos filtros e os mesmos dados passam a ser exibidos em lista, com a escolha aplicada imediatamente

#### Scenario: Página ampliada e paginação

- **WHEN** existem mais vagas do que o tamanho da página da grade
- **THEN** a grade carrega até 100 vagas por página, informa o total e permite navegar por todas as páginas sem perder filtros ou visualização

#### Scenario: Atualização periódica preserva contexto

- **WHEN** o polling conclui uma atualização enquanto a grade está aberta
- **THEN** os cartões e o resumo refletem o estado atual sem apagar filtros, trocar a página ou fechar o painel de detalhe aberto

#### Scenario: Falha preserva os itens exibidos

- **WHEN** uma atualização periódica ou manual falha
- **THEN** a tela informa a falha, mantém os cartões e filtros atuais e tenta novamente no próximo ciclo sem empilhar requisições

#### Scenario: Estado vazio

- **WHEN** os filtros não encontram nenhuma vaga
- **THEN** a tela mostra um estado vazio textual com ação para limpar os filtros, sem exibir cartões inventados

#### Scenario: Carregamento inicial

- **WHEN** a primeira carga da consulta ainda não terminou
- **THEN** a tela anuncia o carregamento de forma textual e acessível, sem apresentar uma grade vazia como se fosse resultado definitivo

### Requirement: Cartão de vaga com ocupação operacional

Cada cartão SHALL exibir código, situação e, quando a vaga estiver ocupada, identificador, placa, modelo e entrada do atendimento atual, sem documento, vistoria, valores ou outros dados financeiros.

#### Scenario: Vaga livre

- **WHEN** a vaga não possui ocupação aberta
- **THEN** o cartão mostra a situação “Livre” em texto e ícone e não apresenta identificador, placa, modelo ou entrada

#### Scenario: Vaga ocupada

- **WHEN** a vaga possui ocupação aberta
- **THEN** o cartão mostra a situação “Ocupada” e os dados operacionais do atendimento atual retornados pela consulta

#### Scenario: Dados operacionais para os três perfis

- **WHEN** Administrador, Caixa ou Manobrista consulta uma vaga ocupada
- **THEN** os três recebem a mesma projeção operacional e nenhum deles recebe documento, vistoria, valores ou dados financeiros pela consulta de vagas

#### Scenario: Situação não depende de cor

- **WHEN** o cartão é lido visualmente ou por tecnologia assistiva
- **THEN** a situação é identificada por texto e nome acessível, não apenas pela cor do cartão ou do selo

#### Scenario: Ocupação sem detalhe disponível

- **WHEN** a consulta informa a vaga como ocupada sem os dados operacionais do atendimento
- **THEN** o cartão mostra apenas a situação “Ocupada”, sem inventar placa, modelo, identificador ou horário

### Requirement: Painel de detalhe da vaga

Ao clicar ou tocar em um cartão, a SPA SHALL abrir um painel de detalhe com código, situação, ocupação e ações aplicáveis, permitindo fechar pelo botão próprio, por Escape ou por clique fora e devolvendo o foco ao cartão de origem.

#### Scenario: Abrir vaga ocupada

- **WHEN** o funcionário clica ou toca em uma vaga ocupada
- **THEN** o painel mostra o código, a situação, identificador, placa, modelo, entrada e a ação “Abrir atendimento”, sem carregar documento, vistoria ou valores

#### Scenario: Abrir vaga livre

- **WHEN** o funcionário clica ou toca em uma vaga livre
- **THEN** o painel mostra o código e a situação “Livre”, sem ação de atendimento e sem sugerir que a vaga está reservada

#### Scenario: Fechamento por teclado

- **WHEN** o painel está aberto e o funcionário pressiona Escape
- **THEN** o painel fecha e o foco retorna ao cartão que o abriu

#### Scenario: Fechamento por clique fora

- **WHEN** o painel está aberto e o funcionário clica fora dele ou aciona o botão de fechar
- **THEN** o painel fecha e o foco retorna ao cartão de origem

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

A SPA SHALL permitir escolher grade ou lista, agrupar por setor, densidade confortável ou compacta e quantidade de colunas, aplicar a escolha imediatamente e persistir somente essa preferência no navegador.

#### Scenario: Preferência aplicada sem recarregar

- **WHEN** o funcionário altera a visualização, o agrupamento, a densidade ou as colunas
- **THEN** a grade ou lista reflete a escolha imediatamente, sem recarregar a página nem repetir a consulta

#### Scenario: Preferência restaurada ao reabrir

- **WHEN** o funcionário reabre a consulta de vagas no mesmo navegador
- **THEN** a visualização, o agrupamento, a densidade e as colunas escolhidos são restaurados

#### Scenario: Padrão sem preferência salva

- **WHEN** não existe preferência válida salva
- **THEN** a consulta abre em grade, agrupada por setor, com densidade confortável e colunas automáticas

#### Scenario: Preferência inválida

- **WHEN** o valor salvo está corrompido, incompleto ou fora das opções conhecidas
- **THEN** a tela ignora o valor inválido, usa o padrão e continua operando sem erro visível

#### Scenario: Nenhum dado de sessão ou negócio na preferência

- **WHEN** o armazenamento local é inspecionado depois de alterar o layout e usar a consulta
- **THEN** existem apenas preferências visuais permitidas (tema e layout), sem JWT, refresh, filtros, identificadores de vaga ou dados de atendimento

#### Scenario: Preferência não altera a consulta

- **WHEN** o funcionário altera o layout
- **THEN** filtros, página, polling e a autoridade do servidor sobre a disponibilidade permanecem inalterados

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

#### Scenario: Colunas escolhidas

- **WHEN** o funcionário escolhe uma quantidade de colunas entre 2 e 6 ou mantém automático
- **THEN** a grade respeita a escolha em telas largas e reduz a quantidade de colunas em telas estreitas, sem rolagem horizontal da página

### Requirement: Acessibilidade e responsividade das grades

As grades SHALL ser operáveis por teclado e toque, com foco visível, alvos de pelo menos 44 px, nomes acessíveis, resumo anunciado e layout utilizável a partir de 320 px.

#### Scenario: Operação por teclado na consulta

- **WHEN** o funcionário percorre a grade apenas com Tab, Enter e Escape
- **THEN** alcança cada cartão, abre o detalhe com Enter ou Espaço e fecha o painel com Escape, mantendo foco visível

#### Scenario: Operação por toque

- **WHEN** o funcionário toca em um cartão em tela sensível ao toque
- **THEN** o painel abre, os controles têm alvo de pelo menos 44 px e o gesto não depende de hover

#### Scenario: Leitura por tecnologia assistiva

- **WHEN** a grade é lida por leitor de tela
- **THEN** cada cartão tem nome que inclui código e situação, a vaga ocupada inclui a placa e o resumo informa a quantidade de livres e ocupadas

#### Scenario: Tela estreita

- **WHEN** a consulta é usada em 320 px ou com zoom de 200%
- **THEN** a grade reduz colunas, o painel ocupa a largura disponível e não há rolagem horizontal da página nem corte de ações

#### Scenario: Movimento reduzido

- **WHEN** o sistema prefere movimento reduzido
- **THEN** a abertura e o fechamento do painel não dependem de animação para serem compreendidos ou operados

### Requirement: Seleção de vaga livre em grade no check-in

No check-in, a SPA SHALL oferecer as vagas livres em uma grade de opção única acessível, marcando a escolha, associando o erro de validação ao grupo e mantendo a seleção enquanto o comando estiver pendente.

#### Scenario: Escolha de uma vaga livre

- **WHEN** o operador clica ou toca em uma vaga livre da grade do check-in
- **THEN** a vaga fica marcada como escolhida e o formulário passa a considerar essa vaga, sem alterar a disponibilidade no servidor

#### Scenario: Apenas vagas livres

- **WHEN** o check-in carrega as opções de vaga
- **THEN** a grade contém somente vagas livres e informa o total disponível, sem oferecer vaga ocupada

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
