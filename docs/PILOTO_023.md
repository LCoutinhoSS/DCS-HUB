# DCS HUB 0.23 — Próximas ações e preparação do piloto

**Entrega: orientação contextual na Visão rápida de cada evento.** Não foi criado um sistema novo nem alterado o banco.

## Objetivo

Responder à dúvida operacional: **“Abri este evento. O que eu faço primeiro?”**

A ficha do evento continua exibindo os fatos, o histórico, a composição e as pendências. Agora, logo abaixo do cabeçalho, há uma orientação baseada no que está **efetivamente registrado**:

| Bloco | Como é calculado | Atalho |
| --- | --- | --- |
| **Aguardando confirmação** | Quantidade de perguntas da Ficha do Gabinete sem confirmação definitiva + convidados cadastrados ainda sem confirmação de presença | Ficha do Gabinete / Participantes |
| **Ação da equipe** | Tarefas pendentes daquele evento + itens aplicáveis do checklist ainda abertos | Tarefas / Execução |
| **Decisão da gestão** | Status pendente ou aguardando aprovação | Abre os detalhes do evento para consultar a aprovação |

O destaque “O que fazer agora?” sugere por onde começar na ordem **aprovação → respostas externas → presenças → tarefas internas → conferência final**. A ordem é uma sugestão, não uma regra que bloqueie o trabalho.

A interface nunca afirma “evento pronto” automaticamente. A existência de um local cadastrado **não equivale à reserva**, e o status “confirmado no HUB” **não comprova** disponibilidade da infraestrutura nem presença externa. Se o evento estiver concluído ou cancelado, o painel se torna somente consultivo.

## Onde testar

1. Abra a [demonstração](https://lcoutinhoss.github.io/DCS-HUB/) ou o `offline/index.html`.
2. Entre com um perfil fictício e abra **Gestão de eventos**.
3. Escolha uma atividade ativa, abra a aba **Visão rápida** e localize “O que fazer agora?”.
4. Clique em **Abrir ficha do gabinete** para conferir a pergunta pendente. Volte à Visão rápida.
5. Clique em **Ver tarefas** ou **Abrir checklist**. Volte à Visão rápida.
6. Clique em **Ver situação do evento** para consultar a confirmação da gestão.
7. Alterne para **Leitor** e confira se o conteúdo segue visível, mas sem botões de edição nas áreas de destino.

**Não use dados institucionais verdadeiros** na demonstração pública, mesmo que a UI pareça semelhante à homologação.

## Critérios de aceitação

- Não duplicar cadastros, aprovações ou listas de tarefas.
- Calcular as três categorias exclusivamente a partir dos dados do evento e dos caches já existentes na Visão rápida.
- Não classificar documentos que nem foram criados como obrigatórios. A **Central de Pendências** continua sendo a referência para conferir materiais em revisão.
- Navegar entre as três categorias sem abrir evento diferente nem voltar para o início da aplicação.
- Não disponibilizar ação de salvamento a usuários Leitor.
- Manter interface responsiva e versão portátil offline atualizada.
- Testar casos com pendências, sem pendências, evento encerrado e leitor.

## Como avaliar com a equipe (roteiro de 10 minutos)

Use uma sessão fictícia com três perguntas não resolvidas, uma presença sem confirmação, duas tarefas e um checklist em andamento.

**Cenário:** um servidor recebe um evento e precisa descobrir o próximo passo sem explicação prévia.

Peça que ele identifique, na própria tela, **(a)** quem precisa responder, **(b)** qual tarefa deve executar e **(c)** se o gestor já confirmou o evento.

Observe quantos cliques foram necessários, onde o servidor hesitou e se ele confundiu “status confirmado no HUB” com reserva de espaço. Registre a dificuldade e ajuste a terminologia antes de dar acesso a mais pessoas.

## Limites da 0.23

Apenas a **Visão rápida** recebeu essa orientação. Não há notificações por e-mail, integração automática com Outlook/Teams, escolha automática de protocolo, nem novo cadastro de usuários. A revisão com servidores reais e o teste de duas sessões Supabase permanecem etapas específicas do piloto.

**Próximo caminho:** piloto controlado com contas autorizadas, revisão de permissões (Leitor, Servidor e Gestor), evidências de gravação de ponta a ponta e observação real de usabilidade antes de ampliar módulos.
