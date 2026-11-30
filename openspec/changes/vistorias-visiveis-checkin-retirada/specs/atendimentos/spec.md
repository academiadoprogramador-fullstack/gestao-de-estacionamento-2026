# Spec Delta

## ADDED Requirements

### Requirement: Vistoria confirmada visível no sucesso do check-in

A confirmação do check-in SHALL exibir o texto da vistoria de entrada que acabou de ser confirmado, junto dos estados das fotos selecionadas, sem exigir nova ação de consulta.

#### Scenario: Check-in confirmado com texto

- **WHEN** a entrada é registrada com sucesso
- **THEN** a confirmação mostra o texto da vistoria de entrada enviado, o identificador, a vaga e o horário

#### Scenario: Entrada sem fotos

- **WHEN** o check-in é confirmado sem fotos
- **THEN** a confirmação mantém o texto da vistoria visível e informa que nenhuma foto foi selecionada

#### Scenario: Falha de uma foto

- **WHEN** uma foto falha após o check-in confirmado
- **THEN** o texto da vistoria permanece visível e a repetição se limita à foto afetada, sem novo check-in
