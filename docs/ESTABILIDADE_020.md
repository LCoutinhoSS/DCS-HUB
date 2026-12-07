# DCS HUB 0.20 — Correções de estabilidade e proteção de rascunhos

**07/12/2026 — Milestone focado em estabilidade, sem migrações Supabase.**

## Problema encontrado

O adaptador de visualização `src/view-stability.js`, criado na v0.17.1, preservava todos os campos do formulário ativo durante a atualização de uma aba. Isso ajudava a não perder digitação, mas também podia restaurar valores **anteriores** aos retornados pelo banco após um salvamento ou atualização por outro servidor.

Além disso, a identificação por posição do formulário criava risco de restauração incorreta se as perguntas fossem reordenadas ou filtradas.

## Correções

1. O adaptador agora acompanha alterações reais via eventos `input`/`change` e comparação com os valores padrão do formulário.
2. Apenas campos modificados são restaurados. Valores atualizados remotamente em campos **sem edição local** têm prioridade.
3. As respostas do gabinete são identificadas pela dupla de campos ocultos `event_id` e `question_key`, evitando misturar dados de perguntas diferentes quando a ordem muda.
4. Rascunhos em **mais de um formulário** podem sobreviver ao re-render da mesma aba, mesmo quando só um está em foco.
5. Após o backend confirmar `saveEventBriefingAnswer`, o formulário chama `DCS_VIEW_STABILITY.markSaved(form, formData)`. Campos já persistidos deixam de ser reintroduzidos na tela; novas edições feitas enquanto o envio estava pendente são mantidas.
6. A posição de rolagem, o foco e as seções expandidas continuam sendo preservados. **Rascunhos não são reaplicados ao trocar de aba ou de evento.**
7. Ao encerrar sessão no modo de demonstração ou Supabase, o adaptador limpa os estados de navegação/formulários e remove o conteúdo anterior da view.
8. O arquivo portátil `offline/index.html` foi sincronizado com as correções e segue sem depender de banco de dados.

## Escopo e limites

- Não foram feitas alterações em tabelas, RLS, credenciais, Autoridades SP ou permissões.
- A restauração de rascunhos protege alterações feitas em campos de formulários com HTML identificável; **não é autosave no banco**.
- Edições concorrentes no **mesmo campo** ainda exigem uma política de conflito/versionamento no backend antes do piloto real. Este release evita sobrescrever campos *diferentes* por simples restauração de DOM, mas não resolve concorrência distribuída.
- A versão offline permanece uma demonstração; alguns dados de exemplo são transitórios.

## Critérios de aceitação / teste

- Editar uma resposta não salva → atualizar a tela por nova renderização → texto continua.
- Alterar uma resposta na outra sessão → atualizar sem edição local no campo → resposta nova é exibida.
- Salvar uma resposta → a interface exibe a resposta persistida, sem restaurar texto anterior.
- Reordenar perguntas na interface → rascunhos continuam vinculados à pergunta correta.
- Digitar em duas respostas → atualização de tela preserva os dois rascunhos.
- Trocar de evento → não transportar rascunho de um evento para outro.
- Sair → nenhum rascunho visual do usuário anterior na nova sessão.

Testes automatizados em `tests/stability-v020.test.js` e `tests/session-reset-v020.test.js`. Uma bateria de testes reais de navegador (Playwright) e validação com dois usuários conectados fica recomendada para a próxima etapa.

## Próximas prioridades

**0.21: testes de ponta a ponta e concorrência real**. Criar testes Playwright dos fluxos completos, estabelecer proteção contra conflitos de atualização no banco e executar piloto com perfis Leitor/Servidor/Gestor antes de ampliar funcionalidades.
