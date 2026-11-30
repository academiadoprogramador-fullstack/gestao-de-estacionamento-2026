# vagas Specification

## Purpose

Define o cadastro administrativo das vagas da unidade e a consulta de disponibilidade compartilhada pelos perfis, sem reserva pela tela e com atualização periódica previsível.

## Requirements

### Requirement: Cadastro de vaga com código único

O sistema SHALL permitir apenas ao Administrador cadastrar vaga com código de 1 a 32 caracteres após remover espaços nas extremidades e converter para maiúsculas, garantindo unicidade e versão de concorrência.

#### Scenario: Cadastro válido

- **WHEN** o Administrador informa um código inédito dentro dos limites
- **THEN** a vaga é criada livre, com o código normalizado e versão inicial, e a auditoria registra o ator e o horário do servidor

#### Scenario: Código duplicado ou inválido

- **WHEN** o código normalizado já existe, está vazio ou excede 32 caracteres
- **THEN** a API recusa o cadastro com erro de validação ou conflito e não cria vaga parcial

#### Scenario: Acesso de outro perfil

- **WHEN** Caixa ou Manobrista tenta cadastrar vaga
- **THEN** a API nega a operação independentemente da interface

### Requirement: Consulta paginada de vagas

O sistema SHALL permitir aos três perfis consultar vagas com filtro informativo por código ou situação livre/ocupada, paginação padrão de 20 e máxima de 100, retornando itens, página, tamanho e total em ordem estável.

#### Scenario: Consulta pelos três perfis

- **WHEN** Administrador, Caixa ou Manobrista consulta a lista de vagas com filtros válidos
- **THEN** a resposta mostra código, situação derivada e versão de cada vaga na página solicitada

#### Scenario: Situação derivada da ocupação

- **WHEN** uma vaga possui ocupação aberta vinculada a um atendimento ativo
- **THEN** a consulta a apresenta como ocupada, e como livre somente após o encerramento da ocupação

#### Scenario: Disponibilidade não reserva

- **WHEN** um funcionário visualiza ou seleciona uma vaga livre no seletor de check-in
- **THEN** nenhuma reserva é criada e a atribuição definitiva continua sendo decidida pela transação do servidor

### Requirement: Atualização periódica sem sobreposição

A consulta de vagas SHALL atualizar por polling com intervalo padrão de 30 segundos e configurável, pausar em aba oculta, atualizar ao recuperar foco e após comando, cancelar consultas ao sair e nunca manter requisições sobrepostas.

#### Scenario: Atualização ao recuperar foco

- **WHEN** a aba oculta volta a ficar visível
- **THEN** a tela consulta o estado atual antes de apresentar a disponibilidade

#### Scenario: Aba oculta pausa o polling

- **WHEN** a aba permanece oculta
- **THEN** nenhuma nova consulta periódica é disparada até o retorno do foco

#### Scenario: Falha de atualização preserva contexto

- **WHEN** uma atualização periódica falha
- **THEN** a tela informa a falha, mantém filtros e página atuais e tenta novamente no próximo ciclo sem empilhar requisições

#### Scenario: Paginação completa e recuperável

- **WHEN** existem mais vagas do que o tamanho de página e uma carga falha
- **THEN** é possível navegar por todas as páginas e recarregar a página corrente sem perder filtros ou seleção do formulário

### Requirement: Projeção operacional da ocupação na consulta

A consulta de vagas SHALL incluir, para vaga ocupada, identificador, placa, modelo e entrada do atendimento atual, omitindo documento, vistoria, valores e demais dados financeiros para todos os perfis.

#### Scenario: Vaga ocupada

- **WHEN** um funcionário consulta uma vaga com ocupação aberta
- **THEN** o item devolve identificador, placa, modelo e entrada do atendimento atual, além do código, da situação e da versão já existentes

#### Scenario: Vaga livre

- **WHEN** a vaga não possui ocupação aberta
- **THEN** os campos operacionais da ocupação não são preenchidos e a resposta mantém código, situação livre e versão

#### Scenario: Projeção igual para os três perfis

- **WHEN** Administrador, Caixa ou Manobrista consulta a mesma vaga ocupada
- **THEN** os três recebem a mesma projeção operacional permitida, sem documento, vistoria, valores ou lançamentos financeiros

#### Scenario: Situação coerente com a ocupação

- **WHEN** a ocupação aberta é encerrada
- **THEN** a consulta seguinte apresenta a vaga como livre e sem dados operacionais do atendimento anterior

#### Scenario: Paginação e total preservados

- **WHEN** a consulta inclui a projeção operacional com página e tamanho válidos
- **THEN** total, ordem estável e limite máximo de 100 itens por página permanecem iguais aos da consulta atual

#### Scenario: Contrato compatível

- **WHEN** um cliente lê a resposta da consulta de vagas
- **THEN** os campos existentes de identificador da vaga, código, situação e token de concorrência continuam disponíveis, e os novos campos operacionais são adicionais

### Requirement: Geração assistida por faixa

O sistema SHALL permitir somente ao Administrador gerar vagas em lote a partir de prefixo opcional, separador opcional, número inicial e final, preenchimento com zeros e passo, apresentando a prévia dos códigos antes da confirmação.

#### Scenario: Prévia de faixa válida

- **WHEN** o Administrador informa prefixo `A`, separador hífen, números de 1 a 20, dois dígitos e passo 1
- **THEN** a tela mostra a prévia com os 20 códigos de `A-01` a `A-20`, a quantidade solicitada e a ação de gerar habilitada, sem criar vaga antes da confirmação

#### Scenario: Faixa sem prefixo

- **WHEN** o Administrador deixa o prefixo vazio e informa números de 1 a 5 com três dígitos
- **THEN** a prévia mostra `001` a `005` e o separador não é aplicado

#### Scenario: Limites e faixa inválida

- **WHEN** o número inicial é maior que o final, o passo é menor que 1, o preenchimento está fora de 1 a 6 dígitos ou a faixa ultrapassa 100 vagas
- **THEN** a tela explica o limite violado, mantém a ação de gerar desabilitada e não envia o comando à API

#### Scenario: Prefixo ou separador inválido

- **WHEN** o prefixo excede 12 caracteres ou contém caracteres não alfanuméricos, ou o separador não está entre as opções permitidas
- **THEN** o formulário recusa a entrada com mensagem textual associada ao campo e não gera prévia válida

#### Scenario: Acesso de outro perfil

- **WHEN** Caixa ou Manobrista abre a consulta de vagas
- **THEN** o formulário de geração em lote não é exibido, e uma chamada direta ao comando é negada pela API

### Requirement: Criação atômica do lote

O sistema SHALL revalidar a faixa no servidor e criar todas as vagas solicitadas em uma única transação, normalizando os códigos e registrando auditoria individual, sem criar lote parcial em caso de falha.

#### Scenario: Lote único é criado

- **WHEN** o Administrador confirma uma faixa válida sem códigos existentes
- **THEN** a API cria todas as vagas com código normalizado e versão inicial, registra a auditoria de cada vaga com ator, horário e origem em lote, e devolve a lista das criadas

#### Scenario: Repetição da confirmação

- **WHEN** a confirmação é enviada mais de uma vez para a mesma faixa
- **THEN** a unicidade do código impede vagas duplicadas e o resultado informa as já existentes, sem ampliar o lote

#### Scenario: Falha não deixa lote parcial

- **WHEN** uma validação, conflito de unicidade ou falha de persistência ocorre durante a criação
- **THEN** nenhuma vaga do lote é confirmada, a transação é desfeita e a resposta não apresenta sucesso parcial

#### Scenario: Cadastro individual preservado

- **WHEN** o Administrador usa o cadastro de uma única vaga
- **THEN** o comportamento, as validações, a resposta e a auditoria existentes permanecem os mesmos

#### Scenario: Vaga gerada não reserva

- **WHEN** uma vaga é criada pela geração em lote
- **THEN** ela nasce livre e nenhuma ocupação, reserva ou atendimento é criado

### Requirement: Códigos existentes no lote

O sistema SHALL detectar códigos já cadastrados após normalização e, por padrão, recusar o lote inteiro sem criar vagas, informando os códigos conflitantes; quando o Administrador optar por ignorar existentes, SHALL criar somente os ausentes.

#### Scenario: Conflito bloqueia o lote

- **WHEN** a faixa contém um código já cadastrado e a opção de ignorar existentes está desmarcada
- **THEN** a API responde com conflito, não cria nenhuma vaga do lote e devolve os códigos existentes para a tela

#### Scenario: Ignorar códigos existentes

- **WHEN** a faixa contém códigos existentes e o Administrador marca a opção de ignorar
- **THEN** a API cria somente os códigos ausentes, devolve quais foram ignorados e a tela resume as duas quantidades

#### Scenario: Todos os códigos já existem

- **WHEN** todos os códigos da faixa já estão cadastrados e a opção de ignorar está marcada
- **THEN** nenhuma vaga é criada, a resposta informa que todas foram ignoradas e a tela não apresenta a operação como falha

#### Scenario: Conflito concorrente

- **WHEN** outra operação cadastra um dos códigos entre a conferência e a gravação
- **THEN** a transação do lote é desfeita e a resposta informa o conflito, sem código duplicado nem lote parcial

#### Scenario: Conflito exibido sem depender de cor

- **WHEN** a tela recebe códigos conflitantes
- **THEN** ela os identifica por texto e marcação, mantém a prévia e permite marcar ignorar existentes para tentar novamente

### Requirement: Resultado e atualização da consulta

O sistema SHALL apresentar o resultado do lote com as quantidades criada e ignorada, atualizar a consulta de vagas e preservar filtros, página, visualização e preferência local.

#### Scenario: Sucesso do lote

- **WHEN** a API confirma a criação do lote
- **THEN** a tela informa quantas vagas foram criadas e quantas foram ignoradas, limpa a prévia e recarrega a consulta sem perder filtros, página, visualização ou preferência local

#### Scenario: Nenhuma vaga criada

- **WHEN** a API confirma que todas as vagas da faixa já existiam
- **THEN** a tela informa que nada foi criado, mantém a lista atual e não exibe erro de operação

#### Scenario: Erro de rede ou resposta incerta

- **WHEN** a geração falha antes de uma resposta conclusiva
- **THEN** a tela informa a falha, preserva a faixa digitada e permite nova tentativa, sem afirmar que as vagas foram criadas

#### Scenario: Envio repetido pela interface

- **WHEN** o Administrador tenta confirmar novamente enquanto o comando está pendente
- **THEN** a ação permanece desabilitada e nenhuma segunda requisição é enviada

### Requirement: Acessibilidade do cadastro em lote

O sistema SHALL tornar o cadastro em lote operável por teclado e toque, com rótulos, erros associados, prévia anunciada e layout utilizável a partir de 320 px, sem comunicar conflito apenas por cor.

#### Scenario: Operação por teclado

- **WHEN** o Administrador percorre o formulário apenas com Tab, setas e Enter
- **THEN** todos os campos, a prévia e a confirmação são alcançáveis, o foco é visível e a ordem acompanha a leitura

#### Scenario: Prévia anunciada

- **WHEN** a quantidade ou os códigos da prévia mudam
- **THEN** a contagem é anunciada de forma educada por leitor de tela e os erros de campo são associados ao respectivo controle

#### Scenario: Tela estreita

- **WHEN** o formulário é usado em viewport de 320 px
- **THEN** campos, prévia e ações se reorganizam sem rolagem horizontal e sem ocultar a confirmação

#### Scenario: Conflito com alternativa textual

- **WHEN** a prévia ou o resultado contém códigos existentes
- **THEN** a condição é descrita em texto além da cor, e a opção de ignorar existentes permanece identificável e operável

#### Scenario: Movimento reduzido

- **WHEN** o sistema operacional solicita movimento reduzido
- **THEN** a prévia e os avisos não dependem de animação para serem compreendidos
