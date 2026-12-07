# DCS HUB 0.24 — Guia do Piloto dentro do sistema

**Objetivo:** permitir que um integrante da DCS ou do Cerimonial descubra sozinho como testar o HUB, sem depender de alguém narrando cada clique.

## Nova tela

Acesse **Guia do Piloto** no menu esquerdo ou em **Dashboard → Acesso rápido**. A tela inclui:

- Roteiro adequado ao perfil autenticado: **Administrador, Gestor, Servidor DCS, Servidor Cerimonial ou Leitor**. O usuário não escolhe uma função diferente nessa tela.
- Botão **Abrir tela** para cada etapa: agenda, visão rápida do evento, pendências, ficha, tarefas e um passo específico do perfil.
- Botão **Marcar como testado** e progresso. É uma anotação manual: não verifica automaticamente se o procedimento foi realmente executado.
- Campo **O que ficou confuso?**, com até 800 caracteres, e botão **Baixar relatório TXT** para registrar feedback sem criar tabela no Supabase.
- Indicação clara do ambiente: **Demonstração fictícia** ou **Homologação conectada**.

Em homologação, antes de usar um atalho para a ficha de um evento, o servidor escolhe **manualmente um evento autorizado para testes**. O HUB não seleciona sozinho um evento possivelmente institucional. Não há criação de eventos, alteração de participantes, aprovação de contas, troca de perfil nem envio de notas ao banco.

## Passos de teste

| Perfil | Roteiro especial |
| --- | --- |
| Administrador | Conferir solicitações e permissões no painel administrativo |
| Gestor | Conferir a decisão de aprovação de um evento |
| Servidor DCS | Conferir materiais em preparação |
| Servidor Cerimonial | Conferir participantes, mesa e autoridades |
| Leitor | Verificar que a consulta não libera edição |

Os passos comuns cobrem agenda, resumo do evento, pendências, ficha do gabinete e tarefas. O perfil Leitor recebe somente os passos consultivos.

## Proteção de dados

O guia usa **apenas memória JavaScript local na aba aberta** para marcações, observações e seleção do evento. Trocar de perfil ou encerrar a sessão limpa esses dados. Recarregar a página também os descarta. O relatório só existe como arquivo ou cópia quando o usuário o exporta explicitamente.

A homologação usa a autenticação existente do Supabase, mas o guia **não cria contas** nem concede acesso. O perfil Leitor permanece sem permissão de edição no banco.

## Como demonstrar para a equipe

1. Acesse a demonstração ou homologação e entre com o perfil de teste.
2. Abra **Guia do Piloto**.
3. Se estiver na homologação, selecione um evento **fictício previamente autorizado para testes**.
4. Siga o roteiro, abra a área indicada e volte pelo menu para marcar o passo como testado.
5. Escreva uma dificuldade, exporte o TXT e revise com a equipe.
6. Repita com Leitor e Gestor para conferir diferenças de permissões.

É uma ferramenta de orientação e coleta manual de impressões, não um sistema de auditoria nem um teste de segurança. **Ainda falta validar duas contas reais editando ao mesmo tempo e revisar o uso com servidores da ALESP.**

## Critérios de aceitação

- Nenhuma mudança nas tabelas Supabase ou no projeto Autoridades SP.
- Menu e Dashboard com acesso ao Guia no navegador e na versão offline.
- Progresso sem persistência, só local, com limpeza em logout.
- Passos e atalhos coerentes com o papel atual.
- Na homologação, seleção expressa de um evento antes de abrir a ficha.
- Exportação de relatório TXT com observações, sem acesso externo.
- Testes unitários e no Chromium cobrindo os fluxos de demonstração.

## Próxima etapa

**0.25 — Piloto assistido:** validar um roteiro real com um servidor da DCS e outro do Cerimonial, registrar os obstáculos e priorizar correções de interface. A prova de duas contas Supabase simultâneas continua obrigatória antes de considerar a funcionalidade pronta para dados institucionais.
