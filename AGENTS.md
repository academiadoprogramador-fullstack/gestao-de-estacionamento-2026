# Instruções para agentes

## Geral

- Sempre utilizar o sistema de questões do ambiente (harness) ao invés de fazer perguntas na resposta.
- Escrever documentação (legível pela linguagem utilizada, ex: <summary> no C#) e comentários técnicos durante a implementação quando aplicável.
- A nomenclatura do código deve ser feita em português brasileiro onde razoável, seguindo padrões recomendados pela comunidade.

## Fluxo de trabalho

Para novas funcionalidades e alterações de comportamento, executar o fluxo completo em uma **feature branch** criada a partir da `main`, seguindo a ordem **(PRD → TDD) → SDD → Pull Request**, sem pular etapas nem trabalhar diretamente na `main`:

1. **PRD (Product Requirements Document):** definir e validar problema, escopo, requisitos e critérios de aceite em `docs/prd.md` antes do desenho técnico.
2. **TDD (Technical Design Document):** registrar em `docs/tdd.md` as decisões de arquitetura, contratos, dados, segurança, testes e o roadmap de implementação, alinhados ao PRD, antes de especificar a mudança.
3. **SDD (Spec-Driven Development):** conduzir a mudança em dois portões de aprovação explícitos no sistema de questões do harness, conforme o ciclo abaixo. Detalhar a mudança em artefatos completos (proposta, especificações, design, tarefas e protótipos quando houver interface) rastreáveis ao PRD e ao TDD; implementar e testar somente após a primeira aprovação; sincronizar specs e arquivar a mudança somente após a segunda aprovação.
4. **Pull Request:** somente após a segunda aprovação e o archive, abrir PR da feature branch para a `main` com o template de `.github/pull_request_template.md`, relacionando requisitos, decisões e especificações, descrevendo testes executados e pendências. Integrar na `main` por meio do PR, após revisão, aprovações e verificações exigidas; não fazer merge direto nem contornar proteções da branch. O merge é manual e de responsabilidade do usuário.

Em mudanças com documentos existentes, reutilizar e atualizar os artefatos pertinentes em vez de recriá-los. Se uma etapa não se aplicar (por exemplo, correção puramente editorial), registrar a justificativa no PR; não tratar pendências de validação ou aprovação como concluídas.

### Ciclo SDD com aprovação no harness

O ciclo SDD é obrigatório para novas funcionalidades e alterações de comportamento e usa o sistema de questões do harness como portão de aprovação, aguardando resposta explícita **sem timeout** e sem presumir aprovação por silêncio:

1. **Prompt inicial:** o usuário descreve a mudança desejada.
2. **Artefatos e primeiro portão:** o agente cria a change OpenSpec completa — proposta, specs delta, design, tarefas e protótipos navegáveis quando houver impacto de interface —, atualiza PRD/TDD aplicáveis e valida os artefatos. Quando houver protótipos, abre-os no navegador do harness para avaliação. Em seguida, abre uma questão no harness aguardando aprovação explícita. O agente não implementa código antes dessa aprovação; se forem pedidos ajustes, corrige os artefatos e repete este portão.
3. **Implementação e segundo portão:** após a aprovação, o agente implementa as tarefas aprovadas, mantém PRD/TDD/specs coerentes, executa as verificações aplicáveis e registra evidências. Deixa o ambiente local da aplicação em execução para testes manuais (API/SPA, quando aplicável) e abre nova questão no harness aguardando aprovação explícita. O agente não sincroniza specs, não arquiva a change e não abre PR antes dessa aprovação; se forem pedidos ajustes, corrige a implementação e repete este portão.
4. **Encerramento e PR:** após a segunda aprovação, o agente sincroniza as specs, arquiva a change, atualiza a rastreabilidade e as evidências e abre a PR da feature branch para a `main` como **Ready for review** conforme as regras de Pull Requests. O merge é manual e de responsabilidade do usuário; o agente não faz merge.
5. **Encerramento do ambiente local:** após a aprovação final e a abertura da PR, o agente encerra os servidores locais da aplicação (API/SPA e processos de desenvolvimento), confirma que as portas correspondentes não estão mais em escuta e registra o encerramento. A infraestrutura de apoio, como o SQL Server, permanece em execução salvo pedido explícito. Se o usuário pedir para manter o ambiente aberto para revisão, o agente aguarda a instrução de encerramento.

Se o ambiente não permitir abrir o navegador ou manter a aplicação local em execução, registrar a limitação na questão e no PR, sem substituir a aprovação explícita.

## Pull Requests

- Abrir PRs da feature branch para a `main`, respeitando o fluxo de trabalho acima e mantendo cada PR focado em uma mudança coesa e revisável.
- Escrever título e descrição em português brasileiro. Utilizar título descritivo no padrão Conventional Commits: `<tipo>(<escopo>): <resumo>`, com escopo opcional; por exemplo, `feat(caixa): registrar pagamento integral`.
- Preencher o template de `.github/pull_request_template.md`, preservando as seções **Resumo**, **Rastreabilidade**, **Validação** e **Riscos e pendências**.
- Explicar o que mudou e por quê; relacionar requisitos do PRD, decisões/fase do TDD e especificações/tarefas SDD aplicáveis. Vincular issues relacionadas quando existirem e justificar explicitamente etapas não aplicáveis.
- Informar comandos, cenários e resultados das verificações realizadas. Não marcar checkboxes de validação sem evidência; explicar testes não executados e limitações.
- Descrever impactos, segurança, migrações, rollback e bloqueios quando pertinentes. Incluir capturas ou referências aos protótipos em alterações visuais, sem expor dados pessoais ou segredos.
- Manter a descrição e as evidências atualizadas após mudanças solicitadas na revisão. Integrar somente após as revisões, aprovações e verificações exigidas, sem contornar proteções.
- Antes de abrir ou marcar uma PR como **Ready for review**, validar seu formato, título, descrição conforme o template, rastreabilidade, evidências e labels informativas/contextuais. Se houver pendências nessa validação, corrigi-las antes de disponibilizar a PR.
- Nunca abrir ou deixar uma PR como **Draft**. Criar a PR diretamente como **Ready for review**, somente após a validação acima; se uma PR existente estiver em Draft, concluir a validação e convertê-la para Ready for review. Esse estado não significa aprovação nem dispensa revisões ou verificações exigidas.

### Labels informativas e contextuais

- Recomenda-se aplicar labels que ajudem a identificar **tipo**, **área afetada** e, quando relevante, **contexto ou risco** da mudança.
- Consultar primeiro as labels disponíveis no repositório e reutilizar sua nomenclatura. Exemplos conceituais: tipo (`documentação`, `funcionalidade`, `correção`), área (`frontend`, `backend`, `infraestrutura`) e contexto (`acessibilidade`, `segurança`, `migração`). Esses exemplos não pressupõem labels já cadastradas.
- Selecionar apenas labels sustentadas pelo conteúdo do PR; evitar excesso, redundância ou classificações genéricas que não ajudem na revisão. Usar labels de prioridade, risco ou status somente quando houver critério definido no projeto.
- Não criar, renomear ou excluir labels globais apenas para adequá-las a um PR sem autorização. Se faltar uma classificação útil, sugeri-la na descrição ou ao responsável pelo repositório.
- Reavaliar as labels se o escopo do PR mudar. Labels complementam a descrição e a rastreabilidade; não substituem evidências, revisão ou conclusão de tarefas.

## Commits

- Dividir as mudanças em commits pequenos, atômicos e focados, agrupando arquivos por unidade lógica ou tarefa. Evitar misturar documentação, refatorações e funcionalidades sem relação.
- Cada commit deve ser verificável e ter uma mensagem descritiva. Não fazer commit de trabalho incompleto que não passe nas verificações necessárias.
- Os commits devem ser escritos em português brasileiro, seguindo o padrão [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/).
