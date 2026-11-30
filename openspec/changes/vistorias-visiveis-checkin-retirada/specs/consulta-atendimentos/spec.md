# Spec Delta

## ADDED Requirements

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
