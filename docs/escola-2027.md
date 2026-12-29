# Escola UniduneDev de Código e Encantamentos (Turma de 2027)

O caminho de quem chega pela comunidade:

1. **Portão** (`/`): "Quero me matricular" ou "Já sou aluno". Os dois entram com o GitHub (sem senha).
2. **Matrícula** (`/`, mesmas etapas de sempre): nome/apelido, GitHub, avatar, período, áreas (com o 🔥 e os números ao vivo), frase, ideia do projeto, estilo (com as prévias animadas) e revisão. Depois, o passo a passo do PR.
3. **Avatarzinho** (`/avatarzinho`): o personagem de corpo inteiro, já sugerido a partir do avatar da matrícula.
4. **Lado de fora** (`/la-fora`): quem ainda não abriu a carta espera em volta da fogueira, com a Conversa do portão. A carta fica na porta.
5. **Carta** (`/carta`): passarinho → lacre → carta → xícara seletora → casa → juramento → estrela no mapa.
6. **Praça** (`/praca`): quem está online, perfis, acenar, "Bora junto", mural e placar das casas.

`/entrar` leva cada pessoa para o passo em que parou.

## O que precisa no Supabase

1. Rodar a migration `supabase/migrations/0008_escola_2027.sql` (tabelas `escola_alunos` e `escola_mensagens` + funções `escola_*`).
2. **Authentication → URL Configuration**: adicionar o endereço da comunidade nas *Redirect URLs* (ex.: `https://onboarding.unidunedev.workers.dev/**`). O Café já estava lá.
3. **Database → Replication / Realtime**: conferir que `escola_mensagens` está na publicação `supabase_realtime` (a migration já tenta adicionar). A Praça usa *Presence*, que não precisa de tabela.
4. Na Cloudflare, a comunidade precisa das mesmas variáveis do Café: `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`.

Testes do banco: `supabase/testes/escola.sql` (mesmo jeito do `fermento.sql`, ver o README dessa pasta).

## Os avatarzinhos

Coloque os PNGs em `src/assets/avatarzinhos/` com o nome do avatar da matrícula:
`feminino-07.png`, `masculino-12.png`, `fofinhos-05.png`, `robos-03.png`, `anime-12.png`…
(PNG transparente, 512 × 768, pés na borda de baixo). Eles aparecem sozinhos na escolha.
Sem a imagem, aparece o provisório com o rosto do avatar da matrícula.

## As casas

Cores, lemas e as perguntas da xícara: `src/escola/casas.ts`. Brasões: `src/escola/brasao.tsx`.
A conta da xícara existe nos dois lados e precisa ficar igual:
`escola_pontos_da_leitura` (SQL) e `pontosDaLeitura` (TypeScript, com teste).
