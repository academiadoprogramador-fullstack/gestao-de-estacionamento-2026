# Fase 6 — publicação única em produção

**Status:** planejamento — não iniciada  
**Data:** 03/12/2026  
**Recorte:** PRD §5.10 e TDD §6.1  
**Natureza:** checklist de verificações e decisões já fechadas; este documento **não é evidência de publicação, provisionamento, backup ou custo zero**.

A Fase 6 publica o MVP acadêmico em um **único ambiente de produção sintético**, sem homologação, piloto ou ambiente intermediário. O objetivo é entregar a aplicação por HTTPS mantendo custo recorrente zero e aceitando pausas, cold starts e indisponibilidade sem SLA. Os relatórios RF-12 permanecem no backlog P1 e não fazem parte desta fase.

## 1. Decisões já fechadas

Estas escolhas não devem ser reabertas durante a implementação; se alguma não for viável na conta-alvo, a publicação deve parar e o plano ser revisto com Tiago, sem contratar plano pago automaticamente.

| Tema | Decisão |
| --- | --- |
| Ambiente | Um único ambiente de produção sintético, sem homologação, piloto ou staging. |
| Frontend | Angular no Azure Static Web Apps **Free**, com domínio HTTPS gratuito do provedor. |
| Backend | ASP.NET Core no Azure App Service Linux **F1**, acessado diretamente pela SPA. |
| Banco | Azure SQL Database na **oferta gratuita**, com `useFreeLimit=true` e `freeLimitExhaustionBehavior=AutoPause`. |
| Fotos | Cloudflare R2 **Standard privado**, com bucket e token de produção separados de `dev` e `testes`. |
| Provisionamento | Manual no portal Azure, com checklist e parâmetros registrados; sem Bicep, Terraform ou IaC obrigatório. |
| Deploy | GitHub Actions a partir de `push` na `main`, somente após CI verde; `workflow_dispatch` para a primeira publicação e rollback. |
| Configuração | Parâmetros não sensíveis em `appsettings.Production.json` e na configuração pública da SPA; segredos em App Settings e no ambiente `production` do GitHub. |
| Migração | Controlada antes do deploy da API, com credencial separada; sem DDL no runtime e sem seed automático em produção. |
| Backup | Somente o backup automático do Azure SQL, com retenção verificada; fotos no R2 e chaves AES/JWT não são cobertas. |
| Custo | Orçamento recorrente zero; se algum recurso exigir pagamento, interromper e rever. |
| Fora do escopo | Relatórios RF-12, homologação, piloto, slots, Always On, App Insights, Key Vault, domínio próprio, plano pago, backup manual de SQL/fotos/chaves e uso com dados reais. |

## 2. Questões em aberto

As linhas abaixo são **verificações pendentes**, não decisões de escopo. Nenhum item deve ser marcado como concluído sem data, responsável e evidência registrada na seção 5.

| ID | Verificação | Por que importa | Evidência necessária | Estado |
| --- | --- | --- | --- | --- |
| F6-Q01 | A assinatura Azure é elegível à oferta gratuita do Azure SQL na região escolhida, com 32 GB de dados, 32 GB de backup e AutoPause ao esgotar a cota? | Fora da oferta gratuita, o custo deixa de ser zero e a publicação deve parar. | Captura/registro da oferta, região, limites e elegibilidade na conta-alvo. | Pendente |
| F6-Q02 | O App Service Linux F1 está disponível na região escolhida com runtime .NET 10 e suporta as dependências nativas do SkiaSharp? | O backend não inicia ou não processa fotos se o runtime/binário nativo não estiver disponível. | Registro do plano, runtime, teste de inicialização e processamento de imagem no F1. | Pendente |
| F6-Q03 | O SWA Free está disponível com a origem HTTPS definitiva e fallback de rotas para `index.html`? | A origem exata alimenta CORS, a URL-base da API e o smoke da SPA. | Domínio do SWA registrado, configuração de fallback e build da SPA apontando para a API. | Pendente |
| F6-Q04 | O bucket R2 de produção e o token dedicado estão criados, privados e dentro da franquia, separados de `dev` e `testes`? | Fotos e credenciais não podem compartilhar ambiente; a franquia precisa permanecer gratuita. | Nome do bucket, política privada, token de escopo mínimo e consumo inicial registrados. | Pendente |
| F6-Q05 | O ambiente `production` do GitHub e a federação OIDC estão configurados com as permissões mínimas? Se o OIDC não for viável, há publish profile protegido e limitação registrada? | O deploy automático não deve depender de credencial de longa duração sem justificativa. | Registro do ambiente, identidade federada ou segredo protegido, permissões e variáveis necessárias. | Pendente |
| F6-Q06 | A identidade de migração é separada da identidade de runtime e o procedimento é idempotente, com liberação temporária apenas do IP do runner? | O runtime não pode ter DDL e a migração não pode falhar nem abrir o banco desnecessariamente. | Script/comando de migração, identidade usada, regra de firewall temporária e teste em base vazia. | Pendente |
| F6-Q07 | O provisionamento inicial do administrador é único e auditado, sem reutilizar `BootstrapDesenvolvimento`? | O bootstrap de Development não deve ser reutilizado em produção; o primeiro acesso precisa ser controlado. | Procedimento registrado, conta criada uma única vez e evidência de auditoria. | Pendente |
| F6-Q08 | A retenção do backup automático foi verificada e as limitações de fotos/chaves estão registradas? | O backup do SQL não cobre R2 nem chaves AES/JWT; a perda é risco aceito apenas para dados sintéticos. | Retenção observada, data da verificação e limitações registradas. | Pendente |
| F6-Q09 | CORS, `AllowedHosts` e `ForwardedHeaders` estão configurados para a origem exata do SWA e o proxy do App Service? | CORS incorreto bloqueia a SPA; headers ausentes quebram HTTPS, IP real e rate limit. | Configuração de produção registrada e preflight/origem validados. | Pendente |
| F6-Q10 | A configuração de produção da API e da SPA existe e não contém segredos? | Hoje não há `appsettings.Production.json` nem configuração pública de produção da SPA; a publicação depende delas. | Arquivos/configuração criados, sem valores sensíveis, e build de produção apontando para a API correta. | Pendente |
| F6-Q11 | O pipeline executa migração antes do deploy da API, publica API e SPA na ordem correta, roda smoke e impede publicações concorrentes? | A publicação única não tem slots; erro de ordem ou concorrência afeta diretamente a demonstração. | Workflow revisado, execução de `workflow_dispatch` e smoke aprovado. | Pendente |
| F6-Q12 | O custo recorrente zero foi verificado antes e depois do provisionamento, incluindo itens auxiliares? | Alertas de orçamento não são teto de cobrança e a oferta gratuita pode não cobrir todos os itens. | Revisão de planos, cotas, telemetria, retenção de logs, rede, backup e transferência. | Pendente |
| F6-Q13 | A primeira jornada sintética completa foi executada após a publicação? | Smoke não prova o fluxo de negócio de ponta a ponta. | Login, check-in, pedido, pagamento, vistoria de saída, entrega, liberação de vaga e upload/leitura de foto no R2 de produção. | Pendente |
| F6-Q14 | Logs e métricas disponíveis no App Service permanecem sem PII, tokens ou conteúdo de vistoria/foto, e não dependem de telemetria paga? | A operação precisa diagnosticar falhas sem expor dados ou criar dependência cobrada. | Amostra de logs, filtros aplicados e confirmação de ausência de App Insights/Log Analytics obrigatórios. | Pendente |
| F6-Q15 | O cold start e a pausa/retomada do SQL foram medidos e registrados? | O comportamento gratuito inclui suspensão e latência; isso deve ser conhecido, não tratado como SLA. | Registro de medição, ambiente e limitações observadas. | Pendente |

## 3. Ordem sugerida

1. **Pré-provisionamento:** F6-Q01–Q05, Q12 e Q14; confirmar elegibilidade, região, runtime, origem, R2, OIDC, custo e logs.
2. **Provisionamento e configuração:** criar SWA, App Service, Azure SQL e bucket R2; configurar App Settings, CORS, identidade gerenciada e `AllowedHosts`/`ForwardedHeaders` (F6-Q09–Q10).
3. **Banco e primeiro acesso:** preparar identidade de migração, aplicar migrations antes do deploy e provisionar o administrador uma única vez (F6-Q06–Q07).
4. **Deploy e smoke:** publicar API e SPA pelo pipeline, validar saúde, preflight, `401` sem sessão, carregamento da SPA e concorrência (F6-Q11).
5. **Jornada e operação:** executar a jornada sintética, medir cold start/pausa, verificar backup e registrar evidências e limitações (F6-Q08, Q13 e Q15).

## 4. Critérios para iniciar a implementação

- [ ] PRD §5.10, TDD §6.1 e este checklist estão alinhados e sem contradições.
- [ ] Elegibilidade, região, runtime e retenção de backup foram verificados na conta-alvo.
- [ ] Não há recurso obrigatório fora da oferta gratuita nem dependência silenciosa de plano pago.
- [ ] Existe plano registrado para configuração de produção, migração controlada, bootstrap do administrador e rollback por revert.
- [ ] O pipeline de CI atual está verde e o workflow de deploy será adicionado somente na Fase 6.
- [ ] As evidências serão registradas com data, responsável, comando/cenário e resultado, sem PII ou segredos.

## 5. Registro de evidências

Preencher somente após a execução. Uma linha sem evidência não conta como verificação concluída.

| Item | Data | Responsável | Evidência (comando, captura ou registro) | Resultado/limitação |
| --- | --- | --- | --- | --- |
| F6-Q01 a F6-Q15 | — | — | — | A registrar na implementação da fase. |

## 6. Rastreabilidade

- **PRD:** §5.10 (recorte da publicação), §9 (critérios de aceite), §11 (riscos) e §12 (verificações futuras).
- **TDD:** §6.1 (publicação gratuita), §6.3 (backup e contingência), §6.4 (configuração e segredos), §8 (roadmap) e §9 (riscos).
- **Itens do roadmap:** F6-01–F6-06.
- **Decisões:** DT-07, DT-11, DT-19, DT-23 e DT-25.
- **Documentos de apoio:** [`README.md`](../../README.md), [`docs/prd.md`](../prd.md), [`docs/tdd.md`](../tdd.md), [`docs/fases/fase-5.md`](fase-5.md) e [`docs/experiencia-visual.md`](../experiencia-visual.md).
