# DCS HUB 0.22 — Gravação atômica das respostas do Gabinete

**07/12/2026 — migração 018 aplicada à base remota, verificada e ensaiada em transação com ROLLBACK.**

## Estado da implantação

O projeto Supabase compartilhado **BUSCA AUTORIDADE** foi restaurado em 07/12/2026 e está **ACTIVE_HEALTHY** na última verificação. Foi aplicada a migração **`dcs_hub_018_briefing_atomic_revisions`** e a função foi conferida no banco. O teste SQL reversível confirmou criação, salvamento com revisão válida, bloqueio de revisão antiga, bloqueio de segunda criação, autorização e auditoria. **Não foram executados testes simultâneos com duas sessões reais de usuário**; essa validação de UX continua pendente.

Arquivo de migração: `supabase/migrations/202612070018_briefing_atomic_revisions.sql`.

## Problema anterior

A v0.21 consultava `updated_at` antes de chamar o RPC legado `dcs_save_event_briefing`. Essa checagem preventiva tinha uma janela entre o SELECT e o UPDATE: outra pessoa poderia salvar nesse intervalo e sua alteração seria sobrescrita.

## Correção implantada

O novo RPC `public.dcs_save_event_briefing_atomic(p_event,p_key,p_answer,p_status,p_expected_updated_at)` é o único caminho de gravação do formulário com Supabase.

Dentro da **mesma transação PostgreSQL**:

1. Confirma usuário autenticado e editor ativo com `auth.uid()` e `public.is_editor()`.
2. Valida chave, conteúdo e estado.
3. Trava a linha do evento (`SELECT ... FOR UPDATE`), verifica se o evento continua aberto e serializa todas as mudanças do seu briefing.
4. Trava a resposta existente (`SELECT ... FOR UPDATE`) ou verifica que ela ainda não existe.
5. Compara a revisão `updated_at` recebida do cliente com a vigente no banco. Se houver diferença, gera `DCS_BRIEFING_CONFLICT` e **não grava nada**.
6. Atualiza a resposta, elevando `updated_at` estritamente ao menos um microssegundo, ou insere nova resposta.
7. Registra uma entrada de histórico sem incluir o texto da resposta.

O RPC de 4 parâmetros é mantido para referências históricas, porém o acesso `EXECUTE` por `authenticated` é revogado para não permitir sobrescritas via páginas antigas.

**Nenhuma tabela, registro ou permissão do Autoridades SP é alterada.** A migração não adiciona colunas nem modifica RLS.

## Frontend

`src/backend.js` chama apenas o RPC atômico com a revisão que já consta do campo oculto `expected_updated_at` da ficha. Foi removida a pré-checagem que fazia uma chamada de leitura separada.

Se o banco responder `DCS_BRIEFING_CONFLICT`, o usuário recebe aviso na própria pergunta e seu texto **permanece no formulário**. Se o RPC não existir (`PGRST202`), o envio é bloqueado e o usuário recebe instrução de que a migração está pendente. **Não há fallback para o RPC inseguro.**

A versão offline continua local; não simula edição simultânea nem consulta o banco.

## Ativação realizada e verificações

Em 07/12/2026, o estado do projeto passou de `INACTIVE` para `COMING_UP`, `RESTORING` e finalmente `ACTIVE_HEALTHY`. A migração 018 foi aplicada com sucesso e registrada no histórico de migrações do Supabase.

A consulta de permissões retornou:

| RPC | Papel `authenticated` | Papel `anon` |
| --- | --- | --- |
| `dcs_save_event_briefing` (legado) | Sem EXECUTE | Sem EXECUTE |
| `dcs_save_event_briefing_atomic` (novo) | Com EXECUTE | Sem EXECUTE |

Contagens **idênticas antes e depois**, incluindo após o teste reversível: 150 autoridades, 6 usuários Auth, 1 perfil DCS, 2 eventos DCS e 1 resposta de gabinete. Nenhum registro real foi sobrescrito.

O ensaio `tests/briefing-atomic-v022.sql` foi executado sem erro, com `ROLLBACK`; sua versão inicial precisou ser corrigida para selecionar um espaço ativo e usar variável `v_event_id`, sem colisão com a coluna de mesmo nome.

**Pendências:** testar o fluxo autenticado no navegador e o conflito entre duas sessões reais de edição; obter revisão institucional de segurança antes de usar dados reais.

Consultas administrativas de verificação, sem modificar dados:

```sql
select proname, oidvectortypes(proargtypes) as argumentos,
       has_function_privilege('authenticated',oid,'EXECUTE') as autenticado_executa,
       has_function_privilege('anon',oid,'EXECUTE') as anon_executa
from pg_proc
where pronamespace='public'::regnamespace
  and proname in ('dcs_save_event_briefing','dcs_save_event_briefing_atomic');

select count(*) as total_respostas
from public.event_briefing_answers;
```

## Testes de concorrência pendentes com duas sessões reais

Usar somente um evento e perguntas **fictícias**, criados para homologação:

- Sessão A e B abrem a mesma pergunta com a mesma revisão.
- A salva a alteração. B tenta salvar a própria edição e recebe conflito; o rascunho de B fica intacto.
- B atualiza, confere a informação de A e salva conscientemente uma nova revisão.
- A e B tentam criar simultaneamente uma pergunta ainda vazia: apenas uma cria, a outra recebe conflito.
- Repetir com evento concluído/cancelado (nenhuma gravação).
- Repetir com usuário Leitor (RPC deve negar).
- Confirmar uma entrada de histórico por gravação bem-sucedida e nenhuma para conflitos.
- Comparar o total de registros e as permissões do Autoridades SP antes/depois: não devem ter sido alterados.

**Testes automatizados em CI:** `tests/briefing-atomic-v022.test.js` verificam o contrato, a autorização, a serialização, a proibição de fallback e o tratamento de erro, e **não substituem** os testes reais de duas transações simultâneas. A migração já foi executada e a função foi verificada no Supabase.

## Ensaio reversível preparado

O repositório inclui `tests/briefing-atomic-v022.sql` para validar a migração com um editor autorizado e **dados inteiramente fictícios dentro de uma transação `ROLLBACK`**. Ele verifica criação, atualização, recusa de revisão antiga, recusa de criação concorrente, histórico e recusa sem identidade. Não substitui testes de simultaneidade com duas conexões reais.

Em 07/12/2026, a reativação foi concluída e o projeto voltou a `ACTIVE_HEALTHY`. A migração 018 e o ensaio com `ROLLBACK` passaram.

## Próximo passo

Preparar uma validação de duas sessões reais e, em seguida, um piloto com servidores de DCS e Cerimonial, com roteiro de tarefas e observação de usabilidade. Evitar novas funções de grande porte até isso estar estável.
