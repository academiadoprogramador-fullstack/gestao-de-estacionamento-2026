# Design

## Context

O cadastro atual (`POST /api/v1/spaces`) cria uma vaga por requisição, com código único normalizado, versão de concorrência e auditoria individual; a consulta é paginada e compartilhada pelos três perfis. A tela `/spaces` já reúne cadastro, filtros, polling e a grade interativa, e a seção de cadastro é exclusiva do Administrador. Ver `proposal.md` para a motivação e `specs/vagas/spec.md` para o contrato de comportamento.

Restrições relevantes: não há migration nem campo de setor; o agrupamento visual é derivado do prefixo do código. A API usa Problem Details com `code`, `correlationId` e `errors`, e a unicidade de `CodigoNormalizado` é garantida por índice único. A SPA usa Angular 22 standalone, Signals, Zonify/Zoneless, formulários por signals e Tailwind 4, com os tokens de `docs/experiencia-visual.md`.

## Goals / Non-Goals

**Goals:**

- Reduzir o cadastro repetitivo com uma faixa previsível, prévia imediata e confirmação única.
- Manter a autoridade do servidor sobre normalização, limites, unicidade e criação atômica.
- Dar recuperação clara para códigos existentes, sem criar vagas parciais nem duplicadas.
- Reutilizar o cadastro, a auditoria, o polling e os componentes visuais existentes.

**Non-Goals:**

- Persistir setor, linha/coluna, planta ou mapa do pátio.
- Importar planilhas/CSV, editar/excluir vagas ou reaproveitar códigos removidos.
- Criar endpoint de prévia no servidor, reservar vagas, alterar ocupação ou permissões.
- Adicionar idempotência persistida para um comando que apenas cria códigos inéditos.

## Decisions

### 1. Faixa como convenção de código, sem alterar o modelo de dados

A geração produz códigos no mesmo formato do cadastro individual e grava linhas comuns em `Vagas`; não há coluna de setor, tabela de lote ou migration. O prefixo é apenas a parte alfabética/numérica inicial do código e continua alimentando o agrupamento visual existente. Um lote é identificado na auditoria pelo detalhe do evento, não por uma entidade própria.

Alternativas descartadas: adicionar `Setor`/`Linha`/`Coluna` (migration, edição e mapa fora do recorte), criar tabela de lote (complexidade sem consulta ou histórico próprio) e gerar códigos apenas no cliente (servidor deixaria de ser autoridade).

### 2. Gerador puro no domínio, reutilizado pelo serviço

Um gerador puro (`FaixaVagas`/`GeradorFaixasVagas`) normaliza e valida os parâmetros e devolve a lista ordenada de códigos. Regras:

- prefixo opcional, até 12 caracteres `A-Z0-9`, normalizado com trim e maiúsculas; separador permitido apenas entre nenhum, hífen, sublinhado, ponto, barra e espaço;
- número inicial e final entre 1 e 9999, com inicial ≤ final; passo entre 1 e 9; preenchimento entre 1 e 6 dígitos;
- no máximo 100 códigos por lote; prefixo vazio ignora o separador; o código composto cabe nos 32 caracteres existentes.

O serviço usa o gerador e nunca confia na lista enviada pelo cliente. Erros de faixa, prefixo, separador e dígitos usam códigos de validação distintos para permitir mensagens específicas e testes.

Alternativas descartadas: montar códigos no controller (difícil de testar e duplicado), aceitar a lista pronta do cliente (tamperável, permite códigos fora da faixa) e converter a geração em um parser de linguagem livre (escopo e erros maiores).

### 3. `POST /api/v1/spaces/batch` com resposta de resumo

O comando exclusivo do Administrador recebe `prefixo`, `separador`, `numeroInicial`, `numeroFinal`, `digitos`, `passo` e `ignorarExistentes`. A resposta contém `criadas` (projeção `VagaResumo`), `ignoradas` (códigos) e `totalSolicitado`. Usa `201 Created` quando ao menos uma vaga é criada e `200 OK` quando todas são ignoradas; não há um recurso único para `Location`.

Conflitos sem a opção de ignorar retornam `409` com `code=space_code_conflict` e `errors.codigos` contendo os códigos existentes. Validações retornam `400` com código específico; perfil sem permissão retorna `403`; a unicidade e a transação continuam autoritativas.

Alternativas descartadas: repetir `POST /spaces` por código (mantém a repetição e permite lote parcial), criar `PUT /spaces/{codigo}` (semântica de substituição e edição fora do escopo) e usar `Idempotency-Key` (o comando só cria códigos inéditos e o índice único já impede duplicidade; a UI bloqueia reenvio enquanto pendente).

### 4. Prévia local, conflito confirmado pelo servidor

A prévia é calculada no componente com um módulo TypeScript que espelha as mesmas regras do gerador .NET. Ela é imediata, funciona antes de qualquer requisição e exibe quantidade, intervalo e códigos. Como o cliente não conhece todas as vagas além da página carregada, a prévia não afirma quais códigos já existem; essa confirmação acontece no comando, que devolve os conflitos e permite marcar “Ignorar códigos já cadastrados”.

Para evitar divergência entre as duas implementações, os mesmos casos de exemplo são exercitados em .NET e Vitest a partir de uma fixture compartilhada (faixas válidas, sem prefixo, passo, limites e entradas inválidas). O servidor continua sendo a autoridade: se a prévia e o servidor divergirem, vale a resposta da API.

Alternativas descartadas: endpoint de prévia (mais uma chamada por edição, estados de carregamento/erro não previstos nos specs e superfície adicional) e prévia apenas no servidor no momento da criação (o Administrador não veria os códigos antes de confirmar).

### 5. Criação atômica com conferência e índice único

O serviço normaliza todos os códigos, consulta os existentes com uma única query por `CodigoNormalizado` e decide:

- sem `ignorarExistentes` e com conflitos: não grava nada, devolve `409` com a lista;
- com `ignorarExistentes`: remove os existentes e segue com os demais;
- sem conflitos: segue com todos.

A inserção das vagas e a auditoria de cada uma ocorrem em uma transação; qualquer falha desfaz o lote. Se outra operação inserir um código entre a conferência e o `SaveChanges`, o índice único gera violação, a transação é desfeita e a resposta é `409` sem lote parcial. A auditoria de cada vaga criada usa `vaga_cadastrada` com detalhe `lote`, ator, alvo e horário do servidor; não há evento de lote separado porque não existe entidade de lote.

Alternativas descartadas: `MERGE`/upsert (poderia atualizar ou ignorar silenciosamente), criação sequencial fora de transação (lote parcial) e auditoria única por lote (perde a rastreabilidade por vaga).

### 6. Cadastro em dois modos no componente existente

A seção “Cadastrar vagas” ganha um controle segmentado `Uma vaga | Em lote`, com **Em lote** como modo inicial do Administrador, conforme o protótipo. O modo individual mantém o formulário e o comportamento atuais. O modo em lote usa Signal Forms com campos tipados, validação local e uma `computed` de prévia.

O envio usa o mesmo padrão do cadastro atual: `HttpClient`, `firstValueFrom`, estado `gerando` que desabilita a ação, mensagem de erro/sucesso e recarga via `PollingVagasService.notificarComando()`, preservando filtros, página, visualização e preferência local. Em `409`, a tela extrai `errors.codigos`, marca os chips com `!` + texto “já existe”, exibe um alerta focado e mantém a prévia; em `200` com zero criadas, mostra informação de que todas já existiam. Em sucesso, limpa a prévia e mantém os campos para ajuste, sem persistir a faixa.

Alternativas descartadas: modal separado (duplica o contexto de cadastro e esconde a lista), persistir a faixa no `localStorage` (não é preferência visual) e recarregar a página inteira após o lote (perde filtros e preferência).

### 7. Acessibilidade e resposta a erros

Todos os campos têm rótulo, `aria-invalid` e `aria-describedby` quando inválidos; a contagem da prévia usa `aria-live="polite"` e a lista de códigos tem nome acessível. Conflitos são indicados por texto e ícone, não só por cor; alertas recebem `role="alert"` e foco programático. O layout usa `flex-wrap`/grid e funciona a partir de 320 px, sem rolagem horizontal; alvos têm pelo menos 44 px e `prefers-reduced-motion` remove animações não essenciais. O botão de envio permanece desabilitado durante a requisição.

Alternativas descartadas: depender de `title` para conflitos, mostrar apenas cor nos chips e usar um modal sem gestão de foco.

## Prototype

- `prototypes/geracao-lote-vagas.html`: fluxo completo de `/spaces` com modos individual/em lote, prévia, validação, conflito, ignorar existentes, sucesso, “tudo existe”, erro de rede, perfil Caixa e tema escuro.
- `prototypes/index.html`: índice de revisão.
- Estilo: CSS inline com os tokens do projeto (claro/escuro), sem biblioteca externa; a aplicação usa Tailwind 4 e as classes/tokens de `styles.css`, portanto a divergência esperada é a camada de utilitários, não a hierarquia, os estados ou o comportamento.
- Placeholders `[unspecified]`: nenhum. As decisões de cópia, ordem e estados foram resolvidas neste documento e nos specs; não há questão aberta no protótipo.

## Risks / Trade-offs

- **Divergência entre gerador TS e .NET** → mesmas regras documentadas e fixture compartilhada exercitada nas duas suítes; o servidor é autoritativo e a resposta da API prevalece.
- **Prévia não marca códigos existentes antes do envio** → o texto da prévia informa que a confirmação é do servidor e o `409` lista os conflitos com recuperação por “Ignorar”.
- **Lista de conflitos longa (até 100)** → resumo com quantidade e lista rolável; o limite do lote mantém a resposta pequena.
- **Corrida entre conferência e gravação** → transação + índice único; violação vira `409` e a UI recarrega a lista, sem duplicar.
- **Falha de rede após possível commit** → a UI não afirma criação; orienta recarregar/tentar novamente, e a unicidade impede duplicidade.
- **Volume de auditoria em lotes de 100** → um evento por vaga é o mesmo padrão do cadastro individual e cabe no perfil acadêmico; não há evento agregado.
- **Rollback após uso** → as vagas criadas são dados reais e permanecem; reverter a SPA/API não as apaga. Exclusão de vaga está fora do escopo.

## Migration Plan

1. Publicar a API aditiva primeiro (`POST /spaces/batch`) e depois a SPA; clientes antigos continuam usando `POST /spaces`.
2. Não há migration, seed, backfill ou alteração de configuração.
3. Rollback: reverter a SPA remove o fluxo de lote; o endpoint pode permanecer sem uso. Vagas já criadas permanecem e não são removidas automaticamente.

## Open Questions

Nenhuma pendente que altere specs, abordagem ou tarefas.
