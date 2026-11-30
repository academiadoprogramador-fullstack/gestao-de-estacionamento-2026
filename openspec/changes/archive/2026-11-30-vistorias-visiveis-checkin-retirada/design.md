# Design

## Context

Os endpoints de vistoria textual e fotos já existem, exigem autorização no servidor e registram auditoria. O que está oculto é o acesso na interface: o detalhe do atendimento e a entrega exigem cliques separados para carregar texto e fotos. O documento do titular continua sendo um dado mais restrito, com leitura explícita.

## Goals / Non-Goals

**Goals:**

- Carregar vistorias e fotos automaticamente nos contextos em que o atendimento já está acessível.
- Mostrar texto de entrada e saída simultaneamente no detalhe.
- Exibir miniaturas das fotos sem o passo “Consultar fotos”.
- Exibir a vistoria recém-confirmada no sucesso do check-in.
- Preservar autorização, auditoria, retenção, limites e comportamento de falha.

**Non-Goals:**

- Alterar endpoints, DTOs ou banco.
- Expor documento do titular automaticamente.
- Criar galeria pública, cache persistente ou URLs do R2 no navegador.
- Ampliar perfis autorizados ou remover auditoria.

## Decisions

### 1. Manter contratos HTTP e carregar pela SPA

O detalhe continuará usando `GET /attendances/{id}/entry-inspection`, `GET /attendances/{id}/exit-inspection` e os endpoints de fotos. A SPA passa a chamá-los automaticamente ao selecionar o atendimento/abrir a entrega. Alternativa descartada: incluir texto/fotos no DTO de detalhe, o que mudaria o contrato e misturaria leitura sensível com a projeção comum.

### 2. Leituras de vistoria em paralelo ao detalhe, com descarte por contexto

`Atendimentos` mantém o contexto de seleção e carrega entrada e saída na mesma sequência de abertura do detalhe. Se uma leitura falhar, apenas o bloco afetado mostra erro. Respostas tardias continuam descartadas ao trocar de atendimento, fechar ou sair.

### 3. Fotos com lista e miniaturas automáticas

`FotosVistoria` ganha carregamento automático padrão: ao montar, consulta a lista de metadados e busca o conteúdo de cada foto confirmada para gerar miniaturas em memória. O botão “Consultar fotos” passa a ser “Atualizar fotos”. Cada leitura continua usando o endpoint bearer e a auditoria do servidor; URLs são `blob:` temporárias e revogadas ao destruir o componente. Falha de uma foto não derruba a galeria nem o texto.

### 4. Documento permanece explícito

O botão “Ler documento do titular” e a leitura auditada continuam inalterados. A vistoria é operacional para os três perfis; o documento completo continua restrito a Caixa/Administrador e a uma ação explícita.

### 5. Check-in guarda o texto confirmado

Antes de limpar o formulário, o check-in guarda o texto enviado em um signal e o exibe no cartão de sucesso. As fotos continuam com a fila de envio já existente; a falha de uma foto não apaga o texto.

## Prototype

[`prototypes/atendimento-vistorias.html`](prototypes/atendimento-vistorias.html) mostra o detalhe do atendimento com vistoria de entrada e saída visíveis, miniaturas das fotos e o documento ainda sob o botão explícito. Reutiliza o shell e os tokens do refino visual. A implementação usa Tailwind e os componentes existentes; os dados são sintéticos.

## Risks / Trade-offs

- **Mais requisições ao abrir o detalhe** → são no máximo duas vistorias e cinco fotos por vistoria no MVP; falhas são isoladas por bloco.
- **Auditoria automática em vez de clique** → a leitura continua autorizada e auditada no servidor; o evento passa a ocorrer ao abrir o contexto, não ao clicar.
- **Miniaturas em memória** → URLs são revogadas ao fechar/destruir; nenhum binário é persistido no navegador.
- **Downgrade de privacidade percebido** → documento continua explícito; apenas vistorias operacionais já autorizadas ficam visíveis.
- **Testes existentes que esperam cliques** → atualizar Vitest/E2E para os novos estados automáticos.

## Migration Plan

1. Atualizar `FotosVistoria` para carregar automaticamente lista/conteúdo.
2. Atualizar `Atendimentos` para carregar e exibir as duas vistorias.
3. Atualizar `Delivery` para carregar o texto ao abrir.
4. Atualizar `CheckIn` para preservar o texto confirmado no sucesso.
5. Atualizar testes, evidências e documentação. Rollback = reverter a SPA; não há migração de dados.

## Open Questions

Nenhuma.
