# DCS HUB — Protocolo de homologação colaborativa 0.27

## Estado de entrada

Commit 718eca82f84611db47190b49b5821b3a0984c646: CI, E2E Chromium e geração da homologação concluídos com success, conferidos no GitHub Actions. Isso não comprova concorrência de duas sessões reais.

## Preparação (administrador autorizado)

- Obter duas contas editoras individuais, uma DCS e outra Cerimonial, com autorização institucional e permissões adequadas.
- Usar dois perfis de navegador independentes (não duas abas com a mesma sessão).
- Criar ou selecionar exclusivamente um evento fictício autorizado, identificado por PILOTO-027 e sem dados pessoais reais.
- Registrar o identificador do evento e os perfis utilizados, sem senhas, tokens ou dados pessoais no relatório.
- Conferir as regras de acesso vigentes antes de realizar qualquer escrita. Não alterar permissões para fazer um teste passar.

## Matriz de execução

| ID | Ação | Resultado esperado |
| --- | --- | --- |
| C01 | A e B abrem a agenda e localizam o evento fictício autorizado | Ambos visualizam título, data e local coerentes com suas permissões |
| C02 | A consulta tarefas e B consulta checklist | Responsáveis, prazos e estado são exibidos conforme acesso |
| C03 | A altera uma tarefa de teste que tem permissão para editar; B atualiza a tela | B observa o novo estado se autorizado; nenhum outro evento é alterado |
| C04 | A e B abrem a mesma resposta existente da ficha; A salva e B tenta salvar a revisão antiga | A grava; B recebe conflito; texto de B permanece disponível |
| C05 | B copia o rascunho, atualiza, compara e salva conscientemente | Nova revisão aceita, sem perda silenciosa |
| C06 | A e B abrem uma pergunta sem resposta; A cria e B tenta criar com revisão antiga | Apenas uma criação inicial aceita; B recebe conflito |
| C07 | Conferir histórico de C04–C06 | Somente escritas aceitas constam do histórico |
| C08 | Perfil Leitor autorizado consulta a ficha e tenta editar pela interface | Interface não oferece ação de escrita; verificação de autorização no backend por teste controlado separado |
| C09 | A encerra sessão e entra com outro perfil autorizado | Contexto e observações do perfil anterior não são reaproveitados |
| C10 | Cada servidor utiliza Guia do Piloto e exporta TXT | Relatórios separados, com observações e etapas marcadas conscientemente |

Para C04 e C06, usar textos fictícios distintos e reconhecíveis, por exemplo PILOTO-A e PILOTO-B. Confirmar persistência após atualização da tela. Se o aviso de conflito não aparecer ou houver perda de rascunho, interromper o cenário e registrar falha. Não repetir em evento real.

## Registro de evidência

Copiar uma linha por teste: ID | data/hora | perfil A/B | resultado (APROVADO/FALHOU/BLOQUEADO/NÃO EXECUTADO) | evidência sem informação pessoal | problema observado.

Nenhum teste é aprovado por inferência a partir da CI. Para C08, se não houver perfil Leitor autorizado, marcar BLOQUEADO; não promover ou rebaixar contas institucionais para o ensaio.

## Critérios de saída

- C01–C10 executados e aprovados, ou exceção formalmente registrada; conflitos C04/C06 e autorização C08 não podem ser dispensados para declarar homologação colaborativa aprovada.
- Nenhum dado institucional ou registro do Autoridades SP alterado pelo piloto.
- Administrador autorizado revisa e remove apenas os registros fictícios criados, observando o procedimento de retenção e auditoria. Não limpar tabelas nem apagar histórico indiscriminadamente.
- Consolidar as três maiores dificuldades de uso e priorizar correções antes da expansão do piloto.

## Situação desta entrega

Protocolo preparado. Nenhuma conta foi criada, nenhum teste real de duas sessões foi executado, nenhum dado Supabase foi alterado. A segunda conta editora autorizada continua sendo dependência conforme a última informação disponível; confirmar disponibilidade com o administrador. Não há integração Microsoft nesta entrega.
