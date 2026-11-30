# Visualização interativa das vagas

## Why

A consulta de vagas mostra apenas uma tabela de código e situação. Em operação, a equipe precisa varrer a ocupação, reconhecer rapidamente onde estão as vagas livres e, quando uma vaga está ocupada, identificar o atendimento e o veículo sem abrir outra tela. A tabela também não aproveita toque, não destaca visualmente a ocupação e não oferece um seletor de vaga à altura do check-in. Antes dos relatórios e da publicação da Fase 6, a visualização deve acompanhar a forma como a equipe enxerga o pátio.

## What Changes

- Substituir a tabela de vagas por uma **grade de retângulos compactos** como visualização padrão, mantendo a lista como alternativa para conferência e leitura sequencial.
- Exibir cada vaga como um **pequeno retângulo color-coded com apenas o código**, distinguindo livre e ocupada por cor, padrão visual e legenda; placa, modelo, identificador e entrada ficam sob demanda.
- Mostrar um **detalhe flutuante ao passar o mouse ou focar** o retângulo, com os dados operacionais do atendimento quando ocupada, e abrir um **painel de detalhe** ao clicar ou tocar, com atalho para o atendimento correspondente.
- Permitir **layout configurável por preferência local**: grade ou lista, agrupamento por prefixo do código e tamanho dos retângulos pequeno/médio/grande; a preferência é gravada somente no navegador e nunca inclui sessão ou dados de negócio.
- Acrescentar à consulta de vagas uma **projeção operacional da ocupação** (identificador, placa, modelo e entrada), sem documento, vistoria, valores ou qualquer dado financeiro.
- Trocar o seletor de vaga livre do **check-in** por uma grade de retângulos compactos acessível, com detalhe por hover/foco, mantendo a regra de que a seleção não reserva e que o servidor decide a atribuição na transação.
- Abrir a busca de atendimentos já preenchida quando o painel da vaga oferecer **“Abrir atendimento”**.
- Preservar filtros, paginação, polling de 30 s, descarte de respostas tardias e estados de carregamento, vazio e erro; a grade usa página de até 100 vagas e continua paginada quando necessário.
- Garantir uso por teclado e toque, foco visível, retângulos de pelo menos 44 px, detalhe por foco, resumo e legenda textuais e ausência de informação transmitida apenas por cor, inclusive em 320 px.

Fora do escopo: mapa com setor/linha/coluna persistido, arrastar e soltar, edição ou exclusão de vaga, reserva pela tela, relatórios, novas permissões, exposição de documento/vistoria/valores e dados reais.

## Capabilities

### New Capabilities

- `visualizacao-vagas`: retângulos compactos, detalhe sob demanda, painel, agrupamento, tamanho, alternância com lista e preferência local na consulta e no check-in.

### Modified Capabilities

- `vagas`: a consulta passa a devolver, para vaga ocupada, a projeção operacional do atendimento atual, sem dados sensíveis.
- `atendimentos`: a escolha da vaga livre no check-in passa a ser feita em grade acessível, sem reserva e com a mesma autoridade transacional do servidor.
- `consulta-atendimentos`: a busca pode ser aberta a partir de uma vaga ocupada, já filtrada pelo identificador do atendimento.

## Impact

- **Frontend:** `features/vagas`, `features/check-in`, `features/atendimentos`, componentes compartilhados de vaga/grade/painel, preferências de layout e estilos responsivos.
- **API:** projeção adicional em `GET /api/v1/spaces`; sem novo endpoint, migration, alteração de permissão ou de regra de ocupação.
- **Testes:** Vitest de preferências, agrupamento, painel, polling e seleção; Playwright de teclado/toque, painel, persistência da preferência, check-in e conflito; integração do contrato de vagas por perfil.
- **Documentação:** PRD §5.8, TDD DT-29/§4.6, guia de experiência visual e evidências da implementação.
- **Rastreabilidade:** requisitos RF-02/03/10, RNF-01/04 e PRD §5.8; TDD DT-02/08/10/22/28–29.
