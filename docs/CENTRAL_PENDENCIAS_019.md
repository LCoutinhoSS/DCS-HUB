# DCS HUB 0.19 — Central de Pendências do Evento

**7 de dezembro de 2026.** Nova aba **Pendências** dentro de **Gestão de eventos**, com botão **Ver pendências** no cabeçalho de cada atividade.

## Objetivo

Oferecer uma visão concisa e consultiva dos itens ainda não resolvidos em cada evento, sem repetir cadastros. O painel usa exclusivamente os dados existentes no DCS HUB:

- **Respostas do gabinete:** perguntas do modelo sem status confirmado ou não aplicável, incluindo respostas marcadas “a confirmar”.
- **Pessoas e autoridades:** convites/presenças não confirmadas. Integrantes da mesa também são sinalizados quando faltam cargo, tratamento ou ordem protocolar. Recusas são excluídas da pendência.
- **Tarefas atrasadas:** somente tarefas vinculadas ao evento, ainda ativas e cujo prazo está vencido; tarefas futuras não entram como atraso.
- **Checklist aberto:** etapas aplicáveis ainda não concluídas. Etapas marcadas “não se aplica” não são contadas.
- **Materiais a revisar:** documentos já criados, mas com rascunho ou aprovação vencida após mudanças. Documentos não iniciados **não** são automaticamente classificados como obrigatórios.

## Como usar

Abra um evento, clique em **Ver pendências** ou na aba **Pendências**. Os indicadores no topo apresentam quantos itens aparecem em cada categoria. Abra uma seção e clique no botão correspondente para navegar até a ficha, pessoas, tarefas, checklist ou materiais. Volte à aba Pendências ou clique **Atualizar pendências** para reconsultar as fontes.

O número total representa **itens operacionais sinalizados**, e não é um certificado de prontidão ou de aprovação institucional. Um participante com vários problemas de protocolo conta uma vez no indicador de pessoas. A ausência de participantes não confirma que não haja convidados; representa somente o que foi cadastrado.

## Segurança e implantação

- Sem alteração de esquema no Supabase, sem migração e sem novos acessos externos.
- A tela é somente leitura. Escritas seguem os fluxos e permissões que já existiam em cada aba.
- No ambiente de demonstração, os dados são fictícios. Não confundir eventos com registros oficiais.
- A preservação de rolagem e seções abertas da v0.17.1 continua funcionando.
- O Autoridades SP não é alterado.

## Teste para apresentação

1. Abrir uma Sessão Solene fictícia → Ver pendências.
2. Conferir perguntas do gabinete, presença ainda não confirmada e etapa do checklist aberta.
3. Clicar **Ver ficha do gabinete** para resolver/editar e retornar a **Pendências**.
4. Demonstrar que mudanças aparecem após **Atualizar pendências**, sem perder o contexto.
