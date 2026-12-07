# DCS HUB 0.26 — Correção do piloto e recuperação dos testes

Data: 07/12/2026

## O que mudou

**1. Homologação mais clara.** Antes, se o usuário clicasse em **Abrir Ficha do Gabinete** no Guia do Piloto sem selecionar um evento autorizado, o HUB o enviava à Gestão de eventos e ele perdia o contexto do roteiro. Agora permanece no **Guia do Piloto**, mostra um aviso acessível e move o foco para o seletor de eventos. Só navega para a ficha depois de uma escolha explícita.

**2. Anotações não se perdem no início do roteiro.** A inicialização de perfil passou a acontecer **antes** de aceitar a observação. O relatório TXT conserva o texto digitado mesmo quando a primeira interação do usuário é escrever uma dúvida.

**3. Limpeza verdadeira do modo offline.** Antes, "Restaurar demonstração" removia a chave do modo web, mas não eliminava o instantâneo da versão portátil. Agora, **após confirmação explícita**, a ação também chama `window.DCS_OFFLINE_STORAGE?.clear()` (quando disponível). Isso remove a chave local do pacote portátil e evita restaurar os dados após o reload. Não toca no Supabase nem em dados de outros dispositivos.

**4. Testes do pacote portátil atualizados.** A suíte legada contava 15 estilos e 26 scripts fixos. O Guia do Piloto acrescentou arquivos e essas contagens deixaram de ser verdade. Os testes agora verificam a relação entre módulos incorporados e elementos base, sem ficar quebrando a cada módulo novo. Um teste de sincronização antigo foi atualizado para conferir que a limpeza opcional está presente tanto no código-fonte quanto na cópia offline.

## Como conferir

- Abra o site público de demonstração e entre com uma conta fictícia.
- Em **Guia do Piloto**, registre uma dúvida e exporte o TXT; o texto deve aparecer.
- Abra uma etapa do roteiro e utilize **Voltar ao guia** ou **Marcar como testado e voltar**.
- Na versão offline, com perfil demonstrativo Administrador, use **Restaurar demonstração** somente depois de salvar backup do que quiser conservar. Confirme a limpeza e verifique que os eventos de teste antigos não reaparecem após recarregar.
- Na homologação, só selecione eventos de teste expressamente autorizados. Sem selecionar um, o aviso aparece na própria tela sem tirar o usuário do guia.

## Estado da validação

No commit anterior, os testes de navegador Chromium estavam aprovados, mas a CI registrava **4 falhas em 155 testes**: contagens do portátil, limpeza offline, campo de observações e sincronização do módulo. Esta versão inclui correções de código e testes de regressão específicos. Conferir o resultado do GitHub Actions **na execução desta versão** antes de considerar a CI aprovada.

O teste controlado de duas contas Supabase com edições simultâneas não será inventado: necessita duas contas editoras legitimamente autorizadas e um evento fictício destinado a homologação. A migração de concorrência da v0.22 não foi modificada nesta entrega.

## Próximo caminho

Depois de passar CI e Chromium, fazer um piloto assistido com um servidor DCS e um do Cerimonial, cada um com conta própria. Consolidar dificuldades registradas nos relatórios TXT e priorizar mudanças que diminuam os cliques e erros de preenchimento. Evitar usar eventos institucionais reais no teste.
