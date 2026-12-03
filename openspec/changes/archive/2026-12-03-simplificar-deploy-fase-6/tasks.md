# Tasks

## 1. Inventário

- [x] 1.1 Localizar em PRD, TDD, checklist da Fase 6 e README todas as referências a identidade gerenciada, app registration/federação OIDC manual, token do SWA e ordem de deploy; verificação: lista de ocorrências cobre os arquivos que serão alterados.
- [x] 1.2 Confirmar no repositório que ainda não há workflow consolidado, `appsettings.Production.json`, configuração de produção da SPA ou job de migração; verificação: busca não encontra esses artefatos ou registra o que existir.

## 2. Checklist da Fase 6

- [x] 2.1 Atualizar as decisões fechadas de `docs/fases/fase-6.md`: SQL auth dedicado no Azure SQL, sem identidade gerenciada; App Service/SWA com deployment configurado no portal; aproveitamento dos workflows/segredos gerados pelo Azure; pipeline consolidado pelo agente; verificação: a tabela de decisões não menciona identidade gerenciada nem OIDC manual.
- [x] 2.2 Substituir as verificações de OIDC manual e migração por: mecanismo efetivamente gerado pelo Azure, nomes dos segredos, login de runtime sem DDL, login de migração separado, firewall do runner, ordem do pipeline consolidado e smoke; verificação: `F6-Q05`–`F6-Q11` refletem a nova superfície e continuam com estado pendente.
- [x] 2.3 Acrescentar uma verificação explícita para rotação e menor privilégio das senhas SQL e para o tratamento de publish profile/token gerado pelo Azure; verificação: o item existe, não contém valores de senha e exige evidência de rotação/permissões.
- [x] 2.4 Atualizar a ordem sugerida e os critérios de início para refletir a criação manual do banco/recursos com deployment no GitHub e a consolidação posterior dos workflows; verificação: a sequência não exige criar OIDC/token manualmente.
- [x] 2.5 Revisar o registro de evidências para aceitar o mecanismo de deploy gerado e os nomes reais dos segredos, sem repetir credenciais; verificação: o documento não declara publicação, custo zero ou backup como concluídos.

## 3. PRD

- [x] 3.1 Atualizar `docs/prd.md` §5.10: trocar identidade gerenciada por SQL auth dedicada, registrar o deployment GitHub gerado pelo portal e o pipeline consolidado; verificação: a seção não promete identidade gerenciada e mantém o recorte de produção única sintética.
- [x] 3.2 Ajustar os critérios de aceite e a seção de publicação para exigir autenticação SQL dedicada, migração controlada e deploy gerado/consolidado; verificação: o aceite não usa “identidade gerenciada” e continua sem declarar publicação ou custo zero já verificados.
- [x] 3.3 Atualizar a tabela do §12 com a verificação da credencial SQL, do deployment gerado e da consolidação do pipeline; verificação: as novas verificações permanecem pendentes e não reabrem decisões de escopo.
- [x] 3.4 Revisar a orientação de configuração/segredos do PRD para SQL auth e App Settings/GitHub, sem sugerir Key Vault ou managed identity; verificação: busca no PRD não encontra identidade gerenciada na Fase 6.

## 4. TDD

- [x] 4.1 Atualizar DT-19/DT-23/DT-25 para SQL auth com usuários dedicados, deployment GitHub gerado pelo portal e segredos em App Settings/GitHub; verificação: as decisões não dependem de identidade gerenciada nem de app registration OIDC manual.
- [x] 4.2 Atualizar o §6.1: ordem de provisionamento, configuração do App Service, credenciais SQL, bootstrap do administrador, pipeline consolidado e smoke; verificação: a sequência descreve migração antes da API e não exige OIDC manual.
- [x] 4.3 Atualizar o §6.4 e o roadmap (§8) para refletir SQL auth e o workflow consolidado; verificação: F6-02/F6-04 não mencionam identidade gerenciada e continuam desmarcados.
- [x] 4.4 Revisar as referências técnicas do TDD, removendo a dependência de tutorial de identidade gerenciada para a publicação e mantendo referências de SQL auth/deployment do Azure; verificação: não restam links ou textos que contradigam a decisão.
- [x] 4.5 Revisar as menções a backup e ao runtime sem DDL para manter coerência com a credencial de migração separada; verificação: o TDD continua afirmando backup automático do SQL e ausência de cobertura para R2/chaves.

## 5. README e coerência

- [x] 5.1 Ajustar no README somente a orientação de publicação que menciona identidade gerenciada, substituindo por SQL auth com usuário dedicado e segredos em App Settings/GitHub; verificação: o README não volta a exibir status de fases ou publicação planejada.
- [x] 5.2 Revisar os quatro documentos em conjunto para garantir uma única descrição da superfície de deploy, sem misturar managed identity, OIDC manual e publish profile gerado; verificação: leitura cruzada de PRD §5.10, TDD §6.1/§6.4/§8, `docs/fases/fase-6.md` e README.
- [x] 5.3 Verificar todos os links relativos e nomes de arquivos citados; verificação: script de checagem retorna zero links quebrados.
- [x] 5.4 Executar `openspec validate --all --strict`; verificação: validação sem falhas e change doc-only com `skip_specs: true`.
- [x] 5.5 Confirmar que somente README/docs e artefatos OpenSpec foram alterados; verificação: `git status --short` e `git diff --stat` não mostram código, workflows, migrations ou configuração executável.

## Workflow follow-up

- Aguardar a aprovação explícita no sistema de questões do harness antes de implementar a documentação.
- Após a aprovação, implementar as tarefas, arquivar a change e abrir PR da feature branch para a `main` conforme o template, sem merge manual.
