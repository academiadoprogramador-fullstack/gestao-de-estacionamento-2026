# Tasks

## 1. Detalhe do atendimento

- [x] 1.1 Armazenar leituras por tipo (`documento`, `vistoria`, `vistoria-saida`) e limpar todas ao fechar, trocar de seleção ou sair; verificar que uma leitura não sobrescreve a outra.
- [x] 1.2 Carregar automaticamente a vistoria de entrada após carregar o detalhe e, quando existir, a vistoria de saída; verificar que os dois textos aparecem sem clique adicional.
- [x] 1.3 Exibir estados de “não registrada”, carregando e erro por bloco, mantendo o restante do detalhe disponível; verificar com falhas simuladas.
- [x] 1.4 Manter o documento completo sob o botão explícito e confirmar que nenhuma leitura automática o expõe.

## 2. Operação de retirada/entrega

- [x] 2.1 Carregar automaticamente a vistoria de saída ao abrir a entrega quando ela existir; verificar exibição de autor e horário.
- [x] 2.2 Remover a dependência do botão “Consultar texto da vistoria” e atualizar o texto após registro bem-sucedido; verificar que a entrega continua bloqueada sem vistoria.
- [x] 2.3 Verificar que falha de leitura mostra erro textual e não inventa conteúdo nem libera a confirmação.

## 3. Check-in

- [x] 3.1 Guardar o texto da vistoria antes de limpar o formulário e exibi-lo no cartão de sucesso; verificar que o texto corresponde ao enviado.
- [x] 3.2 Manter o texto visível quando não há fotos ou quando uma foto falha; verificar que a repetição continua limitada à foto.

## 4. Fotos das vistorias

- [x] 4.1 Adicionar carregamento automático de lista e conteúdo ao `FotosVistoria`, com carregamento sob demanda preservado para usos explícitos; verificar que o detalhe/entrega não exige “Consultar fotos”.
- [x] 4.2 Manter um mapa de URLs `blob:` por foto, exibir miniaturas e revogar todas ao fechar/destruir; verificar ausência de vazamento de URLs.
- [x] 4.3 Isolar falha de uma foto e atualizar a galeria após upload; verificar que texto e demais fotos continuam disponíveis.
- [x] 4.4 Ajustar rótulos e estados vazios para deixar claro que as fotos são carregadas diretamente e que o documento permanece protegido.

## 5. Testes e documentação

- [x] 5.1 Atualizar Vitest de atendimentos, entrega, check-in e fotos para os carregamentos automáticos e estados de erro; verificar `npm test -- --run`.
- [x] 5.2 Atualizar Playwright das jornadas de consulta, check-in e retirada para não depender dos botões removidos; verificar a suíte aplicável.
- [x] 5.3 Atualizar PRD, TDD e `docs/experiencia-visual.md` com a visibilidade direta e a manutenção do documento explícito.
- [x] 5.4 Registrar evidências e limitações em `docs/fases/vistorias-visiveis-checkin-retirada.md`; verificar que nenhuma captura usa dados reais.
- [x] 5.5 Executar `npm run build` e `openspec validate --all --strict`; corrigir falhas.

## Workflow follow-up

- Revisar o diff e criar commits atômicos em português no padrão Conventional Commits.
- Abrir PR empilhada sobre `feat/refino-visual-frontend`, com rastreabilidade ao PRD/TDD e às specs.
- Revisar labels, evidências e pendências antes de marcar a PR como pronta para revisão.
- Arquivar a mudança após merge e verificações.
