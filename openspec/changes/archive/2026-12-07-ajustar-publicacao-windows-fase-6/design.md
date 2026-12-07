# Design

## Contexto

O planejamento da Fase 6 (PRD §5.10, TDD §6.1 e `docs/fases/fase-6.md`) fixa o backend no **App Service Linux F1 com código .NET** e conta com o Deployment Center do portal Azure para gerar o workflow inicial de deploy. Na conta-alvo, a criação do App Service Linux com código .NET não ofereceu esse workflow, o que obrigaria a montar o pipeline do zero e contrariaria a decisão de reaproveitar o que o portal gera (`F6-Q05`/`F6-Q11`).

A decisão do solicitante é usar **App Service Windows F1 com código .NET**. A troca é de sistema operacional do plano, não de topologia: continuam SWA Free para a SPA, Azure SQL gratuito, R2 privado, publicação direta por HTTPS/CORS, SQL auth dedicada, pipeline único a partir da `main` e custo recorrente zero.

## Objetivos

- Registrar Windows F1 como o plano do backend em PRD, TDD e checklist da Fase 6, sem reabrir as demais decisões.
- Deixar explícito por que Linux foi substituído: ausência de workflow gerado pelo Deployment Center na configuração de código .NET.
- Manter o custo zero como gate: **Windows App Service F1 (código)** é gratuito; **container Windows** no App Service exige plano pago e permanece fora do escopo.
- Preservar a verificação de runtime .NET 10, memória, cold start e dependências nativas no Windows, incluindo SkiaSharp.
- Atualizar a ordem de provisionamento e as evidências esperadas para refletir o Windows F1.

## Não objetivos

- Criar recursos Azure, workflow, configuração de produção ou `appsettings.Production.json`.
- Alterar código, contratos HTTP, migrations, dependências ou pipeline existente.
- Introduzir container Windows, Dockerfile, ACR ou plano pago.
- Trocar SWA, Azure SQL, R2, autenticação SQL, segredos ou estratégia de migração.
- Declarar que o workflow do Deployment Center já foi gerado ou que o runtime Windows foi validado.

## Decisões

### 1. App Service Windows F1 com código .NET

O backend continuará sendo publicado como aplicação ASP.NET Core framework-dependent, agora em um plano **Windows F1**. O Deployment Center do App Service Windows com código deve gerar o workflow/credencial inicial (OIDC ou publish profile), que o agente consolidará no pipeline único. A existência e o formato desse artefato continuam sendo verificação (`F6-Q05`), não fato assumido.

Windows **container** não é a escolha: containers Windows no App Service exigem plano Premium v3 ou superior, o que violaria o orçamento recorrente zero. O documento deve distinguir claramente “App Service Windows F1 com código” de “container Windows”.

### 2. SkiaSharp e dependências nativas

O desenvolvimento local continua em Linux e usa `SkiaSharp.NativeAssets.Linux`. O pacote `SkiaSharp` 4.157.0 traz transitivamente `SkiaSharp.NativeAssets.Win32`; o publish framework-dependent inclui `runtimes/win-x64/native/libSkiaSharp.dll`. Ainda assim, a Fase 6 deve provar no F1 Windows:

- inicialização da API com .NET 10;
- presença/seleção do binário Win32 no artefato publicado;
- processamento de imagem sintética (decodificação, orientação e WebP) dentro do limite de memória do F1.

Se o runtime .NET 10, o binário Win32 ou a memória do F1 não atenderem, a publicação para e o plano é revisto com Tiago, sem plano pago automático.

### 3. Pipeline e deploy

A sequência do pipeline não muda: build/testes → migração → App Settings → deploy da API → smoke da API → deploy da SPA → smoke da SPA. O deploy da API passa a usar o mecanismo gerado para o App Service Windows. Se o portal gerar apenas publish profile, a publicação continua exigindo autenticação ARM complementar para `az webapp config appsettings set` (`F6-Q17`), como já previsto.

### 4. Custo e limites

O F1 Windows tem 60 minutos de CPU/dia, 1 GB de RAM e 1 GB de armazenamento, sem SLA, assim como o F1 Linux. A troca não cria custo novo, mas o consumo de CPU/memória e o cold start devem ser medidos no Windows. Se a oferta F1 Windows não estiver disponível na região escolhida, a publicação para e o plano é revisto.

## Arquivos e mudanças documentais

| Arquivo | Mudança |
| --- | --- |
| `docs/prd.md` | §5.10 e menções de publicação passam a citar App Service Windows F1 (código .NET); registrar a motivação do workflow e manter custo zero/aceite. |
| `docs/tdd.md` | DT-17 (nativos Linux no desenvolvimento e Win32 na produção), DT-19/DT-23 (Windows F1), diagrama/§6.1/§8 e verificações de implantação; registrar a distinção entre código e container Windows. |
| `docs/fases/fase-6.md` | Decisão fechada do backend, F6-Q02 (Windows F1/.NET 10/SkiaSharp Win32), F6-Q05 (workflow gerado no Windows) e ordem de provisionamento. |
| `README.md` | Ajuste pontual na seção de publicação para identificar o App Service Windows F1 e o workflow gerado pelo Deployment Center, sem duplicar checklist. |
| `openspec/changes/ajustar-publicacao-windows-fase-6/` | Proposta, design, tarefas e isenção de protótipo desta mudança. |

## Riscos e mitigação

| Risco | Mitigação |
| --- | --- |
| Windows F1 não oferecer .NET 10 na região escolhida | F6-Q02 bloqueante; parar e rever, sem plano pago automático. |
| SkiaSharp Win32 falhar ou exceder memória no F1 | Teste de processamento de imagem no F1 antes do aceite; se falhar, parar e rever. |
| Deployment Center não gerar workflow no Windows | Registrar como limitação em F6-Q05 e criar o pipeline consolidado manualmente, sem recriar credenciais desnecessariamente. |
| Confundir Windows F1 com container Windows | Textos devem dizer “código .NET” e registrar que container Windows exige plano pago. |
| Custo deixar de ser zero | Orçamento zero continua gate; qualquer recurso pago interrompe a publicação. |

## Validação

- Leitura cruzada de PRD §5.10/§12, TDD DT-17/19/23/§6.1/§8, `docs/fases/fase-6.md` e README: nenhuma menção remanescente a “App Service Linux F1” como decisão de produção.
- `docs/fases/fase-6.md` mantém F6-Q02/F6-Q05 pendentes e não declara recurso provisionado.
- `openspec validate --all --strict` aprovado com `skip_specs: true`.
- `git diff` limitado a documentação e artefatos OpenSpec, sem código, workflows, migrations ou configuração executável.
