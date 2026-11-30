# Vistorias visíveis no check-in e na retirada

**Data da implementação:** 30/11/2026  
**Branch:** `feat/vistorias-visiveis-checkin-retirada`  
**Base:** `feat/refino-visual-frontend` (PR #8, entrega empilhada)  
**Escopo:** PRD §5.1/§5.4–5.6/§9; TDD §4.3–4.4 e §5.1–5.2; mudança OpenSpec `vistorias-visiveis-checkin-retirada`.

## 1. Entregue

- Detalhe do atendimento carrega automaticamente a vistoria textual de entrada e, quando registrada, a vistoria textual de saída para os três perfis autorizados.
- Operação de retirada/entrega carrega automaticamente o texto da vistoria de saída, sem o botão “Consultar texto da vistoria”.
- `app-fotos-vistoria` carrega a lista e as miniaturas das fotos automaticamente no detalhe e na entrega, sem o passo “Consultar fotos”. O botão remanescente foi renomeado para “Atualizar fotos”.
- Miniaturas usam URLs `blob:` temporárias em memória, revogadas ao fechar/destruir; clicar em “Ler foto” amplia a imagem já carregada.
- Check-in mantém o texto da vistoria confirmada visível no cartão de sucesso, antes de limpar o formulário.
- Documento completo do titular continua sob ação explícita e auditada.
- Falha de uma vistoria ou foto fica isolada no bloco afetado; o restante do atendimento permanece disponível.
- O layout do detalhe foi ampliado para dar espaço aos textos e às miniaturas.

## 2. Capturas

| Tela | Arquivo |
| --- | --- |
| Detalhe com entrada, saída, documento e fotos | [detalhe-vistorias.png](evidencias/vistorias-visiveis/detalhe-vistorias.png) |
| Entrega com vistoria visível | [entrega-vistoria.png](evidencias/vistorias-visiveis/entrega-vistoria.png) |
| Check-in com texto confirmado | [check-in-vistoria.png](evidencias/vistorias-visiveis/check-in-vistoria.png) |

## 3. Verificações executadas

| Verificação | Comando | Resultado |
| --- | --- | --- |
| Build da SPA | `npm run build` | Sucesso. |
| Vitest | `npm test -- --run` | **99 aprovados** em 21 arquivos. |
| Playwright focado | `E2E_SPA_URL=http://127.0.0.1:4200 npx playwright test e2e/vistorias-visiveis.spec.ts` | **1 aprovado**: detalhe e entrega carregam vistorias e fotos automaticamente. |
| Playwright de refinamento | `E2E_SPA_URL=http://127.0.0.1:4200 npx playwright test e2e/refino-visual.spec.ts` | **2 aprovados**: tema/tooltip/sidebar/320 px e login por teclado. |
| Listagem Playwright | `npx playwright test --list` | **27 testes** em 7 arquivos. |
| OpenSpec | `openspec validate --all --strict` | **20 itens aprovados, 0 falhas** (duas mudanças ativas). |

## 4. Comportamento de acesso

- Vistorias textuais e fotos: visíveis diretamente para os perfis que já podiam consultar o atendimento (Manobrista, Caixa e Administrador).
- Documento completo: continua exigindo ação explícita e auditoria; não é carregado automaticamente.
- As chamadas de texto/foto continuam passando pela API autenticada, com autorização e auditoria no servidor.
- Nenhum endpoint, DTO, migration, permissão, retenção ou regra de negócio foi alterado.

## 5. Limitações e pendências

- As fotos são carregadas automaticamente no detalhe; o teste de contrato real com R2 continua dependente do ambiente E2E (`E2E_FOTOS=1` e credenciais de teste), que não foi executado nesta rodada.
- A revisão manual com tecnologia assistiva e a declaração de conformidade WCAG 2.2 AA permanecem pendentes para o PR.
- A PR é empilhada sobre `feat/refino-visual-frontend` e deve ser retargetada/revisada após a PR #8.
