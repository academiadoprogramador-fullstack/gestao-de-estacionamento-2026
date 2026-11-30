# Design

## Context

A consulta de vagas hoje é uma tabela paginada de código e situação, servida por `GET /api/v1/spaces` com `VagaResumo(Id, Codigo, Situacao, TokenConcorrencia)`. O check-in usa um `select` alimentado por `status=livre`. A SPA usa Angular 22 standalone, Signals, Zoneless, formulários por signals e Tailwind 4, com os tokens e componentes descritos em `docs/experiencia-visual.md`. Ver `proposal.md` para a motivação; o PRD §5.8 e o TDD DT-29/§4.6 registram o recorte.

## Goals / Non-Goals

**Goals:**

- Entregar leitura espacial da ocupação sem transformar a tela em um editor de mapa.
- Reutilizar o polling, a paginação e a autoridade do servidor já existentes.
- Manter a mudança aditiva: nenhum novo endpoint, migration, permissão ou regra de ocupação.
- Garantir que a grade e o painel sejam operáveis por teclado, toque e leitor de tela.

**Non-Goals:**

- Persistir setor, linha ou coluna; editar, excluir ou reordenar vagas; arrastar e soltar.
- Reservar vaga pela interface, abrir nova rota de detalhe ou expor documento/vistoria/valores na consulta.
- Criar relatórios, mapa em canvas, planta baixa ou configuração por perfil no servidor.

## Decisions

### 1. Projeção operacional aditiva em `GET /api/v1/spaces`

`VagaResumo` passa a aceitar campos opcionais somente quando existe ocupação aberta: `atendimentoId`, `atendimentoIdentificador`, `placa`, `modelo` e `entradaUtc`. A consulta faz uma única projeção com `LEFT JOIN` da ocupação aberta e do atendimento, sem N+1 e sem alterar `WHERE`, `ORDER BY`, `Count` ou o limite de 100. Os campos existentes permanecem, então clientes antigos continuam funcionando. Documento, vistoria, tarifa, valores e lançamentos não entram no DTO.

Alternativas descartadas: novo endpoint de mapa (duplica paginação, filtros e polling), incluir o atendimento completo (expõe dados desnecessários) e consultar atendimento por vaga no cliente (N+1 e respostas tardias).

### 2. Grade como visualização padrão e lista como alternativa

A tela `/spaces` passa a renderizar a grade por padrão e mantém a tabela para conferência. Ambas usam os mesmos itens, filtros e página. A grade usa `display: grid` com `repeat(auto-fill, minmax(190px, 1fr))` por padrão; a escolha de 2 a 6 colunas aplica `repeat(n, minmax(0, 1fr))` em telas largas e reduz por media query em telas estreitas, evitando rolagem horizontal. A lista reutiliza a tabela acessível existente.

Alternativas descartadas: substituir a tabela sem alternativa (piora leitura sequencial e conferência), layout absoluto por coordenadas (não é um mapa persistido) e canvas (perde semântica e seleção nativa).

### 3. Preferência local versionada, sem dados de negócio

A preferência fica em `localStorage` na chave `estacionamento.vagas.layout`, com JSON versionado:

```json
{
  "versao": 1,
  "visualizacao": "grade",
  "agruparPorSetor": true,
  "densidade": "confortavel",
  "colunas": "auto"
}
```

`colunas` aceita `auto` ou `2`–`6`; `visualizacao` aceita `grade` ou `lista`; `densidade` aceita `confortavel` ou `compacta`. Um parser valida cada campo e usa o padrão por campo, nunca descarta a preferência inteira por um valor inválido. A gravação ocorre somente quando o funcionário altera um controle. Filtros, página, seleção, JWT, refresh e dados de atendimento nunca são gravados.

Alternativas descartadas: preferência no servidor (novo contrato e migration sem valor operacional), cookie (envia a preferência em toda requisição) e armazenar o estado completo da tela (confunde preferência visual com dados de negócio).

### 4. Agrupamento derivado do código

Com agrupamento ativo, o prefixo é a sequência inicial de letras ASCII do código normalizado (`A-01` → `A`, `12-B` → `Outras`). Grupos são ordenados alfabeticamente e os itens por `Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' })`, garantindo `A-1`, `A-2`, `A-10`. O agrupamento é somente de apresentação; não muda a ordem da API nem a paginação. Se o filtro esvaziar um grupo, ele não é renderizado.

Alternativas descartadas: exigir um campo `setor` no cadastro (migration e edição de vaga fora do recorte) e ordenar apenas como string (coloca `A-10` antes de `A-2`).

### 5. Painel de detalhe como side sheet modal

O cartão é um `<button>` com `aria-haspopup="dialog"` e nome acessível com código e situação. O painel é um `role="dialog"` com `aria-modal="true"`, fundo sem interação, foco inicial no botão de fechar, ciclo de foco por Tab/Shift+Tab, fechamento por Escape, botão ou clique fora e retorno do foco ao cartão de origem. A seleção é mantida por `id` no componente, não na URL.

Após cada polling, o painel é reconciliado com o item atual: se a vaga continua nos resultados, os dados são atualizados sem fechar; se saiu do filtro, o painel mostra um aviso e mantém apenas o fechamento, sem trocar a seleção. Se o item ficou livre, os dados de ocupação e a ação de atendimento somem.

Alternativas descartadas: navegar para uma rota de detalhe (perde o contexto da grade), modal central (pouco espaço para dados operacionais) e painel não modal sem gestão de foco (difícil para teclado e leitor de tela).

### 6. Check-in com radios nativos dentro da grade

O seletor do check-in vira um `fieldset` com `legend`, uma grade de `label`s e um `input type="radio"` visualmente oculto por opção. Radios nativos dão navegação por setas, estado marcado e associação ao formulário sem JavaScript extra. A grade só recebe vagas de `status=livre`; a página passa a pedir até 100 itens. A seleção fica no modelo do formulário, não no servidor, e o conflito continua sendo tratado pela resposta existente do check-in. Em erro de validação sem vaga, o resumo recebe foco e o `fieldset` recebe `aria-invalid` e `aria-describedby` para a mensagem.

Alternativas descartadas: manter o `select` (não é grade), usar botões sem radio (perde semântica de escolha única e setas) e reservar ao clicar (contraria RF-02).

### 7. Abertura da busca de atendimentos por parâmetros de consulta

O painel oferece “Abrir atendimento” somente para vaga ocupada. A ação navega para `/attendances?tipo=identificador&termo=<identificador>`. A tela de atendimentos lê os parâmetros na inicialização, seleciona o tipo, preenche o termo e executa a busca exata existente; não abre documento, vistoria ou fotos. Parâmetros ausentes ou inválidos mantêm o estado normal. A busca usa o descarte de respostas tardias já existente.

Alternativas descartadas: abrir o detalhe automaticamente (leitura sensível sem ação), copiar o identificador (mais passos) e criar uma rota de atendimento por vaga (duplica a busca e a autorização).

### 8. Acessibilidade e anúncio de atualização

O resumo de livres/ocupadas fica em `aria-live="polite"`, mas os cartões não são anunciados a cada polling. Cada cartão tem nome acessível completo, alvo mínimo de 44 px e situação em texto e ícone, nunca apenas cor. A grade reduz para uma coluna em 320 px, o painel ocupa a largura disponível e as animações respeitam `prefers-reduced-motion`. A leitura por teclado usa Tab entre cartões e Enter/Espaço para abrir.

Alternativas descartadas: `aria-live` em cada cartão (ruído a cada 30 s) e grid com `tabindex` manual (quebra a ordem natural do documento).

## Prototype

Os protótipos ficam em `prototypes/` e são a referência visual e de interação:

| Arquivo                          | Cobertura                                                                                                  |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `prototypes/index.html`          | Índice de revisão dos dois fluxos.                                                                         |
| `prototypes/consulta-vagas.html` | Grade/lista, resumo, agrupamento, densidade, colunas, cartões, painel, estados de carga/vazio/erro e tema. |
| `prototypes/check-in-vagas.html` | Grade de radios, vaga escolhida, erro de vaga, conflito e estado sem vagas.                                |

Os protótipos usam CSS inline com os tokens de `src/styles.css` porque um documento `file://` não executa o build do Tailwind. A implementação usa Tailwind e os componentes compartilhados já existentes, mantendo os mesmos tokens e a mesma hierarquia. Divergências intencionais: a barra de revisão do protótipo não é implementada; os estados de carga/vazio/erro são acionados por dados e falhas reais, não por botões; a preferência é persistida em `localStorage`, enquanto o protótipo a mantém em memória; o input de arquivo exibe o texto nativo do navegador.

Não há `[unspecified]` que altere comportamento. O protótipo foi revisado por leitura de teclado e nos temas claro e escuro.

## Risks / Trade-offs

- **Payload maior por incluir ocupação** → são poucos campos e a página continua limitada a 100; medir p95 no perfil acadêmico e indexar a ocupação aberta por vaga se necessário.
- **Contrato aditivo quebrar clientes** → manter os campos existentes e testar a resposta de vaga livre e ocupada.
- **Preferência local antiga ou inválida** → parser por campo com fallback e versão; não usar `JSON.parse` direto.
- **Código de vaga livre-forme** → prefixo derivado apenas de letras iniciais; códigos sem prefixo vão para “Outras”, sem alterar o cadastro.
- **Painel aberto durante polling** → reconciliar por `id` e não fechar automaticamente; testar vaga que sai do filtro.
- **Grade extensa em 320 px** → uma coluna, painel em largura total e teste de ausência de rolagem horizontal.
- **Testes antigos dependem da tabela** → manter a lista como alternativa e atualizar seletores para roles/nomes estáveis.
- **Exposição indevida na consulta** → teste de contrato garantindo ausência de documento, vistoria, tarifa, valores e justificativas para os três perfis.

## Migration Plan

1. Publicar primeiro a API com os campos adicionais e testes de contrato; clientes antigos ignoram os campos novos.
2. Publicar a SPA com a grade e a lista alternativa, mantendo a tabela acessível.
3. Ativar a grade como padrão; a preferência salva de versões anteriores não existe e cai no padrão.
4. Atualizar o check-in e a abertura da busca por identificador.
5. Rollback: reverter a SPA; a API aditiva pode permanecer sem uso. Não há migration de banco, alteração de dados ou necessidade de limpar `localStorage` (a chave é ignorada por versões anteriores).

## Open Questions

Nenhuma pendência que altere specs, abordagem ou tarefas. A medição de p95 e a revisão manual com tecnologia assistiva serão registradas após a implementação, sem declarar conformidade antecipada.
