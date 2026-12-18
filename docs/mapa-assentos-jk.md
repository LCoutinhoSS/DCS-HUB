# Mapa 3D de Assentos — Galeria JK (0.74.0)

Acesso: /homologacao/#mapa-assentos, pelo menu principal. Exclusivo do ambiente autenticado; não modifica a composição de mesas.

## Referência e limites
A planta fornecida mostra 11 bandas de assentos em profundidade, duas metades de 12 por banda, total 264. O módulo representa apenas a galeria do primeiro andar. Corredores e referências de acesso/serviços são esquemáticos. O recorte não contém escala ou cotas de alturas. Mesa, tribuna, demais lugares e dimensões reais dependem da planta completa. Não usar para laudo de acessibilidade, lotação legal ou evacuação. Os IDs são internos, não a numeração oficial da ALESP.

## Operação
- Escolha 3D, topo, frontal, lateral ou ângulo interno. A projeção é ortográfica de geometria tridimensional, não uma simulação de caminhada. Arraste para orbitar; use Mover câmera para deslocar; roda ou botões +/- para zoom; pinça com dois dedos no celular.
- Clique em um lugar, Ctrl/Cmd para acrescentar ou retirar; Shift + arrastar ou ferramenta Seleção por área para selecionar por caixa. No celular use seleção múltipla por toque. Para maior precisão em caixas, use Topo 2D.
- Escolha um assento de referência para selecionar uma coluna transversal (24), fileira longitudinal de um bloco (11), bloco (132) ou todos (264).
- Selecione lugares, dê nome e cor e crie um grupo. Atribuir a outro grupo move os lugares sem duplicar. Remover seleção de grupos mantém os assentos e status. Divisões automáticas por bloco/coluna substituem grupos após confirmação; status permanecem. Desfazer/refazer registra até 60 alterações.
- Marque disponível, reservado, ocupado, bloqueado ou acessível (PCD). A marcação acessível é de planejamento, não certificação física.
- Nomeie uma versão, selecione evento opcional e salve. Abra uma versão e salve com outro nome/evento para duplicar. Versões locais por conta e navegador (até 100). NÃO há sincronização remota. Use JSON para backup e transporte; reabra o JSON em outro dispositivo e salve uma versão local. Não coloque nomes pessoais nos grupos se exportar para fora do ambiente institucional.
- Exporte CSV (Excel), PNG colorido ou Imprimir/PDF (escolha Salvar como PDF no navegador). O mapa exportado usa vista de topo; legenda de grupos e contagens. O CSV/JSON preserva os IDs e status.

## Ajustar geometria
`src/gallery-layout-real.js`: parâmetros columns=11, blocks=2, rows=12, seatPitch, depthPitch, aisle e rise. As unidades são conceituais. O ID G-C01-A01 representa galeria, coluna 01, bloco A, lugar 01. Alterar espaçamentos não altera IDs. Alterar contagem exige revisar validação, testes, interfaces e versões persistidas; não reaproveitar um ID para outro lugar físico. Para incluir novos setores, estender o modelo com prefixos distintos e manter IDs existentes.

`src/gallery-real.js`: projeção ortográfica de faces 3D em canvas, seleção e exportação. Não requer CDN nem biblioteca externa. O desempenho em notebook e toque em dispositivos reais ainda precisa de validação prática. O salvamento central depende de integração específica com o Supabase; não é apresentado como implementado.
