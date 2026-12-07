# DCS HUB 0.21 — Testes reais de navegação e alertas de revisão

**07/12/2026** · Marco de confiabilidade. Não altera tabelas, políticas RLS nem o Autoridades SP.

## O que mudou

A versão 0.20 preserva edições locais nos formulários. A 0.21 acrescenta:

**Pré-verificação de conflito em respostas do gabinete.** Cada formulário exibe um `expected_updated_at` oculto com a data/hora da revisão do registro consultado. Ao salvar com Supabase conectado, o backend consulta `event_briefing_answers.updated_at` antes de executar `dcs_save_event_briefing`. Se a revisão divergir, não chama o RPC, mostra um alerta no próprio formulário e mantém o rascunho. Nenhuma alteração é aplicada automaticamente sobre o trabalho do outro servidor.

**Testes E2E com Chromium.** Nova suíte em `e2e/lifecycle.spec.js`, com Playwright isolado dos testes unitários. O navegador aponta para o Vite em modo demonstrativo, que não recebe credenciais nem variáveis de Supabase no CI.

Cenários: autenticação como Administrador, abas do evento, preservação e persistência da ficha, criação de evento fictício com modelo, confirmação, checklist, conclusão e bloqueio de edição no perfil Leitor.

**Pipeline próprio.** `.github/workflows/e2e.yml` instala Chromium e roda a suíte. Se ocorrer uma falha, preserva capturas/traces como artefato temporário do GitHub Actions. O CI anterior de Node permanece como job separado e mais rápido.

## Comandos locais

```bash
npm install
npx playwright install chromium
npm test
npm run test:e2e
npm run build
```

A suíte usa `playwright.config.js`, que inicia Vite automaticamente na porta 4173. A variável `CI` determina repetição única em caso de falha. Nunca executar testes E2E contra a homologação com usuários reais sem ambiente isolado.

## Limitação de concorrência (importante)

A pré-verificação **NÃO é controle atômico de concorrência**. Entre a consulta da revisão e o RPC de gravação, outro servidor ainda poderia atualizar a mesma resposta. A proteção correta requer comparação/atualização transacional de versão dentro de uma função SQL com verificação de permissões e bloqueio de linha, além de teste com duas sessões reais. Não afirmar que o problema está completamente resolvido.

Também não há testes E2E no banco real: o pipeline cobre somente a demonstração. Não usar dados institucionais em homologação sem validação de acesso, RLS, backup e aprovação institucional.

## Próxima etapa recomendada (0.22)

- Criar revisão atômica no banco para respostas do gabinete, com migração versionada, permissão restrita e teste de concorrência.
- Ampliar testes com perfis distintos e fluxos de tarefas, documentos e participantes.
- Fazer um teste orientado com servidores da DCS e do Cerimonial, observando a quantidade de cliques, as dúvidas de preenchimento e os bloqueios reais.
