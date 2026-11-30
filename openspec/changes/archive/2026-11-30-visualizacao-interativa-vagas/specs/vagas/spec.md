# Spec Delta

## ADDED Requirements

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
