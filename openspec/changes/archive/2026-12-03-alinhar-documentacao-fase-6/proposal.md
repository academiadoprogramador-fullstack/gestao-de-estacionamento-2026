# Proposal

## Why

A documentação principal ainda retrata o projeto no intervalo das Fases 1–3, enquanto as Fases 4 e 5, o refinamento visual, a visualização interativa das vagas e a geração assistida já foram implementados, verificados e arquivados. Antes de iniciar a Fase 6, é necessário alinhar PRD e TDD ao estado real do repositório e registrar, como verificações ainda não executadas, as questões que condicionam a publicação única em produção — sem antecipar decisões, evidências ou resultados e sem transformar o README em painel de status de desenvolvimento.

## What Changes

- Manter o `README.md` focado em produto, uso local, testes, CI e referências: remover a seção histórica de fase e não introduzir status de fases, roadmap ou publicação planejada.
- Corrigir no README afirmações desatualizadas sobre relatórios RF-12, cópias locais de backup e materiais de recuperação, sem declarar publicação, conformidade WCAG, SLA ou validação operacional concluída.
- Atualizar o PRD (`docs/prd.md`) com o estado de implementação em 03/12/2026, a situação das Fases 1–5 e dos refinamentos pré-Fase 6, e a referência ao checklist de questões em aberto da publicação, preservando que não há decisão de escopo aberta.
- Atualizar o TDD (`docs/tdd.md`) para distinguir desenho consolidado de evidências implementadas, ajustar títulos e status das iniciativas já concluídas, e referenciar o checklist operacional da Fase 6 sem marcar itens de publicação como concluídos.
- Criar `docs/fases/fase-6.md` como documento de planejamento e checklist de verificações da publicação única em produção, registrando questões em aberto (elegibilidade/cotas/região, runtime .NET 10 no App Service F1, backup, R2 de produção, OIDC, migração controlada, bootstrap do administrador e custo zero) sem decidir por elas nem antecipar resultados.
- Não alterar código da aplicação, contratos HTTP, migrations, configuração executável, pipeline ou infraestrutura.

## Capabilities

### New Capabilities

Nenhuma. A mudança é exclusivamente documental e não altera comportamento observável do sistema; por isso o change declara `skip_specs: true`.

### Modified Capabilities

Nenhuma. As especificações existentes permanecem válidas; não há requisito de comportamento novo, modificado ou removido.

## Impact

- **Documentação:** `README.md`, `docs/prd.md`, `docs/tdd.md` e novo `docs/fases/fase-6.md`.
- **Código, API, banco, dependências e pipeline:** nenhum impacto; nenhum arquivo de aplicação, migration, configuração executável ou workflow será alterado.
- **Estado do projeto:** a Fase 6 continua não iniciada; nenhum recurso Azure/R2 de produção, publicação, migração controlada, smoke ou jornada sintética será executado nesta mudança.
- **Rastreabilidade:** PRD §5.10 e §12; TDD §6.1, §8 e §9; itens F6-01–F6-06 e decisões DT-07/11/19/23/25.
