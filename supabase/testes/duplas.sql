begin;

insert into auth.users (id, raw_user_meta_data) values
  ('00000000-0009-0000-0000-000000000001', '{"user_name":"dupla-ana"}'),
  ('00000000-0009-0000-0000-000000000002', '{"user_name":"dupla-bia"}'),
  ('00000000-0009-0000-0000-000000000003', '{"user_name":"dupla-caio"}');
insert into public.escola_alunos (usuario, github, casa, juramento) values
  ('00000000-0009-0000-0000-000000000001', 'dupla-ana', 'deploy', 'Estudar sempre'),
  ('00000000-0009-0000-0000-000000000002', 'dupla-bia', 'pair', 'Estudar sempre'),
  ('00000000-0009-0000-0000-000000000003', 'dupla-caio', 'recursao', 'Estudar sempre');

set local role authenticated;
set local teste.uid = '00000000-0009-0000-0000-000000000001';
do $$
declare v_sala public.escola_duplas;
begin
  v_sala := public.escola_convidar_dupla('dupla-bia');
  if v_sala.autor_aceitou_em is not null or v_sala.convidado_aceitou_em is not null then
    raise exception 'O convite não pode confirmar por nenhum dos dois.';
  end if;
  perform set_config('teste.dupla', v_sala.id::text, true);
  v_sala := public.escola_responder_dupla(v_sala.id, 'aceitar');
  if v_sala.iniciada_em is not null then raise exception 'Apenas um aceitou.'; end if;
end $$;

set local teste.uid = '00000000-0009-0000-0000-000000000003';
do $$
declare v_id bigint := current_setting('teste.dupla')::bigint;
begin
  if exists (select 1 from public.escola_duplas where id = v_id) then raise exception 'Terceiro leu o convite.'; end if;
  begin
    perform public.escola_responder_dupla(v_id, 'aceitar');
    raise exception 'Terceiro confirmou.' using errcode = 'P0002';
  exception when raise_exception then null;
  end;
  begin
    perform public.escola_convidar_dupla('dupla-bia');
    raise exception 'Um segundo convite ficou aberto.' using errcode = 'P0002';
  exception when raise_exception then null;
  end;
end $$;

set local teste.uid = '00000000-0009-0000-0000-000000000002';
do $$
declare
  v_id bigint := current_setting('teste.dupla')::bigint;
  v_sala public.escola_duplas;
begin
  v_sala := public.escola_convidar_dupla('dupla-ana');
  if v_sala.id <> v_id or v_sala.iniciada_em is not null then raise exception 'Convite cruzado deve reusar a mesma dupla.'; end if;
  v_sala := public.escola_responder_dupla(v_id, 'aceitar');
  if v_sala.iniciada_em is null then raise exception 'A sala não abriu após os dois aceites.'; end if;
  perform public.escola_enviar_dupla(v_id, 'Bora estudar!');
end $$;

set local teste.uid = '00000000-0009-0000-0000-000000000003';
do $$
declare v_id bigint := current_setting('teste.dupla')::bigint;
begin
  if exists (select 1 from public.escola_dupla_mensagens where sala = v_id) then raise exception 'Terceiro leu a conversa.'; end if;
  begin
    perform public.escola_enviar_dupla(v_id, 'Intruso');
    raise exception 'Terceiro escreveu na conversa.' using errcode = 'P0002';
  exception when raise_exception then null;
  end;
end $$;

set local teste.uid = '00000000-0009-0000-0000-000000000002';
do $$
declare v_id bigint := current_setting('teste.dupla')::bigint;
begin
  perform public.escola_responder_dupla(v_id, 'sair');
  if exists (select 1 from public.escola_dupla_atual()) then raise exception 'Quem saiu segue na sala.'; end if;
  if exists (select 1 from public.escola_dupla_mensagens where sala = v_id) then raise exception 'Quem saiu ainda pode ler a conversa.'; end if;
end $$;

set local teste.uid = '00000000-0009-0000-0000-000000000001';
do $$
declare v_id bigint := current_setting('teste.dupla')::bigint;
begin
  if not exists (
    select 1 from public.escola_dupla_atual() d
    where d.id = v_id and d.autor_saiu_em is null and d.convidado_saiu_em is not null
  ) then raise exception 'A saída da convidada encerrou a sala do autor.'; end if;
  if not exists (select 1 from public.escola_dupla_mensagens where sala = v_id and github = 'dupla-bia') then
    raise exception 'O aluno que ficou perdeu a conversa.';
  end if;
  perform public.escola_responder_dupla(v_id, 'sair');
  if exists (select 1 from public.escola_dupla_atual()) then raise exception 'O autor não voltou à Praça.'; end if;
end $$;

do $$
declare v_sala public.escola_duplas;
begin
  v_sala := public.escola_convidar_dupla('dupla-caio');
  perform set_config('teste.dupla', v_sala.id::text, true);
end $$;

set local role none;
update public.escola_duplas set expira_em = now() - interval '1 second'
where id = current_setting('teste.dupla')::bigint;
set local role authenticated;
set local teste.uid = '00000000-0009-0000-0000-000000000003';
do $$
declare v_id bigint := current_setting('teste.dupla')::bigint;
begin
  if exists (select 1 from public.escola_dupla_atual()) then raise exception 'Convite vencido ainda está aberto.'; end if;
  begin
    perform public.escola_responder_dupla(v_id, 'aceitar');
    raise exception 'Convite vencido aceito.' using errcode = 'P0002';
  exception when raise_exception then null;
  end;
end $$;

rollback;
