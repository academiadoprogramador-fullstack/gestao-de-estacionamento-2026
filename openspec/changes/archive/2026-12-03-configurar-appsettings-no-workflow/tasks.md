# Tasks

## 1. Inventário

- [x] 1.1 Localizar em PRD, TDD, checklist da Fase 6 e README as instruções que ainda mandam configurar App Settings manualmente no portal; verificação: lista de ocorrências cobre todos os arquivos alterados.
- [x] 1.2 Confirmar no repositório que ainda não existe workflow consolidado nem etapa de aplicação de App Settings; verificação: busca não encontra `az webapp config appsettings set` ou equivalente fora da documentação.

## 2. Checklist da Fase 6

- [x] 2.1 Atualizar a decisão de configuração para registrar que o workflow aplica os App Settings de produção, lendo secrets/variáveis do GitHub; verificação: a tabela não orienta configuração manual no portal.
- [x] 2.2 Atualizar `F6-Q10` para exigir que o workflow aplique os App Settings e valide os secrets obrigatórios; verificação: a verificação descreve falha fechada e ausência de segredos versionados.
- [x] 2.3 Acrescentar verificação para autenticação Azure necessária ao workflow (`az webapp config appsettings set`), incluindo o caso de o portal gerar apenas publish profile; verificação: o item exige OIDC/credencial complementar e registro da limitação.
- [x] 2.4 Atualizar `F6-Q16` para cobrir rotação via GitHub secret + reexecução do workflow e confirmação de que o App Setting foi atualizado; verificação: a verificação não sugere edição manual no portal.
- [x] 2.5 Atualizar a ordem sugerida e os critérios de início para incluir a etapa “aplicar App Settings” entre migração e deploy da API; verificação: a sequência está explícita e coerente com falha fechada.

## 3. PRD

- [x] 3.1 Atualizar `docs/prd.md` §5.10 para registrar que os App Settings de produção são aplicados pelo workflow a partir de secrets/variáveis do GitHub; verificação: a seção não orienta configuração manual dos App Settings.
- [x] 3.2 Atualizar o aceite e a seção de configuração/segredos para incluir a aplicação dos App Settings pelo pipeline e a falha fechada por secret ausente; verificação: o texto continua sem declarar publicação ou custo zero concluídos.
- [x] 3.3 Atualizar a tabela do §12 com a verificação de aplicação dos App Settings pelo workflow e rotação via GitHub; verificação: a atividade permanece pendente na Fase 6.

## 4. TDD

- [x] 4.1 Atualizar DT-25 para incluir App Settings aplicados pelo workflow com secrets do GitHub; verificação: a decisão não sugere configuração manual no portal.
- [x] 4.2 Atualizar o §6.1 para incluir a etapa de aplicar App Settings após a migração e antes do deploy da API, com validação de secrets e limpeza de arquivo temporário; verificação: a ordem e a falha fechada estão descritas.
- [x] 4.3 Atualizar o §6.4 para diferenciar secrets do GitHub, variáveis não secretas e `appsettings.Production.json`; verificação: a tabela explica que o workflow sobrescreve os App Settings finais.
- [x] 4.4 Atualizar o roadmap (§8) F6-02/F6-04 para incluir aplicação de App Settings pelo pipeline; verificação: os itens continuam desmarcados e não mencionam configuração manual.
- [x] 4.5 Revisar as referências de autenticação do workflow e de segurança de logs; verificação: não há orientação para usar `set -x`, valores inline ou dumps de configuração.

## 5. README e coerência

- [x] 5.1 Adicionar ao README uma subseção de publicação com o inventário de secrets manuais do GitHub, App Settings correspondentes e finalidade, sem valores; verificação: cada secret SQL/JWT/AES/R2 aparece mapeado e nenhum valor real é exibido.
- [x] 5.2 Adicionar ao mesmo inventário as variáveis não secretas e os itens gerados automaticamente pelo Azure (workflow, OIDC/publish profile e token do SWA), deixando claro o que não deve ser criado manualmente; verificação: a distinção entre manual e automático está explícita.
- [x] 5.3 Ajustar no README a orientação de publicação para dizer que o workflow aplica os App Settings a partir de secrets do GitHub; verificação: o README não volta a exibir status de fases nem configuração manual dos App Settings no portal.
- [x] 5.4 Revisar os quatro documentos em conjunto para garantir uma única descrição da configuração de produção; verificação: leitura cruzada de PRD §5.10, TDD §6.1/§6.4/§8, `docs/fases/fase-6.md` e README.
- [x] 5.5 Verificar links relativos e nomes de arquivos citados; verificação: script de checagem retorna zero links quebrados.
- [x] 5.6 Executar `openspec validate --all --strict`; verificação: validação sem falhas e change doc-only com `skip_specs: true`.
- [x] 5.7 Confirmar que somente README/docs e artefatos OpenSpec foram alterados; verificação: `git status --short` e `git diff --stat` não mostram código, workflows, migrations ou configuração executável.

## Workflow follow-up

- Aguardar a aprovação explícita no sistema de questões do harness antes de implementar a documentação.
- Após a aprovação, implementar as tarefas, arquivar a change e abrir PR da feature branch para a `main` conforme o template, sem merge manual.
