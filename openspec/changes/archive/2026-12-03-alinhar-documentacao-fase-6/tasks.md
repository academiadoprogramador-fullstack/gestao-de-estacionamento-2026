# Tasks

## 1. Inventário e referências

- [x] 1.1 Confirmar nos documentos e no repositório o estado das Fases 1–5 e dos refinamentos pré-Fase 6, registrando os links de evidência que serão usados no PRD, no TDD e no checklist; verificação: cada fase/refinamento citado tem um `docs/fases/*.md` existente e o status não contradiz o documento de origem.
- [x] 1.2 Confirmar a ausência de artefatos da Fase 6 (por exemplo, `appsettings.Production.json`, configuração de produção da SPA, workflow de deploy e recursos de produção) para sustentar o status “planejado / não iniciado”; verificação: busca no repositório não encontra esses artefatos ou registra explicitamente o que existir.
- [x] 1.3 Levantar as divergências atuais do README, PRD e TDD (relatórios RF-12, entrega da Fase 3, backup local, materiais de recuperação, links ausentes e status desatualizados); verificação: lista de divergências coberta pelas tarefas dos grupos 3–5.

## 2. Checklist da Fase 6

- [x] 2.1 Criar `docs/fases/fase-6.md` com status “Planejamento — não iniciada”, data 03/12/2026, aviso de que não é evidência de publicação e escopo rastreável a PRD §5.10 e TDD §6.1; verificação: arquivo existe e contém as seções de decisões fechadas, verificações, fora de escopo, critérios de início e rastreabilidade.
- [x] 2.2 Registrar as verificações `F6-Qxx` em tabela com pergunta, motivo, evidência necessária e condição de bloqueio, cobrindo elegibilidade/cotas/região, runtime .NET 10 no F1, SWA Free, R2 de produção, OIDC/GitHub `production`, migração controlada, bootstrap do administrador, backup automático, CORS/forwarded headers, configuração de produção, pipeline/smoke, custo zero, jornada sintética e logs sem PII; verificação: todos os itens aparecem com estado pendente e nenhum resultado é declarado como obtido.
- [x] 2.3 Revisar o checklist para distinguir verificação operacional de decisão de escopo e para manter F6-01–F6-06 desmarcados; verificação: o documento não altera requisitos nem afirma publicação, custo zero, backup ou recuperação como concluídos.

## 3. README

- [x] 3.1 Remover a seção “Fase 3 — retirada e caixa” e não introduzir no README bloco de estado atual, lista de fases, roadmap ou seção de publicação planejada; verificação: o README não contém seções de status de fase/publicação, apenas referências de documentação.
- [x] 3.2 Ajustar a tabela de funcionalidades e o perfil Administrador para marcar relatórios RF-12 como backlog P1 não implementado, sem prometer consulta de relatórios na interface atual; verificação: a palavra “relatórios” não aparece como funcionalidade disponível sem a marcação de backlog.
- [x] 3.3 Corrigir as menções a backup e recuperação: remover a linha de segredo de cifragem de backups locais e ajustar os textos para backup automático do Azure SQL, com fotos no R2 e chaves AES/JWT fora da cobertura e risco aceito apenas para dados sintéticos; verificação: busca no README não encontra “cópias locais”, “chave/senha dos backups” ou promessa de restauração demonstrada.
- [x] 3.4 Revisar a lista de documentação para manter referências a PRD, TDD, experiência visual, sessão/autenticação e documentos de fase sem resumir status; verificação: todos os links relativos existem e nenhum descreve o estado atual das fases.
- [x] 3.5 Confirmar que o README continua útil para produto, uso local, testes e CI após as remoções; verificação: as seções de funcionalidades, perfis, regras, dependências, configuração, comandos, testes, integração contínua e documentação permanecem coerentes e sem afirmações desatualizadas.

## 4. PRD

- [x] 4.1 Atualizar os metadados de revisão para 03/12/2026 e acrescentar um parágrafo curto de estado de implementação (Fases 1–5 e refinamentos implementados; Fase 6 planejada); verificação: o texto não declara publicação, homologação ou validação pendente como concluída.
- [x] 4.2 Acrescentar ao §5.10 uma referência ao checklist `docs/fases/fase-6.md`, preservando o recorte de produto e sem transformar verificações em decisões; verificação: a seção continua com o mesmo escopo e o link resolve.
- [x] 4.3 Atualizar a tabela do §12 para refletir as fases e refinamentos concluídos, a Fase 6 pendente e as verificações de publicação, mantendo a frase de que não restam decisões de escopo em aberto; verificação: a tabela não usa “concluído” para publicação, backup, acessibilidade ou custo zero.

## 5. TDD

- [x] 5.1 Ajustar o contexto documental do TDD para distinguir desenho consolidado de evidências registradas nos documentos de fase, removendo a afirmação de que o documento não registra código ou testes existentes; verificação: o novo texto aponta para os docs de fase e não duplica resultados.
- [x] 5.2 Ajustar os títulos das iniciativas já implementadas (refinamento visual, visualização interativa e geração assistida) de “planejamento” para “implementação”, preservando os resultados e limitações existentes; verificação: os títulos correspondem aos documentos de evidência e não introduzem novos números.
- [x] 5.3 Acrescentar o link para `docs/fases/fase-6.md` no §6.1 e na linha da Fase 6 do roadmap, mantendo F6-01–F6-06 desmarcados e a CI atual descrita como build/testes; verificação: nenhum item de deploy, publicação ou backup é marcado como concluído.
- [x] 5.4 Revisar as referências de backup do TDD para garantir consistência com “somente backup automático do Azure SQL” e com a exclusão de fotos/chaves; verificação: não há menção remanescente a cópias locais obrigatórias ou RPO/RTO demonstrado.

## 6. Consistência e validação

- [x] 6.1 Revisar os quatro documentos em conjunto para garantir que o README não carrega status de desenvolvimento e que PRD/TDD/checklist usam um único vocabulário de status e uma única fonte para as verificações; verificação: leitura cruzada de README, PRD §5.10/§12, TDD §6.1/§8/§9 e `docs/fases/fase-6.md`, sem contradições sobre relatórios, entrega, backup ou publicação.
- [x] 6.2 Verificar todos os links relativos e nomes de arquivos citados nos documentos alterados; verificação: script simples de checagem de links locais retorna todos os destinos existentes.
- [x] 6.3 Executar `openspec validate --all --strict` e confirmar que a change é válida com `skip_specs: true`; verificação: comando termina sem falhas e a mudança não cria specs delta.
- [x] 6.4 Confirmar que a implementação alterou somente README, PRD, TDD, o novo checklist e os artefatos OpenSpec da mudança; verificação: `git status --short` e `git diff --stat` não mostram código, configuração executável, migrations ou workflows.

## Workflow follow-up

- Aguardar a aprovação explícita no sistema de questões do harness antes de sincronizar specs, arquivar a change ou abrir PR.
- Após a aprovação, arquivar a change, atualizar a rastreabilidade e abrir PR da feature branch para a `main` conforme `.github/pull_request_template.md`, sem merge manual.
