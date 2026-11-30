# Spec Delta

## ADDED Requirements

### Requirement: Leitura direta da vistoria na retirada

A operação de retirada/entrega SHALL carregar automaticamente o texto da vistoria de saída registrada para os três perfis autorizados, mantendo a autorização e a auditoria no servidor, sem exigir uma ação separada de consulta.

#### Scenario: Entrega com vistoria registrada

- **WHEN** um dos três perfis abre a operação de entrega de um atendimento com vistoria de saída
- **THEN** o texto da vistoria, com autor e horário, é exibido automaticamente após a autorização e o registro da leitura no servidor

#### Scenario: Vistoria ainda não registrada

- **WHEN** a operação de entrega é aberta sem vistoria de saída
- **THEN** a tela informa que a vistoria ainda não foi registrada e mantém o formulário de registro disponível ao perfil autorizado

#### Scenario: Falha de leitura

- **WHEN** a leitura da vistoria falha
- **THEN** a tela apresenta erro textual no bloco da vistoria, não inventa conteúdo e mantém a entrega bloqueada enquanto a vistoria for obrigatória

#### Scenario: Registro confirmado atualiza a leitura

- **WHEN** a vistoria é registrada com sucesso
- **THEN** o texto confirmado passa a ser exibido diretamente na operação, sem nova ação de consulta
