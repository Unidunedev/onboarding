create table public.escola_duplas (
  id bigint generated always as identity primary key,
  autor uuid not null references public.escola_alunos (usuario) on delete cascade,
  convidado uuid not null references public.escola_alunos (usuario) on delete cascade,
  autor_github text not null,
  convidado_github text not null,
  expira_em timestamptz not null default (now() + interval '90 seconds'),
  autor_aceitou_em timestamptz,
  convidado_aceitou_em timestamptz,
  iniciada_em timestamptz,
  recusada_em timestamptz,
  autor_saiu_em timestamptz,
  convidado_saiu_em timestamptz,
  check (autor <> convidado)
);

create index escola_duplas_autor on public.escola_duplas (autor, id desc);
create index escola_duplas_convidado on public.escola_duplas (convidado, id desc);

alter table public.escola_duplas enable row level security;
create policy "Só a dupla vê o convite"
  on public.escola_duplas for select to authenticated
  using ((select auth.uid()) in (autor, convidado));

create table public.escola_dupla_mensagens (
  id bigint generated always as identity primary key,
  sala bigint not null references public.escola_duplas (id) on delete cascade,
  github text not null,
  texto text not null check (char_length(btrim(texto)) between 1 and 280),
  criada_em timestamptz not null default now()
);

create index escola_dupla_mensagens_sala on public.escola_dupla_mensagens (sala, id desc);

alter table public.escola_dupla_mensagens enable row level security;
create policy "Quem está na sala lê a conversa da dupla"
  on public.escola_dupla_mensagens for select to authenticated
  using (exists (
    select 1 from public.escola_duplas d
    where d.id = sala and d.iniciada_em is not null and (
      ((select auth.uid()) = d.autor and d.autor_saiu_em is null) or
      ((select auth.uid()) = d.convidado and d.convidado_saiu_em is null)
    )
  ));

-- Um convite ou sala por pessoa. Voltar à Praça libera só o lugar de quem saiu.
create function public.escola_dupla_aberta(p_usuario uuid)
returns setof public.escola_duplas
language sql stable set search_path = '' as $$
  select d.* from public.escola_duplas d
  where d.recusada_em is null
    and ((d.autor = p_usuario and d.autor_saiu_em is null)
      or (d.convidado = p_usuario and d.convidado_saiu_em is null))
    and (d.iniciada_em is not null or d.expira_em > now())
  order by d.id desc limit 1
$$;

create function public.escola_dupla_atual()
returns setof public.escola_duplas
language sql stable security definer set search_path = '' as $$
  select * from public.escola_dupla_aberta(auth.uid())
$$;

-- Convites e respostas concorrentes reservam os lugares na mesma ordem.
create function public.escola_travar_dupla(p_autor uuid, p_convidado uuid)
returns void
language plpgsql set search_path = '' as $$
declare
  v_autor bigint := hashtextextended('escola:dupla:' || p_autor::text, 0);
  v_convidado bigint := hashtextextended('escola:dupla:' || p_convidado::text, 0);
begin
  perform pg_advisory_xact_lock(least(v_autor, v_convidado));
  perform pg_advisory_xact_lock(greatest(v_autor, v_convidado));
end
$$;

create function public.escola_convidar_dupla(p_github text)
returns public.escola_duplas
language plpgsql security definer set search_path = '' as $$
declare
  v_autor public.escola_alunos;
  v_convidado public.escola_alunos;
  v_dupla public.escola_duplas;
begin
  select * into v_autor from public.escola_alunos where usuario = auth.uid() and juramento is not null and casa is not null;
  select * into v_convidado from public.escola_alunos where lower(github) = lower(p_github) and juramento is not null and casa is not null;
  if v_autor.usuario is null or v_convidado.usuario is null or v_autor.usuario = v_convidado.usuario then
    raise exception 'Escolha outro aluno da Praça para estudar junto.';
  end if;

  perform public.escola_travar_dupla(v_autor.usuario, v_convidado.usuario);
  select * into v_dupla from public.escola_dupla_aberta(v_autor.usuario);
  if v_dupla.id is not null then
    if v_convidado.usuario in (v_dupla.autor, v_dupla.convidado) then return v_dupla; end if;
    raise exception 'Você já tem um convite ou uma sala de estudo em andamento.';
  end if;
  if exists (select 1 from public.escola_dupla_aberta(v_convidado.usuario)) then
    raise exception 'Esse aluno já tem um convite ou uma sala de estudo em andamento.';
  end if;

  insert into public.escola_duplas (autor, convidado, autor_github, convidado_github)
    values (v_autor.usuario, v_convidado.usuario, v_autor.github, v_convidado.github)
    returning * into v_dupla;
  return v_dupla;
end
$$;

create function public.escola_responder_dupla(p_sala bigint, p_acao text)
returns public.escola_duplas
language plpgsql security definer set search_path = '' as $$
declare
  v_usuario uuid := auth.uid();
  v_dupla public.escola_duplas;
  v_agora timestamptz;
begin
  select * into v_dupla from public.escola_duplas where id = p_sala
    and v_usuario in (autor, convidado);
  if not found then raise exception 'Convite de estudo indisponível.'; end if;
  perform public.escola_travar_dupla(v_dupla.autor, v_dupla.convidado);
  select * into v_dupla from public.escola_duplas where id = p_sala for update;
  if not found then raise exception 'Convite de estudo indisponível.'; end if;
  v_agora := clock_timestamp();

  if p_acao = 'sair' then
    if v_dupla.iniciada_em is null then raise exception 'A sala ainda não abriu.'; end if;
    update public.escola_duplas set
      autor_saiu_em = case when autor = v_usuario then coalesce(autor_saiu_em, v_agora) else autor_saiu_em end,
      convidado_saiu_em = case when convidado = v_usuario then coalesce(convidado_saiu_em, v_agora) else convidado_saiu_em end
      where id = v_dupla.id returning * into v_dupla;
    return v_dupla;
  end if;

  if p_acao = 'aceitar' and v_dupla.iniciada_em is not null then return v_dupla; end if;
  if p_acao = 'recusar' and v_dupla.recusada_em is not null then return v_dupla; end if;
  if v_dupla.iniciada_em is not null or v_dupla.recusada_em is not null or v_dupla.expira_em <= v_agora then
    raise exception 'Esse convite já encerrou.';
  end if;

  case p_acao
    when 'recusar' then v_dupla.recusada_em := v_agora;
    when 'aceitar' then
      if v_dupla.autor = v_usuario then
        v_dupla.autor_aceitou_em := coalesce(v_dupla.autor_aceitou_em, v_agora);
      else
        v_dupla.convidado_aceitou_em := coalesce(v_dupla.convidado_aceitou_em, v_agora);
      end if;
      if v_dupla.autor_aceitou_em is not null and v_dupla.convidado_aceitou_em is not null then
        v_dupla.iniciada_em := v_agora;
      end if;
    else raise exception 'Ação de estudo inválida.';
  end case;
  update public.escola_duplas set
    autor_aceitou_em = v_dupla.autor_aceitou_em,
    convidado_aceitou_em = v_dupla.convidado_aceitou_em,
    iniciada_em = v_dupla.iniciada_em,
    recusada_em = v_dupla.recusada_em
    where id = v_dupla.id returning * into v_dupla;
  return v_dupla;
end
$$;

create function public.escola_enviar_dupla(p_sala bigint, p_texto text)
returns public.escola_dupla_mensagens
language plpgsql security definer set search_path = '' as $$
declare
  v_usuario uuid := auth.uid();
  v_github text;
  v_mensagem public.escola_dupla_mensagens;
begin
  select case when autor = v_usuario then autor_github else convidado_github end into v_github
  from public.escola_duplas where id = p_sala and iniciada_em is not null
    and ((autor = v_usuario and autor_saiu_em is null) or (convidado = v_usuario and convidado_saiu_em is null))
  for share;
  if not found then raise exception 'Você não está nessa sala de estudo.'; end if;
  insert into public.escola_dupla_mensagens (sala, github, texto)
    values (p_sala, v_github, btrim(p_texto)) returning * into v_mensagem;
  return v_mensagem;
end
$$;

revoke all on public.escola_duplas, public.escola_dupla_mensagens from public, anon, authenticated;
grant select on public.escola_duplas, public.escola_dupla_mensagens to authenticated;

revoke execute on function public.escola_dupla_aberta(uuid), public.escola_travar_dupla(uuid, uuid), public.escola_dupla_atual(),
  public.escola_convidar_dupla(text), public.escola_responder_dupla(bigint, text),
  public.escola_enviar_dupla(bigint, text) from public, anon, authenticated;
grant execute on function public.escola_dupla_atual(), public.escola_convidar_dupla(text),
  public.escola_responder_dupla(bigint, text), public.escola_enviar_dupla(bigint, text) to authenticated;

do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.escola_duplas, public.escola_dupla_mensagens;
  end if;
end $$;
