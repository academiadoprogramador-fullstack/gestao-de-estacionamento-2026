# Proposal

## Why

O planejamento da Fase 6 define o backend no **App Service Linux F1 com código .NET**, mas essa configuração não gerou workflow de deploy no Deployment Center do portal Azure na conta-alvo. Sem esse workflow inicial, o pipeline consolidado precisa ser criado do zero em vez de reaproveitar o mecanismo gerado pelo portal. A troca para **App Service Windows F1 com código .NET** mantém a premissa de custo recorrente zero e restaura o fluxo de deployment GitHub gerado pelo portal, que a Fase 6 já depende para consolidar a publicação.

## What Changes

- Atualizar o PRD §5.10 e as menções de publicação para registrar o backend no **Azure App Service Windows F1 (código .NET)** em vez de Linux F1, preservando SWA Free, Azure SQL gratuito, R2 e custo zero.
- Atualizar o TDD: decisões DT-17, DT-19 e DT-23, diagrama/§6.1/§8 e verificações de implantação passam a citar Windows F1 e a validar os binários nativos **Win32** do SkiaSharp para produção, mantendo Linux no desenvolvimento local.
- Atualizar `docs/fases/fase-6.md`: decisão fechada, verificação F6-Q02 e ordem de provisionamento passam a tratar Windows F1 e o workflow gerado pelo Deployment Center; a motivação da troca (Linux código .NET não gerou workflow) fica registrada.
- Revisar o README apenas onde a publicação citar o plano do App Service, sem duplicar o checklist nem declarar recursos provisionados.
- Não alterar código da aplicação, contratos HTTP, migrations, configuração executável, pipeline ou infraestrutura.

## Capabilities

### New Capabilities

Nenhuma. A mudança é exclusivamente documental e não altera comportamento observável do sistema; por isso o change declara `skip_specs: true`.

### Modified Capabilities

Nenhuma. As especificações existentes permanecem válidas; a topologia de publicação é decisão de planejamento registrada em PRD/TDD, não requisito de comportamento novo.

## Impact

- **Documentação:** `docs/prd.md`, `docs/tdd.md`, `docs/fases/fase-6.md` e, se necessário, `README.md`.
- **Código, API, banco, dependências e pipeline:** nenhum impacto nesta mudança; nenhum workflow ou recurso Azure será criado.
- **Publicação:** o backend passa a ser planejado no Windows F1; continuam pendentes a verificação de disponibilidade/runtime .NET 10, a compatibilidade dos binários Win32 do SkiaSharp, a geração do workflow pelo Deployment Center e a confirmação de custo zero.
- **Rastreabilidade:** PRD §5.10, §9, §10 e §12; TDD DT-17/19/23, §6.1, §6.4 e §8; itens F6-01–F6-06; decisão registrada em issue/question do harness na revisão de 07/12/2026.
