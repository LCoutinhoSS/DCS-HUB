# Ativação — Controle de Colares 0.73.1

O módulo usa a autenticação e os perfis existentes do DCS HUB. A rota real é `/homologacao/#colares`; não depende de evento. Não contém dados de produção no repositório.

## Instalação no Supabase existente

1. Confirme que o projeto contém `public.profiles` do DCS HUB.
2. Verifique se `public.dcs_colares` e `public.dcs_colares_stock` existem. Se a primeira não existir, aplique `colares-0730.sql` no SQL Editor. Se a segunda não existir, aplique `colares-0731-estoque.sql` em seguida. Não reaplique scripts já instalados. Se houver instalação parcial ou divergência de colunas, pare e revise o esquema. Não altere credenciais ou permissões dos outros módulos.
3. Acesse o HUB com conta ativa de gestor/administrador e use Importar acervo com o JSON privado preparado da planilha. A origem única impede duplicação. A importação de saídas antigas não desconta o estoque.
4. Em Estoque, informe a contagem física efetiva. Não use automaticamente o valor histórico da planilha. O saldo inicial é registrado uma única vez. Entradas, devoluções avulsas e ajustes exigem justificativa.
5. Em Processos, registre uma nova saída somente quando a unidade sair fisicamente. Em registros importados, gestores podem conferir saída anterior à contagem inicial sem nova baixa; não use essa opção para saídas novas. Estornos de saídas debitadas devolvem uma unidade, por isso exigem confirmação de devolução ou baixa indevida. Correção entre retirada e entrega não gera segunda baixa.

## Validação

O workflow Colares - PostgreSQL isolado usa perfis fictícios e um banco descartável. Ele não substitui a validação das políticas e do login no Supabase real. Antes do uso oficial, valide os perfis de servidor, gestor, administrador e leitor; cadastro, saída, retirada, estorno, importação repetida, saldo zero, duas saídas simultâneas e histórico. Não realize testes com movimentações fictícias no saldo de produção.

Se o banco retornar 28P01, a conexão administrativa precisa ser restabelecida pelo responsável autorizado. Não compartilhe senhas em chats nem coloque credenciais no repositório. Enquanto as tabelas e permissões não estiverem confirmadas, o HUB não permite operar o módulo.
