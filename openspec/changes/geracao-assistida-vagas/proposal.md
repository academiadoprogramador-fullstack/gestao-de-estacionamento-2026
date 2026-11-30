# Geração assistida de vagas em lote

## Why

O cadastro de vagas só aceita um código por vez. Preparar uma unidade com 20 vagas, ou ampliar um setor com uma faixa numerada, exige repetir o mesmo formulário dezenas de vezes, favorecendo erros de digitação, numeração inconsistente e códigos duplicados descobertos somente no meio do trabalho. Antes da Fase 6, a preparação deve ser rápida e previsível, sem afrouxar a unicidade nem a autorização já existentes.

## What Changes

- Acrescentar ao cadastro administrativo de vagas uma **geração em lote por faixa**: prefixo/setor opcional, separador opcional, número inicial e final, preenchimento com zeros e passo.
- Exibir uma **prévia local dos códigos** antes de confirmar, com quantidade, lista completa, validação de limites e limite de **100 vagas por lote**.
- Revalidar a faixa no servidor e criar as vagas de forma **atômica**; cada vaga criada recebe código normalizado, versão e auditoria com ator, horário e origem em lote.
- Detectar códigos já existentes após normalização. Por padrão, o lote é recusado sem criar nenhuma vaga e a resposta informa os códigos conflitantes; o Administrador pode optar por **ignorar as já cadastradas** e criar somente as ausentes.
- Resumir o resultado com quantas vagas foram criadas e quais foram ignoradas, recarregando a consulta sem perder filtros, página, visualização ou preferência local.
- Preservar o cadastro individual existente, a exclusividade do Administrador, a unicidade do código e a regra de que o cadastro não reserva vaga.
- Garantir operação por teclado e toque, associação de erros, prévia anunciada, alvos de pelo menos 44 px, uso a partir de 320 px e estados que não dependem apenas de cor.

Fora do escopo: importação de planilha/CSV, edição ou exclusão de vagas, setor/linha/coluna persistido, mapa do pátio, numeração reservada, reaproveitamento automático de códigos, novas permissões, reserva pela tela ou alteração da ocupação.

## Capabilities

### New Capabilities

Nenhuma. A geração em lote amplia um comportamento já existente do cadastro de vagas.

### Modified Capabilities

- `vagas`: o cadastro administrativo passa a oferecer geração assistida por faixa, com prévia, validação de limites, criação atômica, detecção de códigos existentes e opção de ignorar os já cadastrados.

## Impact

- **API:** novo comando `POST /api/v1/spaces/batch`, exclusivo do Administrador, com resposta de criadas/ignoradas; o contrato existente de `GET`/`POST /spaces` permanece compatível.
- **Backend:** gerador puro de faixa no domínio, validação e transação no serviço de vagas, auditoria por vaga, tratamento de conflito e testes unitários/integração.
- **Frontend:** seção de cadastro em `/spaces` com modos individual e em lote, prévia, formulário por signals, estados de validação/conflito/sucesso e recarga após o comando; Vitest e Playwright.
- **Documentação:** PRD §5.9, TDD DT-30/§4.7, contrato em §5.1, protótipos em `openspec/changes/geracao-assistida-vagas/prototypes/` e evidências da implementação.
- **Dados e segurança:** sem migration, nova tabela, coluna, permissão ou dado sensível; a unicidade existente continua sendo a autoridade contra duplicidade e corrida.
