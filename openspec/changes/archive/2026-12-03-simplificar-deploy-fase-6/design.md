# Design

## Context

Ver `proposal.md` para a motivação. O plano documentado da Fase 6 ainda pressupõe duas configurações manuais que agora serão evitadas: identidade gerenciada do App Service para o Azure SQL e criação manual de app registration/federação OIDC e token do SWA. O usuário vai criar manualmente o Azure SQL com SQL auth e os recursos App Service/SWA com deployment no GitHub configurado pelo portal; o Azure gerará os workflows e credenciais iniciais. O agente atuará depois, consolidando os workflows e configurando migrações, smoke e parâmetros.

A mudança continua sendo de **plano e documentação**: não há código, workflow, migration ou recurso a criar nesta etapa.

## Goals / Non-Goals

**Goals:**

- Substituir a identidade gerenciada por SQL auth com credenciais separadas de runtime e migração.
- Aproveitar o deployment GitHub gerado pelo portal Azure para App Service e SWA, sem recriar OIDC/tokens manualmente.
- Consolidar os workflows gerados em um pipeline único e previsível.
- Manter a ordem migração → API → smoke → SPA → smoke, sem seed automático e sem DDL no runtime.
- Reduzir a configuração manual e registrar apenas as verificações que restarem.

**Non-Goals:**

- Implementar os workflows, o job de migração, `appsettings.Production.json`, `environment.production.ts` ou qualquer alteração de código nesta change.
- Criar ou provisionar recursos Azure/R2.
- Usar Key Vault, Application Insights, Log Analytics, managed identity ou plano pago.
- Alterar contratos, regras de negócio, permissões funcionais ou o recorte de publicação única.

## Decisions

### 1. SQL auth em vez de identidade gerenciada

O Azure SQL será criado manualmente com autenticação SQL. O acesso será dividido em:

- **Runtime:** login/usuário dedicado da aplicação, com permissões mínimas de leitura/escrita e uso das sequências, sem DDL. A connection string fica em `ConnectionStrings__Estacionamento` no App Settings, com senha.
- **Migração:** login/usuário separado, com permissões de DDL apenas durante a migração. A connection string fica em um secret do GitHub usado somente pelo job de migração.
- **Administração:** o login administrativo criado no portal é usado apenas para criar banco, usuários e permissões; não é usado pelo runtime nem pelo pipeline normal.

Alternativas descartadas: manter identidade gerenciada (mais uma configuração manual e um vínculo de identidade a validar no F1) e usar a conta administrativa no runtime (excesso de privilégio). O custo da SQL auth é a necessidade de guardar e rotacionar senhas; isso é aceito para a demonstração sintética e será registrado no checklist.

### 2. Deployment gerado pelo portal, não recriado manualmente

App Service e SWA serão criados com deployment no GitHub configurado no portal. O Azure poderá gerar:

- workflow do App Service com **OIDC** ou publish profile;
- workflow do SWA com **token de deployment**;
- secrets/variáveis e, conforme a opção escolhida, federação de identidade.

O agente **não** criará app registration, federação OIDC, token do SWA ou publish profile manualmente. Primeiro identificará o que o portal gerou, preservará os nomes e o mecanismo, e só então consolidará os workflows. Se o App Service gerar publish profile em vez de OIDC, isso será registrado como limitação e o segredo será tratado como credencial sensível; não será criada uma configuração OIDC paralela.

Alternativa descartada: exigir OIDC manual antes do deployment. Isso contraria a simplificação pedida e duplica o que o portal já criou.

### 3. Um pipeline consolidado

O pipeline final terá um único workflow com jobs/etapas:

1. build e testes do backend e frontend;
2. migração controlada do Azure SQL, usando a credencial de migração;
3. deploy da API no App Service;
4. smoke da API (`/health`, preflight/CORS, `401` sem sessão);
5. deploy da SPA no SWA;
6. smoke da SPA e fallback de rotas;
7. primeira jornada sintética após a publicação inicial.

Gatilhos: `push` na `main` e `workflow_dispatch` para a primeira publicação/rollback. `concurrency` impede publicações simultâneas. O merge na `main` continua manual; não há aprovação manual no deploy. Os workflows gerados pelo Azure podem ser usados como base, mas não devem permanecer duplicados executando em paralelo.

Alternativa descartada: manter três workflows independentes (CI, App Service, SWA), que podem publicar fora de ordem ou competir pelo mesmo commit.

### 4. Migração com SQL auth e falha fechada

O job de migração usará a connection string de migração e executará as migrations antes do deploy da API. Se a migração falhar, API e SPA não serão publicadas. O runtime não executa `Database.MigrateAsync()` em Production e não recebe permissão de DDL. Depois da migração, a regra temporária de firewall do runner deve ser removida.

### 5. Configuração de produção continua sem cofre dedicado

Parâmetros não sensíveis ficam em `appsettings.Production.json` e na configuração pública da SPA. Segredos SQL, chaves AES/JWT e credenciais R2 ficam em App Settings do App Service e/ou nos secrets gerados pelo Azure no GitHub, sem Key Vault. O backup automático do SQL não cobre chaves nem R2; isso permanece como risco aceito para dados sintéticos.

### 6. Atualização documental coerente

PRD, TDD e checklist da Fase 6 devem deixar de afirmar identidade gerenciada/OIDC manual e passar a descrever SQL auth, deployment gerado pelo portal e pipeline consolidado. O README deve ser ajustado apenas onde der orientação de publicação; ele continua sem painel de status de desenvolvimento.

## Risks / Trade-offs

- **Senhas SQL em App Settings/GitHub** → usar logins dedicados, permissões mínimas, secrets mascarados, rotação e proibição de logar a connection string.
- **Workflow gerado usar publish profile em vez de OIDC** → registrar o mecanismo real, proteger o segredo e não criar uma configuração paralela; se o usuário quiser OIDC, revisar depois.
- **Consolidação quebrar o deployment gerado** → preservar as actions, nomes de secrets e parâmetros que funcionaram; validar com `workflow_dispatch` antes de confiar no push da `main`.
- **Migração usando credencial administrativa** → criar login de migração separado e limitar o uso do administrador ao provisionamento.
- **Firewall do SQL bloquear o runner ou o App Service** → liberar IPs de saída do App Service e o IP temporário do runner; remover a regra temporária após a migração.
- **Segredo SQL exposto em documentação** → registrar apenas nomes e finalidades, nunca valores; o checklist deve exigir evidência sem PII/segredos.

## Migration Plan

1. Atualizar os documentos na feature branch.
2. Revisar referências remanescentes a identidade gerenciada/OIDC manual na Fase 6.
3. Validar links, `openspec validate --all --strict` e diff somente documental.
4. Rollback: reverter os commits documentais; não há migração de dados, configuração ou infraestrutura.

## Open Questions

Nenhuma que altere o plano. O mecanismo real gerado pelo Azure (OIDC, publish profile ou token), os nomes dos secrets e as permissões efetivas dos logins SQL serão registrados como evidência na execução da Fase 6, sem mudar o recorte documental.
