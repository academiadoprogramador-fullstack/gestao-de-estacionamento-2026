# Design

## Context

Ver `proposal.md` para a motivação. O plano da Fase 6 já usa SQL auth e aproveita os workflows/credenciais gerados pelo portal Azure. Falta eliminar a configuração manual dos App Settings de produção: a connection string SQL, as chaves JWT/AES e as credenciais R2 não devem ser digitadas no portal nem mantidas em dois lugares. Elas devem existir como secrets do GitHub e ser aplicadas ao App Service pelo pipeline consolidado.

A mudança é documental: não implementa o workflow, não cria secrets e não provisiona recursos.

## Goals / Non-Goals

**Goals:**

- Tornar o workflow consolidado a fonte de aplicação dos App Settings de produção.
- Ler secrets do GitHub para valores sensíveis e variáveis para valores públicos.
- Validar secrets obrigatórios e falhar antes do deploy se algum estiver ausente.
- Evitar que valores sensíveis apareçam em logs, artefatos ou arquivos temporários persistentes.
- Manter a ordem migração → App Settings → API → smoke → SPA → smoke.
- Incluir no README um inventário operacional dos secrets/variáveis de publicação e seus App Settings correspondentes.
- Atualizar a documentação e o checklist sem alterar o recorte de produção única.

**Non-Goals:**

- Implementar workflow, job de migração ou App Settings nesta change.
- Criar, ler ou mover secrets do GitHub automaticamente.
- Introduzir Key Vault, Application Insights, Log Analytics ou plano pago.
- Alterar contratos, regras de negócio ou permissões funcionais.

## Decisions

### 1. GitHub como fonte dos valores sensíveis

Preferir o environment `production` do GitHub para os secrets de runtime; se os workflows gerados pelo Azure usarem secrets de repositório, o agente preserva os nomes e referencia esses secrets, sem duplicar valores. Os secrets mínimos passam a ser:

- `AZURE_SQL_RUNTIME_CONNECTION_STRING` ou `ConnectionStrings__Estacionamento` (connection string SQL do runtime);
- `AZURE_SQL_MIGRATION_CONNECTION_STRING` (somente job de migração);
- `AUTENTICACAO_JWT_CHAVE_V1` (Base64 de 32 bytes);
- `PROTECAO_DADOS_CHAVE_V1` (Base64 de 32 bytes, diferente da JWT);
- `R2_ACCESS_KEY_ID` e `R2_SECRET_ACCESS_KEY`.

Variáveis não secretas: `AZURE_RESOURCE_GROUP`, `AZURE_WEBAPP_NAME`, `AZURE_SWA_NAME`, `SWA_ORIGIN`, `API_BASE_URL`, `R2_ENDPOINT`, `R2_BUCKET` e nomes de servidor/banco quando usados pelo workflow.

Alternativa descartada: manter os App Settings no portal e usar o GitHub apenas para o deploy. Isso mantém duas fontes de configuração e exige atualização manual em cada rotação.

### 2. Workflow aplica os App Settings

O workflow consolidado terá uma etapa de configuração antes do deploy da API:

1. validar que os secrets obrigatórios existem e não estão vazios;
2. montar um JSON de App Settings em arquivo temporário com permissão restrita;
3. executar `az webapp config appsettings set` (ou ação equivalente) com os nomes no formato `Chave__Subchave`;
4. remover o arquivo em `trap`/`finally`;
5. só então publicar a API e executar o smoke.

Os App Settings aplicados incluem, no mínimo:

- `ASPNETCORE_ENVIRONMENT=Production`;
- `AllowedHosts`;
- `Cors__OrigensPermitidas__0`;
- `ConnectionStrings__Estacionamento`;
- `Autenticacao__Jwt__Emissor`, `Audiencia`, `VersaoAtiva`, durações e `Chaves__v1`;
- `ProtecaoDados__VersaoAtiva` e `Chaves__v1`;
- `ArmazenamentoFotos__Habilitado`, endpoint, região, bucket e credenciais R2;
- `ConfiguracaoRegional__Cultura`, `FusoHorario` e `Moeda`;
- `Operacao__IntervaloPollingSegundos`;
- `Autenticacao__LimiteTentativasLoginPorMinuto`.

Parâmetros de limites/orçamento de fotos podem continuar em `appsettings.Production.json`; o workflow pode sobrescrever apenas o que varia por ambiente.

Alternativa descartada: usar `az webapp config appsettings set --settings CHAVE=valor` com valores inline. A linha de comando pode expor segredos em logs/processos e dificultar a limpeza; preferir arquivo temporário e `set +x`.

### 3. Autenticação do workflow

Para alterar App Settings, o workflow precisa de autenticação Azure além do token de deploy do SWA:

- preferir OIDC gerado pelo Deployment Center do App Service, com `id-token: write` e `azure/login`;
- se o portal gerar apenas publish profile, isso não basta para `az webapp config appsettings set`; o workflow deverá receber OIDC/credencial complementar e a limitação será registrada;
- não criar app registration/federação OIDC manual se o portal já gerou uma configuração utilizável;
- preservar o secret de deploy gerado para o App Service, se for publish profile.

Alternativa descartada: usar a conta administrativa do SQL para configurar o App Service. Isso mistura planos de controle e dados e não resolve a autenticação ARM.

### 4. Ordem e falha fechada

A ordem será: build/testes → migração → aplicar App Settings → deploy da API → smoke da API → deploy da SPA → smoke da SPA. Se a migração falhar, os App Settings não serão aplicados e nada será publicado. Se um secret obrigatório faltar, o workflow falhará antes de alterar o App Service. A mudança de App Settings reinicia o App Service; a indisponibilidade breve é aceita no ambiente único sintético e será medida no smoke/jornada.

### 5. Segurança e rotação

- Não usar `set -x`, `echo` de secrets, `az --debug` ou dumps de configuração.
- O arquivo temporário de settings deve ter permissão `600` e ser removido mesmo em falha.
- GitHub mascara secrets nos logs, mas isso não substitui a higiene do workflow.
- A rotação de uma senha/chave exige atualizar o secret no GitHub e executar o workflow; o App Setting só muda no próximo deploy.
- O backup automático do SQL não cobre App Settings, chaves ou R2; manter cópia segura fora do Azure.

### 6. Inventário no README

O README terá uma subseção de publicação com três tabelas curtas, sem valores:

1. **Secrets manuais do GitHub:** nome, App Setting correspondente, finalidade e origem (SQL, JWT, AES, R2).
2. **Variáveis não secretas:** nome, uso e exemplo de valor público.
3. **Gerado automaticamente pelo Azure:** workflow, OIDC/publish profile e token do SWA; apenas conferir, sem criar manualmente.

O inventário deve deixar explícito que os App Settings finais são aplicados pelo workflow, não digitados no portal, e que secrets ausentes fazem o pipeline falhar antes do deploy.

## Risks / Trade-offs

- **Deployment gerado só com publish profile** → não há autenticação ARM para `az`; complementar com OIDC/credencial e registrar a limitação.
- **Secret ausente ou vazio** → workflow falha fechado antes do deploy; validar todos os nomes obrigatórios.
- **Vazamento em logs** → evitar comandos com valores inline, usar arquivo temporário e remover `set -x`.
- **App Settings só atualizados no deploy** → rotação exige novo workflow; documentar no checklist.
- **Reinício do App Service ao alterar settings** → aceitar indisponibilidade breve e medir no smoke/jornada.
- **Divergência entre `appsettings.Production.json` e App Settings** → definir que o workflow sobrescreve os valores finais e documentar a precedência.

## Migration Plan

1. Atualizar os documentos na feature branch.
2. Revisar referências a configuração manual de App Settings.
3. Validar links, `openspec validate --all --strict` e diff somente documental.
4. Rollback: reverter os commits documentais; não há migração ou configuração executável.

## Open Questions

Nenhuma que altere o plano. O mecanismo real de autenticação gerado pelo portal e os nomes finais dos secrets serão registrados na execução da Fase 6.
