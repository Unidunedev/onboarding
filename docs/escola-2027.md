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
2. **Authentication → URL Configuration**: adicionar o endereço da comunidade nas _Redirect URLs_ (ex.: `https://onboarding.unidunedev.workers.dev/**`). O Café já estava lá.
3. **Database → Replication / Realtime**: conferir que `escola_mensagens` está na publicação `supabase_realtime` (a migration já tenta adicionar). A Praça usa _Presence_, que não precisa de tabela.
4. Na Cloudflare, a comunidade precisa das mesmas variáveis do Café: `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`.

Testes do banco: `supabase/testes/escola.sql` (mesmo jeito do `fermento.sql`, ver o README dessa pasta).

## Os avatarzinhos

Na escolha (`/avatarzinho`) a pessoa tem duas abas:

- **Prontos**: rosto + roupa do vestuário (`src/assets/plaza/`). O rosto inicial é o do mesmo
  ID da matrícula (`/avatares/feminino/07.svg` → `feminino-07`, `seed=Robôs3` → `robos-03`).
  A roupa é salva à parte.
- **Customizado**: o boneco montado peça por peça (cabelo, cores, pele, roupa, detalhe).

Na ficha ficam `avatarzinho` (o ID do rosto ou `custom`), `roupa` e `avatar_custom`.

Para um **rosto novo**: `src/assets/plaza/cabecas/<id>.png` e uma linha em `heads` do
`encaixe.json` com o tom-base da pele (`skinBase`). Para uma **roupa nova**: `roupas/<id>.png`,
`mascaras-pele/<id>.png` e uma linha em `outfits`. Tudo PNG transparente de 512 × 768, com a
mesma origem (gola em 256,336, fim do pescoço em 256,366, chão em 256,767).

O corpo é montado no navegador: a máscara de pele tingida no tom do rosto e a roupa por cima
(`src/escola/vestuario.ts`, mesma conta da prévia do vestuário). Uma textura por combinação,
reaproveitada. Em cima vão a cabeça, o anel da casa no chão e o brasão no crachá (292,426).

**Pescoço e gola.** Nas roupas de gola fechada, o pescoço abaixo da gola vai para baixo da
roupa e só aparece dentro da boca da gola (`neckOpening` no `encaixe.json`, uma elipse).
Assim um pescoço mais grosso que a gola não cobre o colarinho. A máscara do pescoço de cada
rosto fica em `pescocos/<id>.png`. Depois de um rosto ou uma roupa nova, rode
`python3 scripts/plaza-pescocos.py src/assets/plaza` (precisa de `numpy` e `pillow`) e confira:
roupa sem `neckOpening` é gola aberta (o rosto fica inteiro por cima, como antes), e rosto sem
máscara também fica inteiro por cima. Os números da elipse podem ser ajustados à mão.

## As casas

Cores, lemas e as perguntas da xícara: `src/escola/casas.ts`. Brasões: `src/escola/brasao.tsx`.
A conta da xícara existe nos dois lados e precisa ficar igual:
`escola_pontos_da_leitura` (SQL) e `pontosDaLeitura` (TypeScript, com teste).

## A Praça no Meu cantinho

A Praça não tem mais página própria: ela fica no **Meu cantinho** (`/jornada`), entre o
passaporte e a encomenda do forno (`src/components/escola-no-cantinho.tsx`). Quem ainda não
abriu a carta vê ali o lado de fora do castelo; quem ainda não montou o avatarzinho vê o
convite para montar. `/praca` e `/la-fora` levam para o cantinho. Depois do login, quem já
tem matrícula vai direto para o cantinho.

O pátio é visto de frente, em perspectiva: `src/escola/patio.ts` tem a grade (12 × 12 pisos,
com ponto de fuga em 700,207 da arte) e o tamanho de cada aluno pela profundidade. A arte
`patio-da-praca.jpg` é o claustro com o lajedo assado no chão
(`python3 scripts/praca-patio.py src/assets/escola`). Quem é da turma e não está na Praça
agora aparece, mais apagado, no tapete da própria casa.
