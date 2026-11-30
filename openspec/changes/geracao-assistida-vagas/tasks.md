# Tasks

## 1. Domínio e contrato da geração

- [ ] 1.1 Implementar o gerador puro de faixa no domínio com normalização do prefixo, separador, números 1–9999, passo 1–9, preenchimento 1–6, limite de 100 códigos e erro para cada entrada inválida; verificar por testes unitários os casos com prefixo, sem prefixo, passo, bordas e entradas inválidas.
- [ ] 1.2 Acrescentar os contratos de requisição/resposta do lote (`criadas`, `ignoradas`, `totalSolicitado`) e a operação `GerarLoteAsync` em `IServicoVagas`; verificar com `dotnet build app/backend/Estacionamento.slnx`.
- [ ] 1.3 Expor `POST /api/v1/spaces/batch` no `VagasController` com autorização de Administrador, `201` quando houver criação, `200` quando todas forem ignoradas e Problem Details para validação/conflito; verificar o contrato OpenAPI gerado e os testes de integração de status e corpo.
- [ ] 1.4 Documentar o novo comando em `docs/tdd.md` §5.1 e no contrato OpenAPI, incluindo os códigos de erro e a ausência de dados sensíveis; verificar que o schema publicado descreve os campos e que o build continua verde.

## 2. Criação atômica e conflitos

- [ ] 2.1 Implementar no serviço a conferência de códigos existentes por `CodigoNormalizado` e a criação transacional de todas as vagas, com auditoria `vaga_cadastrada` por vaga e detalhe de origem em lote; verificar por teste de integração a quantidade criada, os campos normalizados e os eventos de auditoria.
- [ ] 2.2 Implementar o comportamento de conflito: sem ignorar, `409 space_code_conflict` com `errors.codigos` e nenhuma vaga criada; com `ignorarExistentes`, criar somente as ausentes e devolver `ignoradas`; verificar por testes de integração que a lista e o total de vagas não têm duplicidade nem lote parcial.
- [ ] 2.3 Cobrir o caso de todos os códigos existentes (`200` com zero criadas), o limite de 100, a faixa/prefixo/separador inválidos, a negação para Caixa e Manobrista e a corrida de unicidade; verificar que a resposta de conflito não expõe dados além dos códigos e que a transação é desfeita.
- [ ] 2.4 Confirmar que o cadastro individual existente permanece inalterado em validação, resposta, auditoria e autorização; verificar pelos testes de vagas já existentes e por um teste adicional de regressão.

## 3. Prévia e formulário em lote

- [ ] 3.1 Criar o módulo TypeScript de geração de faixa com as mesmas regras do domínio e uma fixture de casos compartilhada entre .NET e Vitest; verificar por Vitest prefixo, sem prefixo, separador, passo, bordas, limite de 100 e entradas inválidas.
- [ ] 3.2 Adicionar ao componente de vagas o controle segmentado `Uma vaga | Em lote` e o formulário em lote com Signal Forms, campos tipados, validação local e prévia computada; verificar por Vitest que o modo individual continua funcionando e que a prévia lista os códigos e a contagem corretos.
- [ ] 3.3 Implementar a validação visível da faixa (inicial maior que final, passo/dígitos fora do intervalo, mais de 100, prefixo inválido) mantendo a ação de gerar desabilitada e sem chamada HTTP; verificar por Vitest os estados e as associações `aria-invalid`/`aria-describedby`.
- [ ] 3.4 Comparar o formulário e a prévia com `prototypes/geracao-lote-vagas.html`, cobrindo faixa válida, sem prefixo, inválida, conflito, sucesso, tudo existe, perfil Caixa e tema escuro; registrar divergências de Tailwind/tokens e remover qualquer controle que os specs não descrevam.

## 4. Envio, conflito e atualização da consulta

- [ ] 4.1 Enviar o lote por `POST /api/v1/spaces/batch` com o corpo tipado, bloquear reenvio enquanto pendente e tratar `201`/`200` com resumo de criadas e ignoradas; verificar por Vitest o corpo enviado, o estado do botão e as mensagens.
- [ ] 4.2 Tratar `409` extraindo `errors.codigos`, marcar os chips com texto/ícone “já existe”, focar o alerta e manter a prévia; verificar por Vitest que nenhuma vaga é adicionada e que a opção de ignorar permite novo envio.
- [ ] 4.3 Após sucesso, limpar a prévia e recarregar a consulta via polling preservando filtros, página, visualização e preferência local; verificar por Vitest que o estado é mantido e que a mensagem informa as quantidades.
- [ ] 4.4 Tratar falha de rede/resposta incerta e o caso de zero criadas sem afirmar sucesso, preservando faixa e prévia para nova tentativa; verificar por Vitest os estados de erro e o caso “todas já existiam”.

## 5. E2E, acessibilidade e responsividade

- [ ] 5.1 Adicionar jornada Playwright de Administrador gerando uma faixa, conferindo a prévia e vendo as vagas na grade após a confirmação; registrar captura em `docs/fases/evidencias/geracao-vagas/`.
- [ ] 5.2 Adicionar jornada Playwright de conflito: gerar faixa com códigos existentes, conferir o alerta e os códigos marcados, marcar ignorar existentes e confirmar o resumo de criadas/ignoradas.
- [ ] 5.3 Cobrir por Playwright a ausência do cadastro para Caixa, a operação por teclado, os temas claro/escuro e o viewport de 320 px sem rolagem horizontal; registrar capturas.
- [ ] 5.4 Atualizar seletores e jornadas Vitest/Playwright afetados pela nova seção de cadastro e executar `npm test -- --run`, `npm run build` e `npx playwright test --list`; corrigir regressões.

## 6. Documentação e verificação final

- [ ] 6.1 Registrar em `docs/fases/geracao-assistida-vagas.md` o escopo, os comandos executados, os resultados, as capturas, as limitações e as pendências, sem declarar conformidade WCAG não executada; conferir a coerência com `docs/prd.md` §5.9 e `docs/tdd.md` DT-30/§4.7.
- [ ] 6.2 Revisar a paridade nos dois sentidos com `prototypes/geracao-lote-vagas.html`: todo cenário coberto está representado e nenhum controle, campo, estado ou funcionalidade extra foi introduzido; registrar as divergências de Tailwind e dados sintéticos.
- [ ] 6.3 Executar os testes unitários e de integração do backend, o Vitest, as jornadas Playwright aplicáveis e `openspec validate --all --strict`; corrigir falhas e registrar resultados e limitações.
- [ ] 6.4 Atualizar a documentação da API/README quando a geração em lote alterar a descrição de preparação de vagas; verificar que não há promessa de reserva, importação, edição ou exclusão.

## Workflow follow-up

- Sincronizar as specs quando a implementação estiver aprovada, arquivar a mudança e verificar o resultado.
- Abrir a PR da feature branch para `main` com o template, rastreabilidade, evidências e pendências; aguardar revisão e merge do responsável.
