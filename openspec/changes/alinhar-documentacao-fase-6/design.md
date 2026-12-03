# Design

## Context

Ver `proposal.md` para a motivação. O repositório já possui quatro camadas documentais com papéis distintos: `README.md` como porta de entrada para produto e uso local, `docs/prd.md` para produto e escopo, `docs/tdd.md` para desenho técnico e `docs/fases/*.md` para evidências de implementação. As Fases 1–5 e os refinamentos pré-Fase 6 foram implementados e arquivados, mas o README ainda contém uma seção histórica da Fase 3 e o PRD/TDD misturam descrição de desenho com status de implementação. A Fase 6 não foi iniciada: não há `appsettings.Production.json`, configuração de produção da SPA, workflow de deploy, recursos Azure/R2 de produção, migração controlada de publicação nem primeira jornada sintética.

O README não deve concentrar status de desenvolvimento: seu público inclui quem quer entender o produto, executar o ambiente local e consultar os testes. O estado das fases, o roadmap e as verificações de publicação pertencem ao PRD, ao TDD e ao checklist da Fase 6.

As questões da Fase 6 são **verificações operacionais ainda não executadas**, não decisões de escopo ou arquitetura em aberto. O PRD §12 e o TDD §9 já afirmam que não restam decisões de escopo; a documentação precisa preservar essa distinção.

## Goals / Non-Goals

**Goals:**

- Tornar o estado atual inequívoco no PRD, no TDD e no checklist da Fase 6: Fases 1–5 e refinamentos pré-Fase 6 implementados; Fase 6 planejada e não iniciada.
- Manter o README focado em produto, uso local, testes, CI e referências, sem status de fases, roadmap ou publicação.
- Corrigir divergências factuais do README, especialmente relatórios RF-12, cópias locais de backup e materiais de recuperação, removendo a seção histórica da Fase 3.
- Centralizar as verificações pendentes da Fase 6 em um checklist rastreável, sem antecipar aprovação, custo zero, publicação, smoke ou retenção de backup.
- Manter PRD e TDD como fontes de requisito e desenho, apontando para o checklist operacional em vez de duplicar seu conteúdo.
- Preservar as evidências históricas das fases, sem reescrever números, resultados ou limitações já registrados.

**Non-Goals:**

- Implementar a Fase 6, provisionar Azure/R2, criar pipeline de deploy, produzir `appsettings.Production.json`, alterar configuração executável, código, contratos, migrations ou testes.
- Alterar requisitos, prioridades, regras de negócio, decisões DT-07/11/19/23/25 ou o recorte de §5.10.
- Declarar publicação, custo zero verificado, backup testado, recuperação demonstrada, conformidade WCAG ou SLA.
- Revisar ou reexecutar as evidências das Fases 1–5.

## Decisions

### 1. Estado de desenvolvimento fora do README

O `README.md` permanece como porta de entrada para produto, uso local, testes, CI e referências; não recebe bloco de “Estado atual”, lista de fases, roadmap ou seção de publicação planejada. PRD e TDD mantêm o resumo de status e apontam para o novo `docs/fases/fase-6.md`, que concentra as verificações pendentes. A seção histórica “Fase 3 — retirada e caixa” é removida do README, pois ela descreve um estado de desenvolvimento que já avançou.

Alternativa descartada: transformar o README em painel de status. Isso misturaria apresentação do produto com cronologia interna e aumentaria o risco de uma cópia ficar desatualizada. Alternativa também descartada: repetir o checklist completo em PRD e TDD; o checklist fica centralizado no documento da fase.

### 2. Checklist operacional separado em `docs/fases/fase-6.md`

O novo documento terá:

- cabeçalho com status **Planejamento — não iniciada**, data 03/12/2026 e aviso de que não é evidência de publicação;
- decisões já fechadas, para evitar que sejam reabertas por engano;
- tabela de verificações `F6-Qxx` com pergunta, por que importa, evidência necessária e condição de bloqueio;
- escopo fora da Fase 6;
- critérios para iniciar a implementação;
- rastreabilidade a PRD §5.10, TDD §6.1, itens F6-01–F6-06 e decisões DT-07/11/19/23/25.

As verificações mínimas a registrar: elegibilidade/cotas/região do Azure SQL gratuito; disponibilidade e runtime .NET 10 no App Service Linux F1; origem e fallback do SWA Free; bucket/token R2 de produção; OIDC e ambiente `production` do GitHub; identidade e procedimento de migração controlada; bootstrap único do administrador; retenção do backup automático e limites de fotos/chaves; CORS/AllowedHosts/forwarded headers; configuração de produção da API e da SPA; ordem do pipeline e smoke; custo zero como gate; primeira jornada sintética; logs sem PII e ausência de telemetria paga.

Alternativa descartada: tratar as questões como decisões em aberto no PRD/TDD. Isso contrariaria o encerramento de escopo já registrado e misturaria verificação com decisão.

### 3. Vocabulário de status consistente

Nos documentos que carregam status (PRD, TDD e checklist), usar três estados explícitos:

- **implementado e verificado localmente** para Fases 1–5 e refinamentos, com link para a evidência;
- **planejado / não iniciado** para a Fase 6;
- **pendente** para itens de verificação, sem checkbox marcado.

Não usar “concluído” para publicação, backup, acessibilidade ou custo zero. O README não deve sugerir que a aplicação já está publicada nem exibir esses estados.

### 4. README sem cronologia de desenvolvimento

Mudanças previstas:

- remover a seção “Fase 3 — retirada e caixa”, que descreve um recorte histórico e afirma incorretamente que não há rota de entrega;
- não introduzir bloco de estado, status de fases, roadmap ou seção de publicação planejada;
- tabela de funcionalidades com RF-12 marcado como **backlog P1, não implementado** e sem prometer relatórios na descrição do perfil Administrador;
- remover a linha de segredo de backup local e ajustar as menções a cópias/backups para o backup automático do Azure SQL, com fotos no R2 e chaves AES/JWT explicitamente fora da cobertura;
- manter a lista de documentação como referência, apontando para PRD, TDD, experiência visual, sessão/autenticação e documentos de fase, sem resumir o status de cada um; o checklist da Fase 6 pode ser citado como referência de publicação, sem antecipar seu conteúdo.

Alternativa descartada: manter a seção da Fase 3 como estava. Ela afirma que não há rota de entrega, o que deixou de ser verdade na Fase 4 e induziria a leitura errada do estado atual.

Alternativa descartada: substituir a seção da Fase 3 por um resumo das fases seguintes. Isso apenas deslocaria a cronologia interna para o README, contrariando a separação entre apresentação do produto e estado de desenvolvimento.

### 5. PRD e TDD apontam, não duplicam

No PRD:

- atualizar a revisão documental para 03/12/2026 e acrescentar um parágrafo de estado de implementação;
- manter §5.10 como recorte de produto e acrescentar link para `docs/fases/fase-6.md`;
- atualizar §12 para refletir Fases 1–5 e refinamentos concluídos, Fase 6 pendente e verificações de publicação, preservando “não restam decisões de escopo em aberto”.

No TDD:

- ajustar o contexto documental, que hoje afirma não registrar código existente, para distinguir desenho consolidado de evidências registradas nos docs de fase;
- ajustar títulos de “planejamento” das iniciativas já implementadas para “implementação”, sem reescrever os resultados;
- acrescentar link ao checklist no §6.1 e na linha da Fase 6 do roadmap;
- manter todos os itens F6-01–F6-06 desmarcados.

Alternativa descartada: reescrever as seções históricas de evidência. Os documentos de fase já são a fonte primária; reescrevê-los aumentaria o risco de introduzir números ou conclusões não verificados.

### 6. Backup e recuperação sem promessa indevida

Substituir referências a “cópias locais”, “chave/senha dos backups” e “exercícios de recuperação” por: backup automático do Azure SQL com retenção a verificar; fotos no R2 e chaves AES/JWT fora da cobertura; risco aceito apenas para dados sintéticos; ausência de RPO/RTO e de restauração demonstrada. As chaves continuam necessárias enquanto houver dados cifrados dependentes, mas não são material de backup.

## Risks / Trade-offs

- **Documento novo desatualizar durante a Fase 6** → O checklist é a fonte operacional; cada item deve ser atualizado com data e evidência quando executado, e o status do documento muda para “em execução”/“publicado” somente após a verificação.
- **Status duplicado em PRD/TDD/checklist divergir** → PRD e TDD apenas referenciam o checklist, que concentra o detalhe; o README não carrega status.
- **README sem cronologia dificultar a descoberta do estado** → A seção de documentação aponta para PRD, TDD e documentos de fase; o README deixa de ser a fonte de status, não a única porta para os documentos.
- **Questões operacionais serem lidas como decisões abertas** → Título, aviso e coluna de estado deixam explícito que são verificações; PRD §12 mantém a frase de encerramento de escopo.
- **Remoção de texto sobre backup local perder alguma nuance** → Substituir por texto positivo e específico sobre a cobertura real, com link para TDD §6.3, em vez de simplesmente apagar.
- **Evidências antigas parecerem inconsistentes com o estado atual** → Não reescrever números históricos; os documentos de fase e os metadados indicam a data de cada evidência.

## Migration Plan

1. Atualizar README, PRD, TDD e criar `docs/fases/fase-6.md` na feature branch.
2. Revisar links relativos, datas, vocabulário de status e ausência de declarações prematuras.
3. Executar `openspec validate --all --strict` e uma verificação de links/arquivos citados.
4. Rollback: reverter os commits documentais; não há migração de dados, configuração ou infraestrutura.

## Open Questions

Nenhuma que altere este plano. As verificações da Fase 6 permanecem no checklist operacional e podem ser respondidas durante a implementação daquela fase sem mudar o recorte documental.
