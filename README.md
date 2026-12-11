# DCS HUB — Central de Comunicação Social / Cerimonial (homologação)

Sistema web para agenda, eventos, checklist operacional, gestão de tarefas, equipes **DCS e Cerimonial**, documentos, matérias em formato editorial e administração de usuários.

## Correção 0.69.3 — Navegação do evento e Guia do Piloto

- Resumo compacto mantém as cinco abas principais e passa a ter atalhos visíveis para Resumo detalhado e Pendências. O Guia do Piloto abre o resumo detalhado, onde estão a orientação operacional e os controles de situação.
- Fonte e HTML portátil sincronizados. Testes legados atualizados para abrir explicitamente Mais recursos e validar a ficha compacta e o resumo detalhado. Não houve alteração no Supabase, permissões ou composição dos espaços.
- CI anterior: 220 testes unitários aprovados e um falhou; E2E anterior: três aprovados e seis falharam. Nova execução e publicação da homologação sujeitas à confirmação.

## Atualização 0.69.2 — Evento compacto e arquivos opcionais

- Resumo inicial com data, local, solicitante e responsável; abas principais Resumo, Pessoas e mesa, Arquivos, Execução, Tarefas. Recursos adicionais recolhidos. Checklist de preparação com linhas expansíveis, situação e resposta curta; 25 perguntas de sessão solene no JK e 23 nos demais espaços. Reaproveita respostas e revisão atômica existentes.
- Arquivos opcionais por evento: Script, Roteiro resumido, Nominatas, Prismas e Outros. DOC/DOCX, PPT/PPTX, XLS/XLSX, PDF, CSV e TXT, até 20 MB por arquivo. Bucket privado `dcs-event-files`, leitura por membros ativos; envio, substituição e remoção apenas pelo criador ou colaborador autorizado, com bloqueio de edição para evento encerrado/cancelado. Só criador autoriza/revoga. Permissões de outras áreas do evento permanecem inalteradas. Demonstração: anexos somente em memória da sessão.
- Migração `20261211213730_dcs_event_files_private.sql` aplicada. Bucket privado e sete políticas confirmados. Testes de lógica de permissões e ficha aprovados; sem par de usuários/eventos elegíveis para testar delegação real. Upload/download real e teste visual/CI completo ainda pendentes. Não armazenar documentos pessoais, placas ou arquivos sigilosos; não há varredura de malware integrada. Revisão institucional/TI necessária.

## Correção 0.69.1 — Mesa única nos demais espaços

- JK mantém duas mesas e Tribuna de Honra. Todos os demais plenários/auditórios têm uma única mesa principal; modelos de 5, 9 ou 15 lugares são sugestões editáveis, não capacidade física oficial.
- Configuração, inserção em massa, presidência, modelos e impressão respeitam mesa única. Ao adaptar composição antiga, lugares incompatíveis da mesa superior e da tribuna são removidos, seus ocupantes voltam à lista sem assento, e a mesa principal e os cadastros são preservados. Salvar confirma a adaptação; sem migração.
- Dezesseis verificações de lógica executadas. Dois testes legados do CI corrigidos para incluir dependências reais do motor. Validação visual e nova execução completa pendentes.

## Atualização 0.69.0 — Visualizador compartilhado por espaço

- Perfis próprios para JK, José Bonifácio, Tiradentes, Dom Pedro I, Teotônio Vilela, Franco Montoro e Paulo Kobayashi. Identidades conceituais, não reproduções arquitetônicas. JK mantém acabamento especial.
- Editor compartilhado, inclusive salvamento e impressão. Tribuna, configurações e modelo com tribuna exclusivos do JK. Pessoas da tribuna voltam à lista sem assento ao mudar para outro auditório. Sem alteração de esquema ou permissões.
- Doze verificações de lógica aprovadas; validação visual e CI/E2E completos sujeitos a confirmação.

## Atualização 0.68.8 — Impressão operacional do JK

- Prévia de impressão A4 paisagem com identificação do evento, local, horário de São Paulo, solicitante quando disponível, revisão salva ou indicação de rascunho, contagens, orientação e legenda de assentos. Mapa com códigos de lugar e relação completa de nomes, cargos, situação e presidência, incluindo pessoas sem assento. Pessoas retiradas do mapa não aparecem.
- Três modos: mapa e relação, somente mapa ou somente relação. Tabelas com cabeçalho repetido e quebra de página planejada. PDF pela impressão do navegador. Não altera a composição nem a nominata oficial; mapa conceitual sem escala.
- CI e E2E da 0.68.7 verificados como aprovados; dez verificações de lógica da impressão executadas. Validação física da paginação e impressão real ainda pendentes. Sem mudança no banco ou demais auditórios.

## Atualização 0.68.7 — Refinamento espacial do visualizador JK

- Mesas superior e inferior em linhas contínuas, tribuna em grade lateral de 17 assentos, área do público, cenário e legenda visual. Rolagem horizontal preserva a sequência dos lugares em telas pequenas; o zoom altera dimensões da interface, não medidas físicas. Vista da mesa inverte a orientação visual.
- Representação conceitual, sem escala ou alegação de fidelidade arquitetônica; validar disposição e medidas com referência oficial antes de reproduzir o espaço físico. Sem alterações na composição salva, cadastro oficial, Supabase ou outros auditórios.
- CI e E2E da 0.68.6 verificados como aprovados. Nove verificações de lógica da geometria aprovadas; validação visual da 0.68.7 pendente.

## Atualização 0.68.6 — Inclusão de autoridades em massa no JK

- Botão Colar lista, aceita duas colunas do Excel (tabulação) ou linhas separadas por ponto e vírgula/barra vertical. Cabeçalho opcional, prévia com contagem, identificação de duplicidades por nome e cargo e validação de campos antes de incluir.
- Destino à escolha: sem assento ou lugares livres de uma das três áreas. Não substitui ocupantes; excedentes permanecem sem assento. Uma inclusão em massa equivale a uma ação de desfazer. Limite de 200 pessoas manuais no mapa. Salvar composição mantém as inclusões no evento; cadastro oficial inalterado.
- Corrigido teste dos modelos rápidos que acessava constante lexical de um contexto isolado. Nove verificações de lógica realizadas; teste de interface e resultados da execução completa sujeitos a confirmação.

## Atualização 0.68.5 — Modelos rápidos de composição JK

- Quatro sugestões visuais editáveis: mesa compacta (5 inferiores), ampliada (9 inferiores), duas mesas (5 superiores/9 inferiores), com tribuna (5/9/17). São configurações de trabalho, não capacidade física oficial.
- Aplicar modelo preserva posições compatíveis, devolve ocupantes excedentes à lista sem assento mediante confirmação e mantém exclusões, nomes e cargos. Desfazer restaura a configuração anterior. Salvar usa a mesma composição por evento; sem migração.
- Corrigidas incompatibilidades de três testes antigos (estado vazio de reuniões, simulação de DOM e contagem de estilos da página portátil). Dez verificações de lógica realizadas. CI e teste visual da nova versão ainda sujeitos à confirmação.

## Atualização 0.68.4 — Área de edição ampliada do JK

- Tela cheia dentro da área do aplicativo, com comandos de composição, saída por botão ou Esc e formulários disponíveis. Zoom de 60% a 180%, reset em 100%, rolagem horizontal mantida em atualizações do mesmo mapa.
- Zoom e modo ampliado são estados da interface, não alteram a composição salva nem o banco. Demais auditórios permanecem inalterados. Teste visual em navegador e celular pendente.

## Correção 0.68.3 — Retirada de pessoas do visualizador JK

- Ações em cada cadeira: editar, desocupar (pessoa volta à lista) ou retirar do mapa; pessoa adicionada ao mapa pode ser excluída, participante oficial apenas ocultado e recuperável na seção Fora do mapa. Cadeiras vazias podem ser removidas; arrastar para a zona de retorno desocupa.
- Desfazer/refazer inclui retirada e recuperação. Exclusões são guardadas no próprio JSON da composição ao salvar, mantendo compatibilidade com layouts anteriores e sem mudança de esquema ou do cadastro oficial.
- Fonte e portátil sincronizados; dez verificações de lógica executadas; teste prático de mouse e toque ainda pendente. Fichas específicas de outros auditórios permanecem fora desta atualização.

## Atualização 0.68.2 — Composição JK salva por evento

- Salvar, carregar e imprimir o mapa conceitual (A4 paisagem / PDF pelo navegador). A homologação salva a composição no Supabase, sem alterar o cadastro oficial de participantes ou a ordem protocolar. A demonstração continua temporária.
- Migração `20261211142305_dcs_event_jk_plans.sql` **aplicada em 11/12/2026**. RLS, acesso anônimo bloqueado, revisão otimista na gravação e teste SQL reversível de inserção, atualização e conflito. Não reaplicar no projeto conectado.
- A interface bloqueia edição durante carga/gravação, preserva alterações locais em conflito e permite carregar a composição salva. Teste de duas sessões reais e impressão no navegador ainda pendentes.

## Correção 0.68.1 — Plenário Virtual JK: edição direta

- Adicionar nome e cargo na cadeira livre ou editar no lápis de cadeira ocupada; adicionar lugares por área e pessoas sem assento. Arrastar de cadeira para cadeira troca ocupantes; arrastar da lista coloca a pessoa no destino. Destaque visual e alternativa por toque.
- Nomes, cargos e posições editados no mapa são rascunhos da sessão, não modificam o cadastro oficial, a precedência ou os materiais. Desfazer e refazer contemplam edições locais. Nenhuma mudança no banco.
- Fonte e portátil sincronizados; testes de lógica adicionados. Validação de interação real com mouse e celular ainda pendente.

## Atualização 0.68 — Pesquisa global inteligente

- Pesquisa por múltiplos termos sem distinção de acentos, com prioridade por título e filtros por categoria. Atalho Ctrl/Cmd + K e botão de pesquisa no cabeçalho.
- Abre eventos, tarefas, reuniões, artigos, referências de documentos e diretório de autoridades filtrado. Acervo e autoridades ainda não carregados podem ser consultados explicitamente na própria pesquisa; somente registros acessíveis pela sessão.
- Sem novo endpoint ou alteração de banco, autenticação ou permissões; não pesquisa conteúdo de arquivos Microsoft. Fonte e portátil sincronizados. Testes de ranking incluídos; CI e navegador pendentes de validação completa.

## Atualização 0.67 — Central visual de reuniões

- Nova página Reuniões no menu e no Dashboard, com cartões por situação, pesquisa por título, evento e participantes e progresso das tarefas não canceladas.
- Pauta, ata e decisões ficam recolhidas até abrir o cartão. Links levam ao evento e à tarefa vinculada. Agendamento exige vínculo a evento ativo.
- Sem mudanças de banco, autenticação ou integrações externas. Fonte e HTML portátil atualizados, mantendo a adaptação de armazenamento offline. Validação completa de navegador pendente.

## Atualização 0.66 — Plenário Virtual JK operacional

- Perfis editores de eventos ativos podem montar um rascunho temporário do JK na homologação e na demonstração. Leitor e eventos encerrados continuam somente para consulta.
- Busca por nome/cargo, seleção em ambas as ordens (pessoa ou cadeira primeiro), ampliação mantida durante o desenho e configuração recolhível.
- Rascunhos em memória isolados por conta e descartados ao sair ou recarregar. Nenhuma posição é persistida no banco; não altera ordem protocolar, nominatas ou prismas. Layout e capacidade física precisam de conferência.
- Fonte e portátil sincronizados; verificações de lógica e sintaxe executadas, validação completa em navegador pendente.

## Atualização 0.65 — Linha do tempo visual

- Cinco etapas clicáveis na ficha do evento: solicitação, planejamento, preparação, execução e encerramento. Layout horizontal no computador e vertical no celular.
- Indicadores calculados com o status registrado e itens aplicáveis do checklist; não inferem reserva, presença, prontidão ou execução pelo horário. Cancelamento aparece em todas as etapas.
- Detalhes anteriores da preparação continuam disponíveis, recolhidos na Visão rápida. Sem alterações no banco ou nas permissões.
- Fonte e HTML portátil sincronizados, testes de regressão adicionados. Validação completa de CI e navegador pendente.

## Correção 0.64.1 — Avatar no perfil e no celular

- Editor de avatar disponível na demonstração e na homologação para usuários autenticados, com chave local por conta. Iniciais, avatar desenhado ou foto local; não sincroniza entre dispositivos e não envia fotos ao Supabase.
- Corrige a regra mobile que ocultava o avatar. Três botões de escolha, prévia e controles com áreas de toque maiores.
- Não muda autenticação, papéis, permissões nem menu. Evite fotos institucionais ou sensíveis, especialmente em navegadores compartilhados. Testes de isolamento e paridade adicionados; validação visual em dispositivo e login real pendente.

## Atualização 0.64 — Meu trabalho

- Dashboard prioriza tarefas pessoais, atrasos e alertas. Indicadores levam ao quadro filtrado.
- Título abre a tarefa; conclusão usa botão separado. A tarefa selecionada recebe foco e é trazida à área visível.
- Aviso de ambiente compacto, com identificação de dados fictícios/teste visível e detalhes recolhidos. Indicadores gerais abaixo do trabalho pessoal.
- Fonte e HTML portátil sincronizados; sem mudanças de banco ou permissões. Validação visual em navegador pendente.

## Atualização 0.63 — Dashboard acionável

- Os cinco indicadores abrem listas filtradas: eventos ativos de hoje, próximos sete dias, aprovações pendentes, tarefas abertas ou atrasadas.
- A navegação pelos indicadores limpa filtros anteriores de equipe, responsável e pesquisa que poderiam ocultar registros. O filtro aberto pode ser desativado na tela de tarefas; a lista de eventos tem opções de situação/período e Limpar filtros.
- Aplica-se à fonte principal e ao HTML portátil; o workflow existente gera a homologação. Nenhuma mudança no banco, permissões ou integrações Microsoft.
- Testes de regressão incluídos em `tests/dashboard-shortcuts-063.test.js`; validação completa de CI e navegador depende da execução dos workflows.


## Ciclo 0.34–0.38

Operações do dia, pesquisa de eventos, produtividade por equipe e relatórios CSV. A 0.38 adiciona testes de regressão e correções de navegação e atualização de relatórios. Recursos usam os dados acessíveis da sessão; não representam integração Microsoft, avaliação individual ou relatório oficial. [Critérios de lançamento](docs/ESTABILIDADE_038.md).

## Executar no computador sem banco de dados

Baixe o **[index.html portátil (arquivo único)](offline/index.html)**. Esta cópia é formada pela demonstração já existente, com CSS e JavaScript incorporados no mesmo HTML. Pode ser aberta com clique duplo no Chrome/Edge, sem internet, Node, Vite ou Supabase.

Acesso de apresentação: `admin@demo.dcs-hub.invalid` · `DCSdemo2026!`. O modo portátil guarda os principais registros somente no armazenamento local do navegador, sujeito às limitações de `file://`. Não é ambiente com autenticação institucional nem adequado a informações reais ou sigilosas. Veja [instruções completas](offline/LEIA-ME.md).

## Acessos

- **[Demonstração pública](https://lcoutinhoss.github.io/DCS-HUB/):** dados e senhas fictícios apenas no navegador. Use para conhecer a interface; não insira dados reais.
- **[Homologação com login Supabase](https://lcoutinhoss.github.io/DCS-HUB/homologacao/):** usa as contas já existentes do Supabase do **Autoridades SP**, mas tem **permissões, registros e tabelas próprias**. O primeiro administrador do HUB deve ser um administrador já autorizado no Autoridades SP; as demais contas aguardam aprovação. Inicialmente use apenas dados fictícios.

## Status — 19 de novembro de 2026

As migrações 001–015 foram **aplicadas e verificadas** no projeto Supabase existente `BUSCA AUTORIDADE`. O Autoridades SP preservou 150 registros de autoridades e 6 perfis; o HUB começou com 20 espaços ALESP e **nenhum evento criado automaticamente**. As tabelas DCS usam RLS.

O cadastro de **94 deputados estaduais** da aplicação Autoridades SP é consultado pela função restrita `dcs_list_authorities`, usada também pela área **Autoridades SP**. Ela respeita as regras de mascaramento existentes e não duplica nem edita a tabela original. Novos solicitantes (órgãos, setores, outros) são armazenados em `public.event_requesters`. O evento registra o vínculo à fonte e o nome de referência na data do cadastro.

> **Atenção:** a validação automatizada de SQL, permissões e frontend não substitui testes com duas contas reais e revisão da TI. E-mail, Outlook, Planner, SSO institucional e reserva automática de espaços **não estão integrados**. A homologação é acessível pela internet e requer login, não sendo um ambiente aprovado para informações confidenciais.


**Correção de acesso — 19/11/2026:** no Autoridades SP, a tabela `public.autoridades` tem RLS de leitura, mas não concede `SELECT` direto ao papel `authenticated`. Isso causava `permission denied for table autoridades` na homologação. A migração **008** instalou a função `dcs_list_authorities`, restrita a membros ativos do HUB, que reutiliza `consultar_autoridades_seguras()` e devolve somente campos públicos/autorizados. A UI de **Autoridades SP** e o seletor de **Solicitantes** passaram a usar essa função. Os testes com perfil ativo retornaram 150 registros (94 deputados); sem perfil DCS, zero. Nenhuma permissão da tabela original foi modificada.

## Atualização 0.32 — Redesign das páginas internas

- Cabeçalhos institucionais em azul-marinho e dourado no Dashboard, Agenda, Eventos e Tarefas.
- Agenda com células e destaque do dia atual refinados; quadro de tarefas com cores por coluna e contadores.
- Cartões de eventos com categoria, situação e progresso do checklist separados, além de estado vazio.
- Abas do evento com maior área de toque. Ajustes responsivos e versão portátil sincronizados.
- Nenhuma mudança de banco, autorização, fluxo de tarefas ou autenticação. Testes automatizados e revisão visual ainda necessários.

## Atualização 0.31 — Identidade visual e perfil demonstrativo

- Mescla a identidade azul-marinho/dourada do HTML de referência com a base 0.30: menu, cartões, sombras, botões e indicadores.
- Avatar personalizável e foto local somente em contas demonstrativas; nenhuma imagem é enviada ao banco.
- No portátil, indicador de salvamento local e detecção de revisão divergente entre abas. Não é uma garantia transacional entre abas nem confirmação de gravação Supabase.
- Mantém Primeiros passos, Guia do Piloto, alertas, validações e demais módulos existentes.
- Nenhuma alteração de autenticação real, permissões ou dados institucionais. Testes completos e verificação visual pendentes.

## Atualização 0.30 — Preparação da apresentação institucional

- Nova página Primeiros passos, no menu e no acesso rápido, com roteiro de agenda, eventos, tarefas e Guia do Piloto.
- Aviso de ambiente no Dashboard diferencia demonstração fictícia de homologação com login.
- Página explica recursos disponíveis para teste, limites de acesso e integrações Microsoft ainda indisponíveis.
- Nenhuma alteração no Supabase ou nas permissões. A versão 1.0 institucional depende da homologação colaborativa e revisão da TI.
- [Roteiro de apresentação e critérios de lançamento](docs/APRESENTACAO_030.md).

## Atualização 0.29 — Formulários e uso no celular

- Janelas de formulário têm altura limitada e rolagem interna, inclusive em telas pequenas.
- Campos de formulário móvel usam fonte de 16px, áreas de texto maiores e botões com área de toque mínima de 44px.
- Foco inicial ignora campos ocultos e desabilitados e evita rolagem involuntária quando suportado.
- Envio de tarefa e reagendamento revalidam o perfil Leitor na interface; título em branco ou só com espaços é recusado, e reagendamento de evento indisponível mostra aviso.
- Mesmas alterações no HTML portátil. Nenhuma alteração no Supabase ou nas políticas de acesso. A autorização real permanece responsabilidade do backend.
- Revisão visual em dispositivo móvel e execução completa de CI ainda necessárias.

## Atualização 0.28 — Notificações e alertas de trabalho

- Atalho no Dashboard para a central já existente; mensagens recebidas continuam separadas dos alertas calculados.
- Alertas pessoais ordenados por urgência: prazo vencido, prazo próximo e aceite pendente. Gestores mantêm alertas de confirmação.
- Filtro de equipe DCS/Cerimonial aplica-se somente aos alertas com equipe registrada; Todas também inclui registros sem equipe.
- Abrir uma tarefa pelo aviso remove filtros que poderiam ocultá-la. A abertura da central restaura os filtros.
- Alterações também no HTML portátil. Sem alteração do banco, permissões ou integração Microsoft. Não representa notificações em tempo real de alterações de eventos.
- Homologação colaborativa 0.27: [protocolo](docs/HOMOLOGACAO_COLABORATIVA_027.md), ainda depende de contas autorizadas.

## Atualização 0.26 — Correções do piloto e testes offline

- Na homologação, tentar abrir uma ficha **sem escolher um evento de teste** agora mantém o usuário no Guia do Piloto, mostra um aviso e direciona o foco para o seletor. Não abre automaticamente eventos institucionais.
- O campo de observações inicializa o perfil antes de salvar o texto, evitando perder a primeira anotação do teste.
- **Restaurar demonstração** agora limpa também o armazenamento do `index.html` portátil, após confirmação, impedindo que os registros fictícios reapareçam ao recarregar.
- Testes de regressão cobrem essas situações e a sincronização offline; atualizamos as verificações antigas que contavam quantidades fixas de módulos CSS e JS.
- Nenhuma migração, novo usuário ou alteração de registros no Supabase ou Autoridades SP.

[Detalhes técnicos e roteiro da versão 0.26](docs/CORRECOES_PILOTO_026.md).

## Atualização 0.25 — Retorno rápido ao Guia do Piloto

- Após abrir uma tela pelo Guia, aparece uma faixa com **“Teste em andamento”** e dois botões: **Voltar ao guia** (não marca) e **Marcar como testado e voltar** (marca somente após clique).
- A faixa mantém o contexto ao consultar agenda, ficha, checklist, tarefas e áreas administrativas; é ocultada ao retornar ao Guia, sair da sessão ou trocar de perfil.
- Sem alterações no Supabase, sem criação de contas nem inclusão de dados reais. O relatório TXT manual permanece disponível.
- Testes unitários cobrem retorno, marcação, isolamento de sessão e sincronização com a versão portátil; suíte Playwright do Guia ampliada.

[Plano do piloto controlado e teste de duas contas ainda pendente](docs/PILOTO_RETORNO_025.md).

## Atualização 0.24 — Guia do Piloto com roteiro por perfil

- Nova tela **Guia do Piloto** no menu e no **Acesso rápido** do Dashboard, com passos distintos para Administrador, Gestor, DCS, Cerimonial e Leitor.
- Cada passo tem um atalho para uma tela existente e uma marcação **manual de testado**. O guia não cria eventos nem modifica o status das atividades.
- Campo **O que ficou confuso?** e exportação de relatório TXT local, sem gravar comentários no Supabase. A marcação e o texto são descartados ao encerrar a sessão ou recarregar.
- Na homologação, é necessário **escolher manualmente um evento autorizado para testes**, evitando abrir automaticamente uma atividade real.
- Integração com a demonstração, a homologação e o `offline/index.html`; reset da sessão inclui o guia. Testes unitários e novos testes Chromium.

[Documentação e roteiro de validação da versão 0.24](docs/GUIA_PILOTO_024.md).

## Atualização 0.23 — Orientação de próximos passos para o piloto

- A **Visão rápida** de cada evento mostra **“O que fazer agora?”**, com três blocos fáceis de consultar: **Aguardando confirmação**, **Ação da equipe** e **Decisão da gestão**.
- O painel identifica uma prioridade inicial e oferece atalhos para **Ficha do Gabinete, Participantes, Tarefas, Execução e situação do evento**, evitando que o servidor procure o caminho no menu.
- Quantidades derivadas de respostas, presenças, tarefas, checklist e status já registrados. Não cria dados, não interpreta reserva de espaço como confirmada e **não declara o evento pronto**.
- Continua disponível para perfil Leitor (somente consulta), funciona no celular e foi incorporado ao `offline/index.html`.
- Inclui testes unitários e um novo cenário Playwright para percorrer os atalhos.

[Guia de uso, critérios de aceite e roteiro do piloto](docs/PILOTO_023.md).

## Atualização 0.22 — Controle transacional de edições do Gabinete

- Migração SQL versionada **018** **aplicada ao Supabase em 07/12/2026**. O RPC `dcs_save_event_briefing_atomic` valida a revisão e grava **na mesma transação**, serializando alterações da ficha.
- O backend não usa mais o RPC antigo, cuja permissão de execução foi **revogada** para usuários autenticados. Conflitos mostram aviso sem descartar o rascunho.
- Se a migração ainda não estiver disponível, o sistema **bloqueia o envio** em vez de fazer uma gravação insegura. Demonstração offline permanece local e independente.
- **Estado verificado em 07/12/2026:** projeto Supabase **ACTIVE_HEALTHY**; migração 018 registrada; permissões dos dois RPCs verificadas; ensaio SQL reversível de criação, atualização, conflito, autorização e histórico **aprovado**. O teste de duas sessões reais no navegador continua pendente.
- Nenhum dado do Autoridades SP foi modificado: **150 registros de autoridades, 6 usuários Auth, 2 eventos DCS e 1 resposta de gabinete**, antes e depois da migração e do ensaio com rollback.

[Guia técnico, ativação segura e testes pendentes](docs/BRIEFING_ATOMICO_022.md).

## Atualização 0.21 — Testes de navegador e revisão preventiva das respostas

- A lista de **Gestão de eventos** mostra primeiro as atividades ativas e deixa as concluídas ao final, evitando que a equipe abra um evento já encerrado por engano.
- **Testes E2E reais com Playwright/Chromium** em um workflow próprio: login demonstrativo, navegação entre abas, rascunho e salvamento da ficha, criação → confirmação → checklist → conclusão e perfil Leitor. Testes **somente com dados fictícios**, sem chamadas ao banco real.
- Cada resposta da ficha do gabinete informa a revisão (`updated_at`) recebida. Antes do salvamento no Supabase, o frontend reconsulta a revisão atual e informa ao servidor se foi modificada por outro integrante.
- Em caso de divergência, o aplicativo interrompe o envio e mostra um aviso no formulário, preservando o texto digitado para que o servidor copie e compare com a versão mais recente.
- **Limitação importante:** a comparação é **preventiva, não atômica**. Ainda existe uma janela de concorrência entre a leitura e o RPC existente; a proteção total exige atualização controlada da função SQL e testes com dois usuários reais.
- A versão `offline/index.html` incorpora o aviso visual e continua independente de banco de dados.

[Plano de testes e limites da versão 0.21](docs/TESTES_CICLO_021.md).

## Atualização 0.20 — Estabilidade de formulários e sessões

- Corrige um problema na restauração de formulários: campos antigos não substituem automaticamente valores retornados pelo banco após um salvamento.
- Preserva somente rascunhos **realmente editados**, inclusive em várias perguntas; respostas do gabinete são identificadas por evento + pergunta, mesmo se o formulário mudar de posição.
- Confirma o salvamento do gabinete antes de limpar o estado editado, mantendo eventuais alterações posteriores ao envio.
- Ao sair, limpa o contexto visual da sessão anterior. Preserva rolagem, foco e detalhes expandidos na mesma aba.
- Atualiza também o `offline/index.html`, sem novas tabelas ou migrações.

[Relatório técnico e critérios de teste da versão 0.20](docs/ESTABILIDADE_020.md).

## Atualização 0.19 — Central de Pendências do Evento

- Nova aba **Pendências** em **Gestão de eventos**, com botão **Ver pendências** no cabeçalho de cada evento.
- Cinco seções: respostas do gabinete sem confirmação, convidados e autoridades a confirmar (incluindo informações essenciais de mesa), tarefas atrasadas, checklist aberto e documentos já criados que aguardam revisão.
- Indicadores, resumo de até seis itens por seção e acesso direto à aba onde cada pendência pode ser resolvida. **Atualizar pendências** consulta novamente os dados existentes.
- Documentos não iniciados e pessoas não cadastradas **não** são classificados automaticamente como pendências obrigatórias; eventos concluídos e cancelados continuam consultivos.
- Mantém correção de navegação estável e permissões existentes. **Nenhuma mudança no Supabase ou no Autoridades SP**.

[Manual e roteiro de apresentação da versão 0.19](docs/CENTRAL_PENDENCIAS_019.md).

## Correção 0.17.1 — Navegação estável durante preenchimento

- Correção urgente de usabilidade: o HUB agora preserva **rolagem vertical e horizontal** após atualizar a mesma aba.
- A **Ficha do Gabinete** mantém os grupos `<details>` abertos/fechados após salvar respostas. Os grupos têm identificadores estáveis por seção.
- Ao atualizar informações de fundo enquanto um campo está em foco, o HUB tenta preservar o texto ainda digitado e o foco na mesma caixa — sem transformar isso em salvamento automático.
- Abas e eventos distintos mantêm suas posições separadas, em vez de reaproveitar a rolagem de outra tela.
- Ao fechar formulários, o foco retorna sem forçar a área principal ao topo.
- Não há mudanças de permissão, tabelas Supabase ou modelo de dados. Testes de regressão cobrem os cenários de apresentação.

## Atualização 0.18 — Painel de Controle da Agenda

- **Nova página "Controle da agenda" no menu** e **resumo no Dashboard**, com contagem rápida de pontos de atenção.
- **Fila visual:** eventos confirmados sem importação declarada, importações desatualizadas após mudanças e cancelados com possível pendência no Outlook; inclui conferidos e aguardando aprovação.
- **Busca e filtros** por situação e próximos 30 dias. O botão **Abrir evento** leva à aba **Outlook / Teams** do compromisso escolhido.
- **Estabilidade:** filtros preservam a rolagem, aproveitando a correção v0.17.1.
- **Segurança:** consulta somente os registros do HUB, sem Graph/Teams conectado, sem alteração do banco e sem tocar na base Autoridades SP. "Conferido" continua sendo uma declaração manual, não uma confirmação Microsoft.

Veja [Guia de apresentação e uso do Controle da Agenda 0.18](docs/CONTROLE_AGENDA_018.md).

## Atualização 0.17 — Controle compartilhado de importação manual

- Na aba **Outlook / Teams**, cada evento exibe **Importação ainda não registrada**, **Importação manual declarada**, **Evento alterado desde a declaração**, ou **Evento cancelado — conferir exclusão no Outlook**.
- Servidores podem registrar, com confirmação expressa, que **importaram manualmente** um evento no Outlook; o download do arquivo sozinho não marca o evento. A equipe visualiza data, responsável e calendário informado (opcional).
- O banco compara título, data, horário e local da versão declarada com o evento atual. Reagendamentos e outras mudanças relevantes exigem conferência e novo registro. O botão **Atualizar situação** consulta o banco de outra conta.
- A migração **017** adiciona tabela com RLS de leitura, gravação restrita via RPC, verificação de versão e trilha de auditoria. Não altera Autoridades SP.
- **Importante:** isto não comprova importação no Outlook nem envia, edita ou remove eventos no Microsoft 365. A operação é registrada como **declaração manual de um servidor**.

Veja [Guia de controle manual de agenda 0.17](docs/CALENDARIO_CONTROLE_017.md).

## Atualização 0.16 — Ponte com calendário Outlook / Teams (importação .ics)

- **Gestão de eventos → Outlook / Teams:** nova aba com título, data, horário e local, permitindo baixar um evento confirmado ou concluído como arquivo `.ics`.
- **Agenda integrada → Exportar .ics:** agora baixa de verdade o arquivo com os eventos elegíveis, sem exigir cópia manual de código.
- **Segurança:** não exporta briefing, contatos, convidados ou tarefas; eventos pendentes e cancelados ficam de fora. Os arquivos usam fusos UTC interoperáveis, identificador estável, escaping e dobra RFC 5545.
- **Limite explícito:** importar `.ics` não sincroniza atualizações, não gera reunião Teams e não reserva o espaço. A criação direta via Graph depende do calendário autorizado e do registro/consentimento do aplicativo pela TI.
- Sem alterações de banco na versão 0.16. Autoridades SP preservado.

Veja [Guia Outlook / Teams 0.16](docs/OUTLOOK_CALENDARIO_016.md).

## Atualização 0.15 — Reorganização visual da mesa

- A aba **Pessoas e mesa** permite reordenar os integrantes por arraste, botões e teclado. A prévia pode ser descartada ou salva.
- O banco salva a nova sequência de forma atômica pela RPC `dcs_reorder_event_mesa`, detecta edições de outra conta e registra antes/depois no histórico.
- Nominatas e prismas passam a refletir a nova ordem; materiais aprovados anteriormente exigem nova revisão após alteração dos participantes.
- A precedência continua sendo definida pelo Cerimonial. O Autoridades SP permanece inalterado.

Veja [Guia de reordenação da mesa 0.15](docs/MESA_ORDEM_015.md).

## Atualização 0.14 — Nominatas Word e prismas PowerPoint

- **Pessoas e mesa** agora tem tratamento/título, ordem protocolar manual e indicação de quem a pessoa representa. O quadro **Ordem da mesa** reúne essas informações e sinaliza o que falta confirmar.
- **Nominata Word (.docx)** gerada com nomes, cargos, tratamentos, saudações e representações. A precedência não é inventada pelo sistema.
- **Prismas PowerPoint (.pptx)** editáveis: uma folha vertical por pessoa confirmada da mesa, com duas faces e a superior invertida para dobra, inspirada no modelo recebido.
- **Aprovação obrigatória:** somente Cerimonial/Gestor/Administrador valida a versão. A API bloqueia mesa incompleta, ordens repetidas, cargo/tratamento ausente, versão antiga e prismas divergentes da lista confirmada.
- Os **arquivos originais e o brasão institucional não foram publicados** no GitHub público; os formatos precisam de validação visual de impressão com o Cerimonial.
- Migrações **014 e 015 aplicadas**, mantendo o Autoridades SP inalterado. Testes SQL são transacionais com rollback, sem deixar dados fictícios.

Leia o [manual de nominatas e prismas 0.14](docs/NOMINATAS_PRISMAS_014.md).

## Atualização 0.13 — Roteiro e Resumo da Reunião em Word

- Na aba **Materiais para impressão** do evento, o HUB agora prepara dois documentos a partir dos dados: **Roteiro** (sequência da cerimônia) e **Resumo da reunião** (decisões, pendências e providências).
- São **minutas editáveis por trecho**. O editor pode corrigir, adicionar, remover ou mover trechos e salvar uma versão de rascunho no banco.
- **Revisão controlada:** apenas Servidor Cerimonial, Gestor ou Administrador autoriza a exportação. O HUB registra identidade, data e versão; cada novo rascunho exige nova revisão.
- **Word (.docx) editável:** gerado no navegador apenas da versão aprovada pelo servidor. Alterações no evento, briefing, participantes ou reuniões depois da revisão exigem nova aprovação.
- Os horários intermediários, a mesa e a presença de autoridades **não são inventados**: quando faltam informações, o documento mostra **A CONFIRMAR**.
- A exportação é produzida sem CDN e sem enviar conteúdos a conversores externos. **Não publica os modelos originais da ALESP** e não representa assinatura digital.
- Migrações **012 e 013** já aplicadas; os testes de permissões e revisão foram realizados em transações revertidas, preservando Autoridades SP e eventos existentes.

Nominatas em Word e prismas em PowerPoint estão disponíveis na versão 0.14, com conferência obrigatória. Integração com SharePoint e calendário Outlook/Teams ainda não foi ativada. Veja o [Guia do gerador Word (0.13)](docs/GERADOR_DOCUMENTOS_013.md).

## Atualização 0.12 — Visão rápida e teste com perfil Servidor

- A primeira aba de cada evento agora é **Visão rápida**: solicitante, data/local, decisões confirmadas, pendências para retorno do gabinete, mesa/homenageados, reuniões e tarefas com prazo.
- Os resumos são calculados das respostas e participantes existentes. **Sem resposta não significa confirmado**: o HUB diferencia informação registrada, aguardando confirmação e ausente.
- Acesso **Copiar resumo** para compartilhar a síntese e **Atualizar** para consultar respostas gravadas por outras contas.
- Os cinco documentos fornecidos (dois roteiros, resumo de reunião, modelo de nominatas e modelo de prismas) foram analisados como fluxos; **não foram publicados no GitHub**. A visão rápida indica onde consultar seus dados de origem; a geração de Roteiro e Resumo da Reunião está disponível na versão 0.13; nominatas e prismas ainda são futuros.
- **Acesso demonstrativo de Servidor DCS** na demonstração pública: `usuario@demo.dcs-hub.invalid` · `DCSdemo2026!`. Fictício, sem banco real. Homologação real só com convite no Supabase Auth e ativação administrativa.
- Mantidas as tabelas atuais sem nova migração ou exclusão dos dados existentes.

Ver [Guia da Visão rápida e acesso comum (0.12)](docs/VISAO_RAPIDA_012.md).

## Atualização 0.11 — Ficha do Gabinete, mesa e checklist por fases

- **Ficha do Gabinete:** perguntas extraídas e adaptadas dos cinco checklists ALESP, agrupadas por assunto, com respostas, situação, autor/data e filtro de pendências. Cada resposta fica no banco e pode ser consultada por outras contas do HUB.
- **Pessoas e mesa:** nomes, cargos, instituições, participação no evento e confirmação de presença; vínculo opcional ao Diretório de Autoridades SP, sem editar a base original.
- **Execução:** checklist agrupado por fase com filtros Pendentes/Todos/Concluídos e progresso visível, sem despejar 73 itens no painel lateral.
- **Cadastro de eventos:** eliminado o campo ambíguo "Pessoas/autoridades principais". Primeiro escolha o **Solicitante** e depois preencha convidados e mesa na área do evento.
- **Segurança e colaboração:** a migração **011** cria tabelas próprias para respostas e participantes com RLS. Usuários ativos consultam; editores atualizam; leitores não editam; eventos encerrados ficam somente para consulta. Alterações são registradas no histórico.
- O evento já existente foi preservado. Testes transacionais entre identidades distintas passaram, revertendo todos os dados fictícios.

Ver [Guia da ficha do gabinete e participantes](docs/GABINETE_011.md), incluindo roteiro de teste com outras contas.

## Atualização 0.10 — Aceite, comentários e alerta de prazos

- **Aceitar tarefa:** responsável confirma o recebimento com data/hora registradas. A nova pessoa deverá aceitar novamente se houver redistribuição.
- **Comentários:** conversa de trabalho vinculada a cada tarefa, acessível somente pelo criador, responsável e gestores, com autoria, data e aviso interno de nova mensagem.
- **Atrasos:** destaque nos cartões, filtro Atrasadas no Kanban e indicador no Dashboard; aviso de vencimento hoje ou amanhã.
- **Lembretes internos automáticos durante sessão autenticada:** alerta diário por tarefa vencendo amanhã, hoje ou atrasada, sem duplicações; não é e-mail, Teams, push nem processamento enquanto todos estão desconectados.
- **Segurança:** RLS específica de comentários, aceite apenas pelo responsável, notificações somente aos participantes e RPCs protegidas.
- Banco recebeu a **migração 010**; simulação com dois usuários validou aceite, bloqueio de comentário indevido, aviso ao criador, lembrete único e reset de aceite após reatribuição; todos os dados fictícios foram revertidos.

A **integração de eventos com o calendário Microsoft Teams/Outlook** é a próxima fase. Dependerá de escolher o calendário institucional, registrar o aplicativo no Microsoft Entra ID e obter autorização de permissões junto à TI. Veja [Manual de colaboração 0.10](docs/COLABORACAO_10.md).

## Atualização 0.9 — Colaboração operacional

- **Reuniões preparatórias vinculadas aos eventos**, com calendário, participantes, pauta, ata, decisões e histórico.
- **Tarefas de encaminhamento ligadas à reunião de origem**, com equipe, responsável individual, prioridade e prazo.
- **Avisos dentro do HUB** para quem recebe tarefa e também para seu criador quando o responsável atualiza o andamento; o sino tem botão **Ver tarefa**.
- **Minhas tarefas** e **Ver reunião** para navegar rapidamente dos encaminhamentos ao trabalho.
- **Concluir checklist agora funciona no banco**, sincronizando o cartão de tarefa quando houver vínculo.
- **Permissões mais seguras:** alterações de tarefas e checklist agora passam por RPCs com verificação de identidade, papel e responsabilidade; não existe mais atualização direta livre desses campos via Data API.
- Banco já recebeu **migração 009**; teste transacional com dois usuários simulados passou e foi revertido sem deixar registros fictícios.

O e-mail/Teams/Outlook e a colaboração via dois navegadores reais ainda exigem homologação com integrantes da equipe. Leia [Manual de colaboração 0.9](docs/COLABORACAO_09.md).

## Recursos

| Recurso | Demonstração | Homologação Supabase |
| --- | --- | --- |
| Login | Contas fictícias públicas | E-mail/senha real, perfil DCS inativo até aprovação |
| Autoridades | Relação fictícia inicial | Consulta à tabela original `public.autoridades` |
| Solicitantes | Busca, inclusão e edição fictícias | Deputados da base Autoridades SP + outros solicitantes administráveis |
| Agenda, eventos e reuniões | Temporários | Persistidos no banco e compartilhados |
| Espaços ALESP | 20 opções iniciais | Catálogo no banco e edição por administrador |
| Checklists | Modelos de cinco planilhas ALESP | Checklist persistente, fases e delegação para usuários ativos |
| Tarefas/notificações | Simulação na mesma aba | Tarefas por UUID e aviso interno por usuário (sem e-mail) |
| Equipes | DCS e Cerimonial fictícios | Perfis e vínculos por equipe |
| Wiki DCS | Matérias, capa, fotos e versões fictícias | Artigos no banco; fotos em bucket privado |
| Administração | Perfis fictícios | Admin libera perfis DCS sem mudar permissões do Autoridades SP |

A seleção de um espaço da ALESP **não é uma reserva** e a confirmação de um evento no HUB não substitui autorização institucional.

## Estrutura e implantação

- `index.html` e `demo.html` — aplicações e interface pública.
- `src/boot.js` — inicia login real apenas com `VITE_DCS_MODE=homologacao`, sem fallback para contas fictícias.
- `src/backend.js`, `src/model.js` — cliente Supabase, eventos, tarefas, Auth, administração.
- `src/requesters.js`, `src/venues.js`, `src/teams.js`, `src/eventflow.js`, `src/checklist-models.js` — fluxos operacionais.
- `src/knowledge.js`, `src/admin.js` — revista interna, documentos e perfis.
- `supabase/migrations/202611180001_*.sql` a `202611180007_*.sql` — **já aplicadas**, não executar novamente.
- `supabase/migrations/202611190008_dcs_authorities_bridge.sql` — **já aplicada**; consulta protegida para o HUB, sem conceder SELECT direto à tabela original.
- `supabase/migrations/202611190009_collaboration_meetings_tasks.sql` — **já aplicada**; reuniões e execução segura de tarefas/checklist.
- `supabase/migrations/202611190010_task_collaboration.sql` — **já aplicada**; aceite, comentários e lembrete diário protegido.
- `supabase/migrations/202611190011_gabinete_briefing_participants.sql` — **já aplicada**; registro compartilhado das respostas do gabinete e composição da mesa.
- `supabase/migrations/202611190012_event_materials_review.sql` e `202611190013_material_blocks_validation.sql` — **já aplicadas**; rascunhos Word, aprovação e validação do documento.
- `supabase/migrations/202611190014_protocol_materials.sql` e `202611190015_prismas_consistency.sql` — **já aplicadas**; ordem de mesa e validação dos prismas por participante.
- `.github/workflows/build-homologacao.yml` — compila o login real com **chave publicável**, publica exclusivamente o caminho `/homologacao/`; o site raiz continua sendo demonstração.
- `.github/workflows/ci.yml` — testes e build.

## Segurança e boas práticas

O projeto usa o **mesmo Supabase e Auth** do Autoridades SP, com isolamento **lógico**, não físico. Não foram alterados `public.autoridades`, `public.perfis_usuarios`, regras existentes ou o gatilho de novos usuários do Autoridades SP. O login permite autenticação pela conta existente; acesso ao HUB exige perfil próprio em `public.profiles`. A chave publishable pode estar no frontend, mas **nunca** divulgar chaves secretas nem senhas.

Os Supabase Advisors identificaram avisos anteriores de funções `SECURITY DEFINER` públicas no Autoridades SP e outros pontos de segurança. Eles precisam ser revisados em conjunto, sem mudanças bruscas que interrompam a aplicação existente. Antes de dados institucionais, validar também políticas de retenção, LGPD, auditoria, aprovação TI e alternativas de SSO/MFA.

**Leia também:**
- [Nominatas e prismas (0.14)](docs/NOMINATAS_PRISMAS_014.md)
- [Gerador Word, revisão Cerimonial e exportação (0.13)](docs/GERADOR_DOCUMENTOS_013.md)
- [Visão rápida e perfil Servidor (0.12)](docs/VISAO_RAPIDA_012.md)
- [Ficha do Gabinete, pessoas e mesa (0.11)](docs/GABINETE_011.md)
- [Aceite, comentários e lembretes (0.10)](docs/COLABORACAO_10.md)
- [Fluxo colaborativo de reuniões e tarefas (0.9)](docs/COLABORACAO_09.md)
- [Banco compartilhado e primeiro login](docs/BANCO_COMPARTILHADO.md)
- [Guia dos eventos e checklists](docs/OPERACOES_08.md)
- [Manual de Administração](docs/ADMINISTRACAO.md)
- [Acesso demonstrativo](docs/ACESSO_PROTOTIPO.md)
