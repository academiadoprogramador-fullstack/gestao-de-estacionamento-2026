# consulta-atendimentos Specification

## Purpose

Define como a equipe localiza atendimentos, recebe projeções adequadas ao perfil e obtém documento e vistoria somente por leitura explícita, auditada e imune a respostas tardias de outra seleção.

## Requirements

### Requirement: Busca exata por placa ou identificador

O sistema SHALL permitir aos três perfis buscar atendimentos exigindo exatamente um filtro, placa normalizada ou identificador, com paginação padrão de 20 e máxima de 100 e ordem estável por horário de entrada e identificador.

#### Scenario: Busca por placa

- **WHEN** um funcionário busca uma placa existente
- **THEN** a API devolve as visitas correspondentes normalizadas, sem confundir entradas distintas do mesmo veículo

#### Scenario: Busca por identificador

- **WHEN** um funcionário busca um identificador público existente
- **THEN** a API devolve o atendimento correspondente com estado e vaga permitidos ao perfil

#### Scenario: Filtros ausentes ou combinados

- **WHEN** a busca não informa filtro ou informa placa e identificador ao mesmo tempo
- **THEN** a API recusa a consulta em vez de listar todos os atendimentos por omissão

#### Scenario: Nenhum resultado

- **WHEN** a busca não encontra correspondência
- **THEN** a resposta é uma página vazia, sem revelar se o valor existe em outro contexto

### Requirement: Projeções por perfil no servidor

O sistema SHALL omitir documento completo, texto de vistoria e conteúdo/chave de foto das listagens e do detalhe comum, SHALL informar somente presença e quantidade de fotos quando permitido e SHALL omitir versão e valor de tarifa e demais dados financeiros do JSON entregue ao Manobrista, negando também no servidor o que o perfil não pode ver.

#### Scenario: Listagem sem conteúdo sensível

- **WHEN** qualquer perfil consulta a busca de atendimentos
- **THEN** os itens incluem identificação operacional e estado, sem documento completo, texto de vistoria, binário, chave ou URL de foto

#### Scenario: Dados financeiros fora do perfil

- **WHEN** um Manobrista consulta detalhe ou histórico
- **THEN** a resposta não contém snapshot de tarifa, valores ou eventos financeiros, e a omissão ocorre no DTO, não apenas na tela

#### Scenario: Acesso negado no servidor

- **WHEN** um perfil requisita diretamente um recurso que não lhe é permitido
- **THEN** a API responde com acesso negado sem depender do guard da SPA

#### Scenario: Fotos apenas por vínculo

- **WHEN** qualquer projeção comum inclui um atendimento com fotos
- **THEN** informa apenas presença e quantidade permitidas; conteúdo e metadados de armazenamento exigem a consulta específica da vistoria

### Requirement: Leitura explícita e auditada de conteúdo sensível

O sistema SHALL expor documento completo somente a Caixa e Administrador e vistoria de entrada aos três perfis, por ação explícita, registrando ator, alvo e horário UTC antes de retornar o conteúdo e impedindo a resposta se a auditoria ou a decifragem falhar.

#### Scenario: Leitura de documento autorizada

- **WHEN** Caixa ou Administrador solicita explicitamente o documento de um atendimento
- **THEN** a API confirma o evento de leitura e então devolve o documento decifrado, sem registrá-lo na auditoria

#### Scenario: Leitura de vistoria pelos três perfis

- **WHEN** qualquer perfil solicita explicitamente a vistoria de entrada
- **THEN** a API audita a leitura antes de devolver o texto decifrado

#### Scenario: Falha de auditoria ou decifragem

- **WHEN** o registro de auditoria ou a decifragem falha
- **THEN** o conteúdo não é retornado, nem vazio nem em texto puro, e o erro não expõe o valor

#### Scenario: Manobrista e documento

- **WHEN** um Manobrista solicita o documento completo
- **THEN** a API nega a leitura e não registra conteúdo sensível na negativa

### Requirement: Descarte de respostas tardias

A SPA SHALL associar cada busca, detalhe, histórico e leitura sensível à seleção e ao contexto que a originou e SHALL descartar respostas que cheguem após troca de seleção, fechamento do detalhe, logout ou destruição da tela.

#### Scenario: Troca rápida de seleção

- **WHEN** uma resposta de detalhe de um atendimento anterior chega após a seleção de outro atendimento
- **THEN** a resposta é descartada e não substitui o conteúdo atual

#### Scenario: Fechamento antes da resposta

- **WHEN** o detalhe é fechado antes de a leitura sensível responder
- **THEN** o conteúdo não é exibido nem reabre o painel encerrado

#### Scenario: Logout durante consulta

- **WHEN** o logout ocorre antes da resposta de busca ou leitura
- **THEN** a resposta é descartada e não restaura dados na tela nem na sessão

### Requirement: Identificador copiável e acessível

A confirmação do check-in e o detalhe SHALL exibir o identificador público em texto e oferecer ação de copiar pelo funcionário, sem exigir impressão ou envio digital e sem esconder o valor de tecnologias assistivas.

#### Scenario: Cópia do identificador

- **WHEN** o funcionário aciona a ação de copiar
- **THEN** o identificador é copiado e a interface confirma textualmente o resultado

#### Scenario: Falha ao copiar

- **WHEN** a área de transferência não está disponível
- **THEN** o identificador permanece selecionável em texto e a interface informa a limitação

#### Scenario: Leitura por tecnologia assistiva

- **WHEN** o identificador é apresentado na confirmação ou no detalhe
- **THEN** ele é lido como texto normal, sem depender de cor, ícone ou conteúdo apenas visual

### Requirement: Detalhe do atendimento com retirada e caixa

O detalhe do atendimento SHALL informar existência e estado do pedido, horários de pedido e busca e, após entrega, ID, autor e horário da entrega e horário de liberação. Caixa e Administrador SHALL receber cobrança, saldo e resumo financeiro; todos os perfis SHALL receber presença e quantidade de fotos das vistorias, sem o conteúdo; Manobrista SHALL NOT receber finanças, conferência, autorizações, justificativas, documento completo ou texto de vistoria (F4-R06; RF-13).

#### Scenario: Atendimento ativo sem pedido

- **WHEN** um dos três perfis consulta o detalhe de um atendimento ativo ainda sem pedido
- **THEN** a resposta indica ausência de retirada, a janela de fotos de entrada ainda aberta e mantém as projeções já definidas para entrada e vaga

#### Scenario: Atendimento com pedido

- **WHEN** Caixa ou Administrador consulta um atendimento com pedido
- **THEN** a resposta inclui estado da retirada, horários, diárias, total, descontos, pagamentos, estornos, saldo permitidos e a janela de fotos de entrada encerrada

#### Scenario: Manobrista sem finanças

- **WHEN** um Manobrista consulta o mesmo detalhe
- **THEN** a resposta não contém valores, saldo, conferência, autorizações, justificativas, documento completo ou texto de vistoria, mas informa presença e quantidade de fotos das duas vistorias

#### Scenario: Conteúdo sensível permanece explícito

- **WHEN** Caixa ou Administrador precisa do documento, ou algum dos três perfis precisa da vistoria ou das fotos
- **THEN** a leitura continua exigindo ação explícita e auditoria confirmada antes de retornar o conteúdo

#### Scenario: Detalhe de atendimento entregue

- **WHEN** o funcionário localiza por busca exata e abre o detalhe de um atendimento entregue
- **THEN** a tela exibe entregue, identificação, horário e responsável pela entrega, a liberação da vaga vinculada e que a janela de fotos de saída está encerrada, sem confundir histórico da visita com disponibilidade corrente

### Requirement: Histórico de retirada e caixa por perfil

O histórico SHALL registrar pedido, conferência, cálculo, estados da fila, pagamentos, descontos, estornos, autorizações, vistoria de saída, anexos de foto confirmados, descarte, consumo, entrega e liberação com ator e horário UTC. SHALL filtrar por perfil antes de paginar, sem incluir texto de vistoria, documento, justificativa, binário ou chave de objeto em eventos (F4-R06; RF-13).

#### Scenario: Histórico financeiro do caixa

- **WHEN** Caixa ou Administrador consulta o histórico de um atendimento com movimentação financeira
- **THEN** os eventos permitidos aparecem em ordem estável com ator, horário e valores, sem justificativas

#### Scenario: Histórico operacional do manobrista

- **WHEN** um Manobrista consulta o histórico
- **THEN** recebe somente eventos operacionais permitidos, incluindo anexo e descarte de foto sem conteúdo, sem finanças, conferência, autorizações ou justificativas

#### Scenario: Justificativa somente para administrador

- **WHEN** o Administrador solicita explicitamente a justificativa de desconto, estorno ou autorização
- **THEN** a API audita a leitura antes de devolver o texto decifrado

#### Scenario: Paginação filtrada

- **WHEN** o histórico possui mais eventos do que a página solicitada
- **THEN** a paginação considera apenas os eventos permitidos ao perfil, sem lacunas que revelem eventos omitidos

#### Scenario: Auditoria sem conteúdo

- **WHEN** um evento de retirada, caixa, autorização, vistoria de saída, anexo de foto, entrega ou liberação é gravado
- **THEN** a auditoria guarda ator, alvo, tipo e UTC, sem documento, justificativa, texto de vistoria, binário ou chave de objeto

#### Scenario: Histórico de saída por perfil

- **WHEN** o funcionário abre o histórico de uma entrega com exceções e fotos
- **THEN** os três perfis veem vistoria registrada, fotos confirmadas, entrega e liberação com ator e horário; somente Caixa e Administrador veem os consumos permitidos, sem texto de justificativa ou conteúdo de imagem

### Requirement: Listagem de atendimentos em aberto

O sistema SHALL permitir aos três perfis listar, com paginação, os atendimentos em aberto da unidade (ativo, aguardando ou em busca), em ordem estável de entrada, informando identificação, veículo, vaga, entrada e a existência/estado da retirada, e SHALL NOT incluir finanças, conferência, autorizações, justificativas, documento completo ou texto de vistoria na projeção de lista.

#### Scenario: Lista padrão de abertos

- **WHEN** Caixa ou Administrador abre a lista de atendimentos em aberto sem informar placa ou identificador
- **THEN** recebe uma página de atendimentos ainda não entregues, ordenada por entrada, com a situação da retirada de cada um

#### Scenario: Tela de atendimentos por omissão

- **WHEN** um dos três perfis abre a tela de atendimentos
- **THEN** a lista de abertos é carregada automaticamente com paginação, sem exigir placa ou identificador

#### Scenario: Busca exata opcional na tela

- **WHEN** o usuário informa placa ou identificador
- **THEN** a lista é filtrada pela busca exata e a tela oferece limpar o filtro para voltar aos atendimentos em aberto

#### Scenario: Atendimento com pedido na lista

- **WHEN** um atendimento listado já possui pedido de retirada
- **THEN** a lista informa o estado da retirada e o identificador do pedido, sem permitir um novo pedido

#### Scenario: Visão do Manobrista

- **WHEN** um Manobrista consulta a lista de atendimentos em aberto
- **THEN** recebe a mesma projeção operacional, sem valores, saldo, conferência, autorizações, justificativas, documento completo ou texto de vistoria

#### Scenario: Filtro exclusivo

- **WHEN** a consulta combina `status=aberto` com placa, identificador ou outro status
- **THEN** a API recusa a consulta como filtro inválido, sem listar todos por omissão

#### Scenario: Paginação completa

- **WHEN** existem mais atendimentos em aberto do que o tamanho de página
- **THEN** é possível navegar por todas as páginas mantendo a ordem estável e a projeção por perfil

### Requirement: Vistorias visíveis no detalhe do atendimento

O detalhe do atendimento SHALL apresentar automaticamente a vistoria textual de entrada, a vistoria textual de saída quando existir e as fotos confirmadas das duas vistorias para os três perfis que já podem consultar o atendimento, sem exigir ação separada de leitura. O documento completo do titular SHALL permanecer sob ação explícita e auditada.

#### Scenario: Entrada e saída visíveis ao selecionar

- **WHEN** um dos três perfis seleciona um atendimento com vistoria de entrada e vistoria de saída registradas
- **THEN** o detalhe exibe os dois textos automaticamente, com autor e horário, sem botão intermediário de “ler vistoria”

#### Scenario: Atendimento sem vistoria de saída

- **WHEN** o atendimento ainda não possui vistoria de saída
- **THEN** o detalhe mantém a vistoria de entrada visível e indica que a saída ainda não foi registrada, sem bloquear a consulta

#### Scenario: Fotos carregadas com o detalhe

- **WHEN** o detalhe é aberto e existem fotos confirmadas
- **THEN** a lista e as miniaturas das fotos são carregadas automaticamente para o perfil autorizado, sem exigir “Consultar fotos”

#### Scenario: Atendimento sem fotos

- **WHEN** a vistoria não possui fotos
- **THEN** o detalhe informa que nenhuma foto foi anexada e mantém os textos visíveis

#### Scenario: Falha de leitura não apaga o restante

- **WHEN** a leitura de uma vistoria ou de uma foto falha
- **THEN** o detalhe apresenta erro textual no bloco afetado e mantém os demais dados do atendimento disponíveis

#### Scenario: Troca de seleção descarta leitura tardia

- **WHEN** o funcionário troca de atendimento, fecha o detalhe ou sai da tela antes da resposta
- **THEN** a leitura atrasada é descartada e não aparece associada ao atendimento errado

#### Scenario: Documento continua protegido

- **WHEN** o detalhe é aberto
- **THEN** o número completo do documento não é exibido automaticamente e continua exigindo ação explícita de leitura com auditoria

### Requirement: Abertura da busca a partir da vaga

A SPA SHALL aceitar a abertura da busca de atendimentos a partir do painel de uma vaga ocupada, já com a busca por identificador preenchida e executada, sem abrir conteúdo sensível automaticamente.

#### Scenario: Ação a partir do painel da vaga

- **WHEN** o funcionário aciona “Abrir atendimento” no painel de uma vaga ocupada
- **THEN** a tela de atendimentos abre com o tipo de busca “identificador”, o termo preenchido e a busca exata executada para o atendimento da vaga

#### Scenario: Nenhuma leitura sensível automática

- **WHEN** a busca é aberta a partir da vaga
- **THEN** a tela carrega apenas a projeção de listagem permitida, sem solicitar documento, vistoria ou fotos automaticamente

#### Scenario: Parâmetros ausentes ou inválidos

- **WHEN** a tela de atendimentos é aberta sem os parâmetros esperados ou com valores inválidos
- **THEN** ela permanece no estado normal, sem executar busca automática nem exibir erro de parâmetro ao usuário

#### Scenario: Identificador sem resultado

- **WHEN** a busca automática não encontra o identificador informado
- **THEN** a tela mostra o estado vazio da busca, sem revelar se o atendimento existe em outro contexto ou perfil

#### Scenario: Contexto alterado durante a busca

- **WHEN** o funcionário altera a busca ou sai da tela antes da resposta automática
- **THEN** a resposta tardia é descartada e não substitui a seleção ou o conteúdo atual
