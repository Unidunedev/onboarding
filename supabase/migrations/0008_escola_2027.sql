-- A Escola UniduneDev de Código e Encantamentos (Turma de 2027).
--
-- Cada aluno tem uma ficha ligada ao login do GitHub: o avatarzinho da Praça,
-- quando abriu a carta, a casa que a xícara escolheu e o juramento do ano.
-- Ninguém escreve na ficha direto: tudo passa pelas funções abaixo, que
-- conferem a ordem do caminho (avatarzinho → carta → casa → juramento) e não
-- deixam trocar de casa depois de escolhida.
--
-- O que é público (para a Praça, o Livro da Turma e o lado de fora):
-- GitHub, avatarzinho, casa, trilha e o juramento SÓ de quem marcou "público".

-- ---------------------------------------------------------------------------
-- A ficha do aluno
-- ---------------------------------------------------------------------------

create table public.escola_alunos (
  usuario uuid primary key references auth.users (id) on delete cascade,
  github text not null,
  -- O avatarzinho da Praça: o rosto pronto (o mesmo ID da matrícula, ex.: feminino-07)
  -- ou 'custom' para o montado peça por peça. A roupa é uma escolha separada.
  avatarzinho text check (char_length(avatarzinho) <= 40 and avatarzinho ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  roupa text check (char_length(roupa) <= 40 and roupa ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  -- Só para o customizado: cabelo, cor, pele, roupa e detalhe (números e nomes curtos).
  avatar_custom jsonb check (avatar_custom is null or pg_column_size(avatar_custom) <= 400),
  carta_aberta_em timestamptz,
  casa text check (casa in ('deploy', 'pair', 'forca', 'recursao')),
  -- O que a xícara leu (números e respostas), para mostrar de volta.
  leitura jsonb,
  casa_em timestamptz,
  juramento text check (char_length(juramento) between 3 and 120),
  trilha text check (trilha ~ '^[a-z0-9-]{2,40}$'),
  juramento_publico boolean not null default false,
  juramento_em timestamptz,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create unique index escola_alunos_por_github on public.escola_alunos (lower(github));

alter table public.escola_alunos enable row level security;

create policy "Cada um vê a própria ficha"
  on public.escola_alunos for select to authenticated
  using (auth.uid() = usuario);

-- O GitHub de quem está logado (o mesmo jeito das encomendas).
create or replace function public.escola_github_atual()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select nullif(lower(coalesce(
           raw_user_meta_data ->> 'user_name',
           raw_user_meta_data ->> 'preferred_username')), '')
    from auth.users
   where id = auth.uid()
$$;

-- Garante a ficha de quem está logado e devolve como ela está.
create or replace function public.escola_minha_ficha()
returns public.escola_alunos
language plpgsql
security definer
set search_path = public
as $$
declare
  v_github text := public.escola_github_atual();
  v_ficha public.escola_alunos;
begin
  if auth.uid() is null or v_github is null then
    raise exception 'A escola precisa de um login do GitHub.';
  end if;
  insert into public.escola_alunos (usuario, github)
  values (auth.uid(), v_github)
  on conflict (usuario) do update set github = excluded.github
  returning * into v_ficha;
  return v_ficha;
end;
$$;

create or replace function public.escola_salvar_avatarzinho(
  p_avatarzinho text,
  p_roupa text default null,
  p_custom jsonb default null
)
returns public.escola_alunos
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ficha public.escola_alunos;
  v_chave text;
begin
  if p_avatarzinho = 'custom' then
    if p_custom is null or jsonb_typeof(p_custom) <> 'object' then
      raise exception 'O avatarzinho customizado precisa das peças.';
    end if;
    for v_chave in select jsonb_object_keys(p_custom) loop
      if v_chave not in ('cabelo', 'cor', 'pele', 'roupa', 'detalhe') then
        raise exception 'Peça desconhecida no avatarzinho: %', v_chave;
      end if;
      if jsonb_typeof(p_custom -> v_chave) not in ('string', 'number')
         or char_length(p_custom ->> v_chave) > 20 then
        raise exception 'Peça estranha no avatarzinho: %', v_chave;
      end if;
    end loop;
  end if;
  perform public.escola_minha_ficha();
  update public.escola_alunos
     set avatarzinho = p_avatarzinho,
         roupa = case when p_avatarzinho = 'custom' then null else p_roupa end,
         avatar_custom = case when p_avatarzinho = 'custom' then p_custom end,
         atualizado_em = now()
   where usuario = auth.uid()
  returning * into v_ficha;
  return v_ficha;
end;
$$;

create or replace function public.escola_abrir_carta()
returns public.escola_alunos
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ficha public.escola_alunos;
begin
  perform public.escola_minha_ficha();
  update public.escola_alunos
     set carta_aberta_em = coalesce(carta_aberta_em, now()), atualizado_em = now()
   where usuario = auth.uid()
  returning * into v_ficha;
  return v_ficha;
end;
$$;

-- ---------------------------------------------------------------------------
-- A leitura da borra
-- ---------------------------------------------------------------------------

-- Os números que a xícara lê: só os dias de estudo e as encomendas do próprio aluno.
create or replace function public.escola_ler_borra()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with dias as (
    select dia, segundos, meta_segundos, ultima_batida, aulas
      from public.alimentadas
     where usuario = auth.uid()
  ),
  aulas as (
    select distinct unnest(aulas) as aula from dias
  )
  select jsonb_build_object(
    'dias', (select count(*)::int from dias where segundos > 0),
    'dias_completos', (select count(*)::int from dias where segundos >= meta_segundos),
    'aulas', (select count(*)::int from aulas where aula is not null and aula <> ''),
    'trilhas', (select count(distinct split_part(aula, '/', 1))::int
                  from aulas where aula is not null and aula <> ''),
    'noite', (select count(*)::int from dias
               where extract(hour from ultima_batida at time zone 'America/Sao_Paulo') >= 21
                  or extract(hour from ultima_batida at time zone 'America/Sao_Paulo') < 4),
    'bolos', (select count(*)::int from public.encomendas
               where usuario = auth.uid() and estado = 'pronta'),
    'comecou_do_zero', exists (select 1 from public.encomendas
                                where usuario = auth.uid() and partida = 'zero')
  )
$$;

/**
 * Pontos de cada casa a partir dos números e das respostas.
 * Fica numa função separada para o site mostrar as barras com a mesma conta.
 */
create or replace function public.escola_pontos_da_leitura(p_numeros jsonb, p_respostas text[])
returns jsonb
language plpgsql
immutable
as $$
declare
  v_deploy int := 0;
  v_pair int := 0;
  v_forca int := 0;
  v_recursao int := 0;
  v_resposta text;
begin
  -- Coragem: começou do zero e já passou por várias trilhas.
  if coalesce((p_numeros ->> 'comecou_do_zero')::boolean, false) then v_deploy := v_deploy + 8; end if;
  v_deploy := v_deploy + least(coalesce((p_numeros ->> 'trilhas')::int, 0), 4) * 3;
  -- Força bruta: dias fechando a meta e estudo madrugada adentro.
  v_forca := v_forca + least(coalesce((p_numeros ->> 'dias_completos')::int, 0), 10)
                     + least(coalesce((p_numeros ->> 'noite')::int, 0), 6);
  -- Recursão: muitas aulas diferentes e bolos tirados do forno.
  v_recursao := v_recursao + least(coalesce((p_numeros ->> 'aulas')::int, 0), 20) / 2
                           + least(coalesce((p_numeros ->> 'bolos')::int, 0), 3) * 3;
  -- Pair: aparece mais pelas respostas (ajudar quem está do lado).
  v_pair := v_pair + least(coalesce((p_numeros ->> 'dias')::int, 0), 10) / 2;

  foreach v_resposta in array coalesce(p_respostas, '{}') loop
    case v_resposta
      when 'deploy' then v_deploy := v_deploy + 10;
      when 'pair' then v_pair := v_pair + 10;
      when 'forca' then v_forca := v_forca + 10;
      when 'recursao' then v_recursao := v_recursao + 10;
      else null;
    end case;
  end loop;

  return jsonb_build_object('deploy', v_deploy, 'pair', v_pair, 'forca', v_forca, 'recursao', v_recursao);
end;
$$;

/**
 * A xícara decide. Uma vez só: depois de escolhida, a casa não muda.
 * O sussurro soma 20 pontos e ganha no empate.
 */
create or replace function public.escola_escolher_casa(p_respostas text[], p_sussurro text default null)
returns public.escola_alunos
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ficha public.escola_alunos;
  v_numeros jsonb;
  v_pontos jsonb;
  v_casa text;
  v_maior int := -1;
  v_id text;
begin
  v_ficha := public.escola_minha_ficha();
  if v_ficha.casa is not null then
    return v_ficha;
  end if;
  if v_ficha.carta_aberta_em is null then
    raise exception 'Abra a carta antes de tomar o café da xícara.';
  end if;
  if p_sussurro is not null and p_sussurro not in ('deploy', 'pair', 'forca', 'recursao') then
    raise exception 'Essa casa não existe.';
  end if;
  if cardinality(coalesce(p_respostas, '{}')) > 6 then
    raise exception 'Respostas demais.';
  end if;

  v_numeros := public.escola_ler_borra();
  v_pontos := public.escola_pontos_da_leitura(v_numeros, p_respostas);
  if p_sussurro is not null then
    v_pontos := jsonb_set(v_pontos, array[p_sussurro], to_jsonb((v_pontos ->> p_sussurro)::int + 20));
  end if;

  foreach v_id in array array['deploy', 'pair', 'forca', 'recursao'] loop
    if (v_pontos ->> v_id)::int > v_maior then
      v_maior := (v_pontos ->> v_id)::int;
      v_casa := v_id;
    end if;
  end loop;
  if p_sussurro is not null and (v_pontos ->> p_sussurro)::int = v_maior then
    v_casa := p_sussurro;
  end if;

  update public.escola_alunos
     set casa = v_casa,
         casa_em = now(),
         leitura = jsonb_build_object('numeros', v_numeros, 'pontos', v_pontos,
                                      'respostas', to_jsonb(coalesce(p_respostas, '{}')),
                                      'sussurro', p_sussurro),
         atualizado_em = now()
   where usuario = auth.uid()
  returning * into v_ficha;
  return v_ficha;
end;
$$;

-- O juramento do ano. Dá para reescrever até o fim de janeiro.
create or replace function public.escola_jurar(p_juramento text, p_trilha text, p_publico boolean)
returns public.escola_alunos
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ficha public.escola_alunos;
begin
  v_ficha := public.escola_minha_ficha();
  if v_ficha.casa is null then
    raise exception 'O juramento vem depois da casa.';
  end if;
  if v_ficha.juramento_em is not null and now() > timestamptz '2027-02-01 03:00:00+00' then
    raise exception 'Os juramentos de 2027 fecharam em 31 de janeiro.';
  end if;
  update public.escola_alunos
     set juramento = btrim(p_juramento),
         trilha = p_trilha,
         juramento_publico = coalesce(p_publico, false),
         juramento_em = coalesce(juramento_em, now()),
         atualizado_em = now()
   where usuario = auth.uid()
  returning * into v_ficha;
  return v_ficha;
end;
$$;

-- ---------------------------------------------------------------------------
-- O que é público
-- ---------------------------------------------------------------------------

-- A turma inteira: quem está do lado de fora, quem já tem casa e os juramentos públicos.
create or replace function public.escola_turma()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'github', github,
           'avatarzinho', avatarzinho,
           'roupa', roupa,
           'avatar_custom', avatar_custom,
           'carta_aberta', carta_aberta_em is not null,
           'casa', casa,
           'trilha', case when juramento_publico then trilha end,
           'juramento', case when juramento_publico then juramento end
         ) order by coalesce(casa_em, criado_em) desc), '[]'::jsonb)
    from public.escola_alunos
$$;

create or replace function public.escola_placar()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'alunos', (select count(*)::int from public.escola_alunos),
    'com_casa', (select count(*)::int from public.escola_alunos where casa is not null),
    'juramentos', (select count(*)::int from public.escola_alunos where juramento is not null),
    'casas', jsonb_build_object(
      'deploy', (select count(*)::int from public.escola_alunos where casa = 'deploy'),
      'pair', (select count(*)::int from public.escola_alunos where casa = 'pair'),
      'forca', (select count(*)::int from public.escola_alunos where casa = 'forca'),
      'recursao', (select count(*)::int from public.escola_alunos where casa = 'recursao')
    )
  )
$$;

-- ---------------------------------------------------------------------------
-- As conversas (do portão e da Praça)
-- ---------------------------------------------------------------------------

create table public.escola_mensagens (
  id bigint generated always as identity primary key,
  sala text not null check (sala in ('portao', 'praca')),
  usuario uuid not null default auth.uid() references auth.users (id) on delete cascade,
  github text not null default '',
  texto text not null check (char_length(btrim(texto)) between 1 and 280),
  criada_em timestamptz not null default now()
);

create index escola_mensagens_por_sala on public.escola_mensagens (sala, criada_em desc);

alter table public.escola_mensagens enable row level security;

create policy "Quem tem login lê as conversas"
  on public.escola_mensagens for select to authenticated
  using (true);

create policy "Cada um fala por si"
  on public.escola_mensagens for insert to authenticated
  with check (auth.uid() = usuario);

create or replace function public.escola_mensagem_preencher()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_github text := public.escola_github_atual();
  v_recentes int;
begin
  if v_github is null then
    raise exception 'A conversa precisa de um login do GitHub.';
  end if;
  -- Calma no teclado: no máximo 6 mensagens a cada 30 segundos.
  select count(*) into v_recentes
    from public.escola_mensagens
   where usuario = new.usuario and criada_em > now() - interval '30 seconds';
  if v_recentes >= 6 then
    raise exception 'Muitas mensagens seguidas. Respira um pouco.';
  end if;
  new.github := v_github;
  new.texto := btrim(new.texto);
  new.criada_em := now();
  return new;
end;
$$;

create trigger escola_mensagens_antes_de_inserir
  before insert on public.escola_mensagens
  for each row execute function public.escola_mensagem_preencher();

-- A conversa chega ao vivo (Supabase Realtime), quando a publicação existe.
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.escola_mensagens;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Permissões
-- ---------------------------------------------------------------------------

revoke all on public.escola_alunos from anon, authenticated;
grant select on public.escola_alunos to authenticated;
revoke all on public.escola_mensagens from anon, authenticated;
grant select, insert on public.escola_mensagens to authenticated;

revoke execute on function public.escola_github_atual() from public;
grant execute on function public.escola_minha_ficha() to authenticated;
grant execute on function public.escola_salvar_avatarzinho(text, text, jsonb) to authenticated;
grant execute on function public.escola_abrir_carta() to authenticated;
grant execute on function public.escola_ler_borra() to authenticated;
grant execute on function public.escola_pontos_da_leitura(jsonb, text[]) to anon, authenticated;
grant execute on function public.escola_escolher_casa(text[], text) to authenticated;
grant execute on function public.escola_jurar(text, text, boolean) to authenticated;
grant execute on function public.escola_turma() to anon, authenticated;
grant execute on function public.escola_placar() to anon, authenticated;
