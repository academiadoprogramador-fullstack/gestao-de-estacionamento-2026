# Spec Delta

## ADDED Requirements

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
