# Tasks

## 1. Inventário e decisão

- [x] 1.1 Confirmar nos documentos todas as menções ao App Service Linux F1 e ao workflow gerado pelo portal que precisam mudar; verificação: busca por “Linux F1”, “App Service Linux” e “binários Linux” cobre PRD, TDD e checklist.
- [x] 1.2 Registrar a decisão do solicitante no harness: backend em **App Service Windows F1 com código .NET**, mantendo custo zero; a configuração Linux com código .NET não gerou workflow no Deployment Center. Verificação: proposta/design citam a decisão e a motivação sem tratar container Windows como opção gratuita.

## 2. Checklist da Fase 6

- [x] 2.1 Atualizar a tabela de decisões de `docs/fases/fase-6.md`: backend no Windows F1 (código .NET), mantendo SWA Free, SQL gratuito, R2 e deploy consolidado; registrar que container Windows exigiria plano pago e fica fora do escopo. Verificação: a decisão distingue código de container e não altera as demais escolhas.
- [x] 2.2 Atualizar F6-Q02 para verificar Windows F1, runtime .NET 10, memória e dependências Win32 do SkiaSharp; manter F6-Q05/Q17 para o workflow/credencial e autenticação ARM. Verificação: itens continuam “Pendente”, sem resultado declarado.
- [x] 2.3 Ajustar a ordem de provisionamento e os critérios de início para citar Windows F1 e o workflow gerado pelo Deployment Center. Verificação: a ordem continua migração antes da API e custo zero como gate.

## 3. PRD

- [x] 3.1 Atualizar §5.10 e o aceite para **App Service Windows F1 (código .NET)**, com a motivação de reaproveitar o workflow do Deployment Center. Verificação: §5.10 não afirma mais Linux F1 e mantém SWA/SQL/R2/custo zero.
- [x] 3.2 Revisar as demais menções de publicação no PRD (contexto da Fase 6 e tabela do §12) para consistência com Windows F1. Verificação: busca não encontra decisão de produção em Linux F1.

## 4. TDD

- [x] 4.1 Atualizar DT-17 para nativos Linux no desenvolvimento e Win32 na produção; registrar que a verificação no F1 Windows é bloqueante. Verificação: a decisão não presume que o binário Linux serve para produção.
- [x] 4.2 Atualizar DT-19 e DT-23 para **App Service Windows F1 (código .NET)** e registrar que container Windows exige plano pago. Verificação: custo zero e elegibilidade continuam gates.
- [x] 4.3 Atualizar §6.1, o diagrama/§8 e as verificações de implantação para Windows F1, workflow do Deployment Center e SkiaSharp Win32. Verificação: não restam menções de produção a Linux F1; F6-01–F6-06 continuam desmarcados.

## 5. README

- [x] 5.1 Ajustar a seção de publicação para identificar o App Service Windows F1 (código .NET) e o workflow gerado pelo Deployment Center, sem duplicar o checklist. Verificação: README não contradiz PRD/TDD e continua sem status de fase ou promessa de publicação.

## 6. Consistência e validação

- [x] 6.1 Revisar em conjunto PRD §5.10/§12, TDD DT-17/19/23/§6.1/§8, `docs/fases/fase-6.md` e README; verificação: uma única descrição de backend Windows F1, mesma motivação de workflow e nenhuma menção de produção a Linux F1.
- [x] 6.2 Verificar todos os links relativos e nomes de arquivos citados nos documentos alterados; verificação: script simples de checagem de links locais retorna todos os destinos existentes.
- [x] 6.3 Executar `openspec validate --all --strict` e confirmar que a change é válida com `skip_specs: true`; verificação: comando termina sem falhas e não cria specs delta.
- [x] 6.4 Confirmar que a implementação alterou somente documentação e artefatos OpenSpec da mudança; verificação: `git status --short` e `git diff --stat` não mostram código, configuração executável, migrations ou workflows.

## Workflow follow-up

- Aguardar a aprovação explícita no sistema de questões do harness antes de sincronizar specs, arquivar a change ou abrir PR.
- Após a aprovação, arquivar a change, atualizar a rastreabilidade e abrir PR da feature branch para a `main` conforme `.github/pull_request_template.md`, sem merge manual.
