-- Testes da Escola UniduneDev (0008_escola_2027.sql).
-- Rode depois do 00-supabase-falso.sql e de todas as migrations.
-- Cada bloco diz o que deveria acontecer; os erros esperados estão marcados.

insert into auth.users (id, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000e1', '{"user_name": "Cleh"}'),
  ('00000000-0000-0000-0000-0000000000e2', '{"user_name": "bia"}');

set role authenticated;
select set_config('teste.uid', '00000000-0000-0000-0000-0000000000e1', false);

\echo '1. A ficha nasce com o GitHub em minúsculas'
select github, casa from public.escola_minha_ficha();

\echo '2. ERRO ESPERADO: escolher casa antes de abrir a carta'
select casa from public.escola_escolher_casa(array['deploy']);

\echo '3. ERRO ESPERADO: jurar antes de ter casa'
select juramento from public.escola_jurar('vou estudar', 'back', true);

\echo '4. Avatarzinho pronto (rosto + roupa) e carta aberta'
select avatarzinho, roupa from public.escola_salvar_avatarzinho('feminino-07', 'vestido-gala');
select carta_aberta_em is not null as abriu from public.escola_abrir_carta();

\echo '5. ERRO ESPERADO: avatarzinho com nome estranho'
select avatarzinho from public.escola_salvar_avatarzinho('../../etc');

\echo '5b. ERRO ESPERADO: customizado com peça desconhecida'
select avatarzinho from public.escola_salvar_avatarzinho('custom', null, '{"cabelo": "curto", "script": "x"}');

\echo '5c. O customizado guarda as peças e esquece a roupa pronta'
select avatarzinho, roupa, avatar_custom from public.escola_salvar_avatarzinho('custom', 'vestido-gala', '{"cabelo": "cachos", "cor": 2, "pele": 1, "roupa": 3, "detalhe": "oculos"}');

\echo '6. Sem dados de estudo, as respostas decidem (pair)'
select casa from public.escola_escolher_casa(array['pair', 'pair', 'recursao']);

\echo '7. A casa não muda depois de escolhida (continua pair)'
select casa from public.escola_escolher_casa(array['deploy', 'deploy', 'deploy'], 'deploy');

\echo '8. Juramento público'
select juramento, trilha, juramento_publico from public.escola_jurar('  vou abrir o meu primeiro PR  ', 'back', true);

\echo '9. A segunda aluna: o sussurro ganha no empate'
select set_config('teste.uid', '00000000-0000-0000-0000-0000000000e2', false);
select (public.escola_abrir_carta()).carta_aberta_em is not null as abriu;
select casa from public.escola_escolher_casa(array['forca', 'forca'], 'recursao');
select juramento_publico from public.escola_jurar('segredo meu', 'dados', false);

\echo '10. Uma aluna não vê a ficha da outra (1 linha)'
select count(*) from public.escola_alunos;

\echo '11. A turma pública: o juramento privado não aparece'
select jsonb_pretty(public.escola_turma());

\echo '12. O placar'
select jsonb_pretty(public.escola_placar());

\echo '13. Conversa: o GitHub vem do login'
insert into public.escola_mensagens (sala, texto) values ('portao', '  oi gente  ');
select sala, github, texto from public.escola_mensagens;

\echo '14. ERRO ESPERADO: falar em nome de outra pessoa'
insert into public.escola_mensagens (sala, usuario, texto)
values ('praca', '00000000-0000-0000-0000-0000000000e1', 'sou a Cleh');

\echo '15. ERRO ESPERADO: anônimo não lê a conversa nem escreve na ficha'
reset role;
set role anon;
select count(*) from public.escola_mensagens;
reset role;

\echo '16. A conta das barras é a mesma do servidor'
select public.escola_pontos_da_leitura(
  '{"dias": 12, "dias_completos": 8, "aulas": 14, "trilhas": 3, "noite": 5, "bolos": 1, "comecou_do_zero": true}',
  array['deploy']);
