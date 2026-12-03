# Proposal

## Why

O plano atual ainda deixa a configuração dos App Settings de produção como uma etapa manual no portal Azure. Isso separa a configuração do deploy, dificulta a rotação de credenciais e aumenta a chance de divergência entre o que está no GitHub e o que o App Service usa. A configuração deve ser aplicada pelo próprio workflow consolidado, lendo secrets e variáveis do GitHub quando necessário.

## What Changes

- O workflow consolidado passa a aplicar os **App Settings de produção** no App Service antes do deploy da API, usando `az webapp config appsettings set` ou equivalente.
- Valores sensíveis — connection string SQL de runtime, chaves JWT/AES e credenciais R2 — passam a vir de **secrets do GitHub**, preferencialmente no environment `production`.
- Valores não sensíveis — ambiente, `AllowedHosts`, CORS, parâmetros regionais e limites — vêm de variáveis do GitHub ou de `appsettings.Production.json`, conforme o workflow.
- O workflow deve validar a presença dos secrets obrigatórios, evitar imprimir valores em logs e remover arquivos temporários com segredos.
- A ordem do pipeline passa a ser: build/testes → migração → aplicar App Settings → deploy da API → smoke → deploy da SPA → smoke.
- Requisito de autenticação: o workflow precisa de autenticação Azure (preferencialmente OIDC gerada pelo portal) para alterar App Settings. Se o deployment gerado usar apenas publish profile, isso será registrado e complementado com OIDC/credencial, sem criar configuração duplicada.
- Adicionar ao README um **inventário de secrets e variáveis de publicação**, relacionando cada secret do GitHub ao App Setting correspondente, à finalidade e ao que é gerado automaticamente pelo Azure, sem expor valores.
- Atualizar PRD, TDD, checklist da Fase 6 e README; nenhum workflow, código ou migration será alterado nesta change.

## Capabilities

### New Capabilities

Nenhuma. A mudança altera o plano de configuração e a documentação, sem modificar comportamento observável do sistema; por isso o change declara `skip_specs: true`.

### Modified Capabilities

Nenhuma. As especificações existentes permanecem válidas.

## Impact

- **Documentação:** `docs/prd.md`, `docs/tdd.md`, `docs/fases/fase-6.md` e `README.md`.
- **Código, API, banco, migrations, workflows e configuração executável:** nenhum impacto nesta change.
- **Fase 6:** continua não iniciada; a mudança apenas antecipa que a configuração de produção será feita pelo pipeline.
- **Rastreabilidade:** PRD §5.10, §9, §10 e §12; TDD §6.1, §6.4 e §8; itens F6-02/F6-04 e DT-25.
