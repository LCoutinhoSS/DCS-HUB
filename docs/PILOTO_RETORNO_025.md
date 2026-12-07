# DCS HUB 0.25 — Voltar ao Guia e piloto controlado

Data: 07/12/2026 · **Sem migração SQL nem alteração no Autoridades SP.**

## Mudança visível: seguir um roteiro sem se perder

Na versão 0.24, o servidor precisava abrir uma tela, procurar o menu **Guia do Piloto** e então marcar o passo. Na 0.25, o sistema mostra uma faixa logo abaixo do cabeçalho quando a navegação partiu de um passo do guia:

- **Teste em andamento: [nome da etapa]** — lembra qual atividade o servidor está conferindo.
- **Voltar ao guia** — retorna ao roteiro **sem marcar** o passo.
- **Marcar como testado e voltar** — registra a marcação **somente após clique explícito** e retorna ao guia.

A faixa mantém o contexto enquanto o servidor visita as abas ou consulta dados do evento. Ela desaparece quando o roteiro é concluído, quando o perfil muda, ao sair da sessão e dentro da própria página do Guia.

A marcação continua **local e temporária**: não comprova que a atividade foi realmente executada e não cria evento, tarefa, confirmação ou conta no Supabase. O relatório TXT continua sendo exportado manualmente.

## Matriz sugerida para o piloto com duas pessoas

Execute a demonstração com dados fictícios. Convide um integrante da **DCS** e outro do **Cerimonial**, usando seus próprios perfis autorizados, sem compartilhar senhas.

| Fluxo | Servidor DCS | Servidor Cerimonial | Evidência |
| --- | --- | --- | --- |
| Localizar o evento certo | Abra a agenda | Abra a agenda | Consegue encontrar título, data e local |
| Identificar pendência | Consulte “O que fazer agora?” | Confira a ficha do gabinete | Informa o próximo passo sem ajuda |
| Identificar responsável | Abra tarefas | Abra checklist | Distingue responsáveis e prazos |
| Conferir convidado | Verifica evento | Consulta Pessoas e mesa | Diferencia convite de presença confirmada |
| Usabilidade | Testa botão de retorno | Testa “Marcar como testado e voltar” | Não perde contexto nem rascunho |
| Segurança | Usa apenas dados fictícios | Usa apenas dados fictícios | Nenhuma alteração institucional |

Peça que cada pessoa registre uma dificuldade no Guia, baixe seu relatório e avalie: (1) clareza do texto, (2) quantidade de cliques e (3) pontos em que ficou sem saber o que fazer.

## Teste de concorrência no Supabase (pendente, não automatizado aqui)

O RPC atômico da versão 0.22 já foi instalado no banco e ensaiado com `ROLLBACK`. Para comprovar o fluxo entre pessoas reais, ainda precisamos de **duas contas editoras autorizadas**, ativas e válidas. Não criamos nem ativamos usuários nesta versão.

O teste controlado deve acontecer em um evento fictício autorizado para homologação:

1. Pessoa A e B abrem a mesma resposta da Ficha do Gabinete.
2. A salva primeiro. B tenta salvar sua revisão antiga: o banco deve recusar, mostrar o aviso e preservar o rascunho.
3. B copia o conteúdo, atualiza a ficha, compara a nova resposta e salva uma edição consciente.
4. Repita com uma pergunta ainda sem resposta para verificar a criação concorrente.
5. Teste o perfil **Leitor**: deve consultar sem poder salvar.
6. Confirme no histórico que apenas os salvamentos aceitos aparecem. Exclua os dados fictícios conforme o procedimento do administrador.

**Não faça testes de concorrência com eventos institucionais reais.** Não cadastre automaticamente uma segunda pessoa com credenciais improvisadas. O administrador deve habilitar apenas os acessos institucionais autorizados.

## Qualidade e publicação

Foram acrescentados testes unitários da faixa de retorno, do comportamento de marcar manualmente, da troca de perfil e da identidade dos arquivos embutidos em `offline/index.html`. O cenário Playwright do Guia foi ampliado para testar os dois botões de retorno.

O GitHub registrou `startup_failure` em workflows da versão 0.23 **antes de iniciar jobs**. Isso não é um teste de código reprovado: significa que os jobs não executaram. Não declarar o fluxo validado em Chromium até uma nova execução confirmar sucesso. O GitHub Pages da v0.24 publicou com sucesso.

Os workflows `CI - DCS HUB` e `E2E - Fluxos do DCS HUB (Chromium)` agora também aceitam **disparo manual** (`workflow_dispatch`). No GitHub: **Actions → selecionar o workflow → Run workflow → main**. Essa ação apenas inicia testes e compilação; não adiciona contas nem altera registros no Supabase. O resultado só deve ser considerado aprovado quando o workflow terminar com `success`.

## Próxima etapa — 0.26

Com os testes automatizados restabelecidos, observar uma demonstração com duas pessoas reais e priorizar os três problemas de navegação mais comuns. Em paralelo, realizar teste controlado com duas contas Supabase editoras somente quando autorizadas e disponíveis.
