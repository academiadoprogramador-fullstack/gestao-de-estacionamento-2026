# Spec Delta

## ADDED Requirements

### Requirement: Seleção de vaga em grade sem reserva

O check-in SHALL permitir escolher a vaga livre em retângulos compactos, sem reservar ou alterar a disponibilidade antes da confirmação, mantendo o servidor como autoridade da atribuição e do conflito.

#### Scenario: Escolha confirmada

- **WHEN** o operador escolhe uma vaga livre nos retângulos compactos e confirma o check-in com os demais campos válidos
- **THEN** o servidor atribui a vaga na mesma transação da entrada, e a ocupação fica vinculada ao atendimento criado

#### Scenario: Seleção não reserva

- **WHEN** o operador escolhe uma vaga livre sem confirmar o check-in
- **THEN** a vaga continua disponível para outros usuários e nenhuma ocupação, reserva ou alteração de situação é criada

#### Scenario: Disputa pela vaga escolhida

- **WHEN** outra entrada ocupa a vaga escolhida antes da confirmação
- **THEN** a API recusa o check-in com conflito explícito, nenhum atendimento é criado e a tela recarrega as vagas livres para nova escolha

#### Scenario: Vaga fica ocupada após o carregamento

- **WHEN** a vaga aparece livre nos retângulos compactos, mas já está ocupada no momento da confirmação
- **THEN** o servidor rejeita a atribuição e a interface apresenta o conflito sem reaproveitar silenciosamente a mesma vaga

#### Scenario: Correção após rejeição de validação

- **WHEN** a API rejeita o check-in por um campo inválido antes de avaliar a ocupação
- **THEN** a vaga escolhida permanece selecionada e o operador pode corrigir o formulário e repetir explicitamente

#### Scenario: Vaga ocupada fora das opções

- **WHEN** a seleção do check-in é carregada
- **THEN** ela contém somente vagas livres, e uma vaga ocupada não pode ser escolhida nem enviada pela interface
