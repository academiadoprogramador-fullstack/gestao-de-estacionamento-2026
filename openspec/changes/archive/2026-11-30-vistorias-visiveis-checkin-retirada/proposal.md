# Vistorias visíveis no check-in e na retirada

## Why

Hoje o texto da vistoria e as fotos ficam atrás de ações adicionais no detalhe do atendimento e na operação de entrega. Quem já pode consultar o atendimento precisa descobrir botões separados para ver informações operacionais essenciais. A vistoria deve acompanhar o atendimento, reduzindo cliques e ruído sem ampliar os perfis autorizados.

## What Changes

- Carregar automaticamente a vistoria textual de entrada no detalhe do atendimento para os três perfis que já podem consultá-lo.
- Carregar automaticamente a vistoria textual de saída no detalhe e na operação de retirada/entrega quando ela existir.
- Carregar automaticamente a lista e as miniaturas das fotos das vistorias de entrada e saída para os perfis já autorizados, sem exigir “Consultar fotos” antes de ver o conteúdo.
- Exibir a vistoria textual confirmada no sucesso do check-in e manter as fotos selecionadas visíveis na fila de envio.
- Manter o documento completo do titular sob ação explícita e auditada; a mudança não libera documento automaticamente.
- Manter autorização por perfil e auditoria no servidor para texto e fotos. Não alterar contratos HTTP, banco, permissões ou regras de retenção.
- Atualizar testes Vitest/Playwright e as especificações de consulta, vistoria de saída, fotos e check-in.

Fora do escopo: expor documento do titular sem ação, alterar endpoints, criar galeria pública, mudar retenção, permitir perfis adicionais ou remover auditoria.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `consulta-atendimentos`: detalhe passa a carregar vistoria de entrada/saída e fotos diretamente para os perfis autorizados.
- `vistoria-saida`: operação de entrega exibe o texto registrado automaticamente, mantendo autorização/auditoria no servidor.
- `fotos-vistoria`: lista e miniaturas são carregadas automaticamente no atendimento/entrega, sem o passo “Consultar fotos”.
- `atendimentos`: confirmação do check-in exibe a vistoria textual confirmada junto das fotos da entrada.

## Impact

- **Frontend:** `features/atendimentos`, `features/delivery`, `features/check-in`, `shared/fotos-vistoria`; ajustes de estado, carregamento e acessibilidade.
- **Testes:** Vitest de atendimento, entrega, check-in e fotos; Playwright das jornadas de consulta, check-in e retirada.
- **Sem impacto:** API, migrations, banco, R2, permissões, cálculos, retenção e publicação.
- **Rastreabilidade:** PRD §5.1/§5.4–5.6/§9; TDD §4.3–4.4 e §5.1–5.2.
