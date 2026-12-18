-- Disposable database only.
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
select public.dcs_colares_stock_move('inicial',2,'Contagem de teste');
insert into public.dcs_colares(period,year,request_date,deputy,honoree,process_number,"authorization",delivery,source_key,source_sheet,source_row,source_raw)
 values ('2020',2020,'2020-01-01','Deputado fictício','Histórico fictício','H/2020','autorizado','entregue','fake:1','2020',2,'["teste"]');
insert into public.dcs_colares(period,year,request_date,deputy,honoree,process_number,"authorization") values
 ('2026',2026,'2026-12-18','Deputado fictício','Pessoa A','A/2026','autorizado'),
 ('2026',2026,'2026-12-18','Deputado fictício','Pessoa B','B/2026','autorizado'),
 ('2026',2026,'2026-12-18','Deputado fictício','Pessoa C','C/2026','autorizado');
do $$begin
 if (select balance from public.dcs_colares_stock where id=1)<>2 then raise exception 'Importação/aprovação alterou estoque'; end if;
 if (select stock_counted from public.dcs_colares where process_number='H/2020') then raise exception 'Histórico debitado'; end if;
 begin perform public.dcs_colares_stock_move('inicial',2,'Repetir saldo'); raise exception 'Inicialização duplicada permitida'; exception when others then if sqlerrm<>'Saldo inicial já registrado' then raise; end if; end;
end$$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false);
update public.dcs_colares set delivery='retirado',delivery_date='2026-12-18',recipient='Retirante fictício',change_reason='Teste saída' where process_number='A/2026' and revision=1;
update public.dcs_colares set notes='Teste edição',change_reason='Conferir' where process_number='A/2026' and revision=2;
do $$begin
 if (select balance from public.dcs_colares_stock where id=1)<>1 then raise exception 'Baixa duplicada'; end if;
 if not exists(select 1 from public.dcs_colares_history where actor_name='Servidor Teste' and revision=2 and action='entrega') then raise exception 'Auditoria ausente'; end if;
 begin perform public.dcs_colares_stock_move('entrada',1,'Não permitido'); raise exception 'Servidor alterou estoque'; exception when others then if sqlerrm<>'Movimentação reservada a gestor/administrador' then raise; end if; end;
 begin update public.dcs_colares set delivery='nao_entregue',change_reason='Estorno indevido' where process_number='A/2026'; raise exception 'Servidor estornou'; exception when others then if sqlerrm<>'Estorno reservado a gestores e administradores' then raise; end if; end;
 begin update public.dcs_colares_history set actor_name='Fraude'; raise exception 'Auditoria editável'; exception when insufficient_privilege then null; end;
end$$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
update public.dcs_colares set delivery='nao_entregue',delivery_date=null,recipient='',change_reason='Estorno confirmado' where process_number='A/2026' and revision=3;
do $$begin if (select balance from public.dcs_colares_stock where id=1)<>2 then raise exception 'Estorno sem crédito'; end if; end$$;
select public.dcs_colares_stock_move('ajuste',-1,'Saldo de teste para concorrência');
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
do $$begin
 if (select count(*) from public.dcs_colares)<>4 then raise exception 'Leitor sem consulta'; end if;
 update public.dcs_colares set notes='Leitor não pode',change_reason='Teste' where process_number='A/2026';
 if found then raise exception 'Leitor editou'; end if;
end$$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000004',false);
do $$begin if exists(select 1 from public.dcs_colares) or exists(select 1 from public.dcs_colares_stock) then raise exception 'Inativo com acesso'; end if; end$$;
reset role;
