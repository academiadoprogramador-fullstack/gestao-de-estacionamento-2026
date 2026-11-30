# Spec Delta

## ADDED Requirements

### Requirement: Carregamento direto das fotos da vistoria

A SPA SHALL carregar automaticamente a lista e as miniaturas das fotos confirmadas quando o detalhe do atendimento ou a operação de retirada/entrega for aberto, para os perfis já autorizados, mantendo autorização e auditoria no servidor e sem exigir o passo “Consultar fotos”.

#### Scenario: Fotos aparecem com o atendimento

- **WHEN** o detalhe ou a operação de retirada é aberto e existem fotos confirmadas
- **THEN** a lista e as miniaturas são exibidas automaticamente para o perfil autorizado

#### Scenario: Nenhuma foto anexada

- **WHEN** a vistoria não possui fotos
- **THEN** o bloco informa que nenhuma foto foi anexada e mantém a vistoria textual visível

#### Scenario: Falha ao carregar uma foto

- **WHEN** o conteúdo de uma foto não pode ser carregado
- **THEN** apenas aquele item apresenta erro textual e a vistoria textual, a consulta e os demais itens continuam disponíveis

#### Scenario: Foto enviada atualiza a galeria

- **WHEN** uma nova foto é confirmada
- **THEN** a galeria é atualizada automaticamente, sem exigir recarregar a página

#### Scenario: Documento não é afetado

- **WHEN** as fotos são carregadas automaticamente
- **THEN** o documento completo do titular continua sob ação explícita e auditada
