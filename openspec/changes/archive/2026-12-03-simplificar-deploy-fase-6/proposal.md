# Proposal

## Why

O plano atual da Fase 6 exige provisionar os recursos e depois montar manualmente a configuração de publicação: app registration/federação OIDC, tokens do SWA e identidade gerenciada para o Azure SQL. Isso aumenta a superfície de configuração e antecipa decisões que o próprio portal Azure pode materializar. A simplificação pedida é criar manualmente o Azure SQL com **SQL auth** e os recursos App Service/SWA com **deployment já configurado no GitHub**, aproveitando os workflows, OIDC/tokens e segredos gerados pelo Azure; o trabalho do agente passa a ser consolidar esses workflows em um pipeline único e configurar migrações, smoke e parâmetros de produção.

## What Changes

- Trocar a identidade gerenciada do Azure SQL por **SQL auth com usuários dedicados**: um login de runtime com permissões mínimas e um login/procedimento separado de migração; o administrador do servidor é usado apenas no provisionamento manual.
- Passar a criar App Service e Static Web App pelo portal com **deployment no GitHub já configurado**, reutilizando os workflows e segredos gerados automaticamente pelo Azure (OIDC, publish profile ou token do SWA, conforme o mecanismo escolhido no portal).
- Consolidar os workflows gerados em **um único pipeline**: CI, migração controlada, deploy da API, smoke da API, deploy da SPA e smoke da SPA, com `push` na `main` e `workflow_dispatch`.
- Atualizar PRD, TDD, `docs/fases/fase-6.md` e o README para refletir a nova superfície: sem identidade gerenciada, sem app registration OIDC manual e com segredos SQL em App Settings/GitHub.
- Registrar no checklist as novas verificações: mecanismo efetivamente gerado pelo Azure, nomes dos segredos, permissões mínimas dos logins SQL, rotação de senhas, firewall e ordem do pipeline consolidado.
- Não implementar workflows, migrations, configuração ou código nesta change; o recorte é exclusivamente documental.

## Capabilities

### New Capabilities

Nenhuma. A mudança altera o plano de implantação e a documentação, sem modificar comportamento observável do sistema; por isso o change declara `skip_specs: true`.

### Modified Capabilities

Nenhuma. As especificações existentes permanecem válidas; não há requisito funcional novo, modificado ou removido.

## Impact

- **Documentação:** `docs/prd.md`, `docs/tdd.md`, `docs/fases/fase-6.md` e `README.md` quando houver orientação de publicação a corrigir.
- **Código, API, banco, migrations, configuração executável e workflows:** nenhum impacto nesta change.
- **Fase 6:** continua não iniciada; a mudança apenas substitui o plano de identidade/deploy e as verificações pendentes.
- **Rastreabilidade:** PRD §5.10, §9, §10 e §12; TDD §6.1, §6.4, §8 e §9; itens F6-01–F6-06 e decisões DT-19/23/25.
