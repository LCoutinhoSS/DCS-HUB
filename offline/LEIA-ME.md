# DCS HUB — versão portátil sem banco de dados

**Atualizada até a versão 0.26:** preservação de rascunhos por pergunta, tratamento de respostas atualizadas e limpeza do estado visual ao sair do perfil. A checagem de conflito entre servidores é exclusiva da homologação conectada; esta demonstração não tem edição compartilhada.

Este \`index.html\` é a **demonstração completa incorporada em um único arquivo** para abrir diretamente no navegador, inclusive sem internet. O aplicativo não depende de Node, Vite, servidor web, Supabase, Microsoft Graph ou banco de dados.

## Como usar

1. Baixe o arquivo [**index.html**](index.html) nesta pasta.
2. Abra com **Chrome** ou **Edge** (clique duas vezes no arquivo).
3. Escolha o perfil **Administrador** na tela de login.
4. Entre usando **admin@demo.dcs-hub.invalid** e a senha demonstrativa **DCSdemo2026!**.

A mesma senha funciona para os demais perfis fictícios.

## O que funciona

- Dashboard, agenda e eventos com dados fictícios
- Tarefas, responsáveis, checklist e ficha do gabinete
- Pessoas, mesa de autoridades, roteiros e materiais
- Controle manual da agenda e central de pendências
- Artigos e documentos fictícios; exportações geradas no navegador

Os CSS e os scripts do demo estão todos incorporados no próprio HTML.

## Onde os dados ficam

A versão portátil **não consulta ou grava em nenhum banco**. Um pequeno armazenamento em \`localStorage\` tenta guardar no **próprio navegador** eventos, tarefas, fichas, materiais e registros de agenda para a próxima abertura. O funcionamento do armazenamento para arquivos \`file://\` pode variar conforme o navegador e suas configurações; mantenha cópias do que for importante.

Na demonstração, algumas funções são intencionalmente temporárias ou não equivalem à versão conectada. O botão **Restaurar demonstração** limpa os dados locais dessa cópia.

**IMPORTANTE:** este login é ilustrativo e a senha está escrita no próprio arquivo. Não armazene dados institucionais, informações pessoais reais ou material sigiloso nessa versão. Ela não oferece autenticação segura ou colaboração entre computadores.

O Outlook/Teams e links externos não são sincronizados. Abrir um link externo exige conexão à internet, mas o HUB em si não.

## Visão rápida na versão 0.23

Ao abrir um evento, a Visão rápida mostra **“O que fazer agora?”** com confirmações externas, tarefas internas e decisões da gestão. Use os atalhos para consultar as áreas, mesmo sem banco de dados. Os exemplos são fictícios; não significam reserva, presença real ou aprovação externa.

## Guia do Piloto (0.24)

Abra **Guia do Piloto** no menu principal para seguir um roteiro de apresentação conforme o perfil demonstrativo. Marque etapas manualmente, escreva dúvidas e baixe um relatório TXT local. Nada disso é enviado ao banco. Ao sair do perfil ou recarregar o arquivo, as marcações são descartadas.

## Retorno ao roteiro (0.25)

Ao abrir uma área pelo Guia do Piloto, a faixa **“Teste em andamento”** aparece acima do conteúdo. Use **Voltar ao guia** sem marcar ou **Marcar como testado e voltar** para registrar manualmente a etapa. Essas informações são temporárias e não são enviadas ao Supabase.

## Ajuste de segurança e usabilidade (0.26)

A opção **Restaurar demonstração** do Administrador agora limpa também o snapshot portátil, após confirmação, e impede que alterações de teste reapareçam ao abrir novamente o arquivo. Para conservar um teste, use primeiro o backup JSON local. O Guia do Piloto mantém a primeira observação digitada e alerta sobre seleção de evento na homologação conectada.
