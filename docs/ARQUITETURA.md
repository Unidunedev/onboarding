# Arquitetura do projeto

Este documento é para quem vai manter ou desenvolver os sites da Unidunedev. Para conhecer a comunidade ou participar do primeiro desafio, comece pelo [README principal](../README.md). Para abrir um PR, consulte o [guia de contribuição](../CONTRIBUTING.md).

## Visão geral

O repositório `Unidunedev/onboarding` contém **duas aplicações web independentes**, com o mesmo repositório, mas configurações e builds separados:

| Aplicação               | Código principal | Build           | Endereço                                                                       |
| ----------------------- | ---------------- | --------------- | ------------------------------------------------------------------------------ |
| Comunidade / onboarding | `src/`           | `dist/`         | [onboarding.unidunedev.workers.dev](https://onboarding.unidunedev.workers.dev) |
| Café de Estudos         | `estudos/`       | `dist-estudos/` | [estudos.unidunedev.workers.dev](https://estudos.unidunedev.workers.dev)       |

Os dois projetos usam React, TypeScript, Vite e TanStack Router. A comunidade também usa Tailwind CSS, Framer Motion e Zod. O Café de Estudos utiliza CSS próprio e conteúdos em MDX.

```text
onboarding/
├── membros/                    Perfis publicados no mural
├── public/                     Assets do onboarding
├── scripts/validar-membros.mjs Validação dos perfis JSON
├── src/
│   ├── routes/                 Páginas da comunidade
│   ├── components/             Componentes da interface
│   ├── lib/                    Dados, regras e Supabase
│   └── config.ts               Links entre os projetos
├── supabase/migrations/        Migrações versionadas do banco
├── estudos/
│   ├── conteudo/               Aulas em MDX
│   ├── public/                 Assets do Café de Estudos
│   ├── src/
│   │   ├── pages/              Home, trilha e aula
│   │   ├── components/         Componentes de estudo
│   │   ├── cantinho/           Temas e perfil do estudante
│   │   ├── catalogo.ts         Catálogo e ordem das aulas
│   │   └── progresso.ts        Aulas concluídas no navegador
│   └── worker/index.js         Streaming de música via Cloudflare
├── vite.config.ts              Build do onboarding
├── vite.estudos.config.ts      Build do Café de Estudos
└── wrangler.estudos.jsonc      Deploy do Worker de estudos
```

## Comunidade: do formulário ao mural

O fluxo do onboarding envolve duas fontes diferentes:

1. A inscrição feita no formulário é enviada para o **Supabase**, na tabela `inscricoes`.
2. Ao terminar o formulário, o visitante recebe seu perfil em JSON e pode abrir um PR adicionando o arquivo em `membros/<github>.json`.
3. O script `scripts/validar-membros.mjs` confere o formato e o nome dos arquivos. O workflow `.github/workflows/validar-membros.yml` executa essa verificação.
4. Depois do merge, o próximo build inclui os perfis aprovados na pasta `membros/` e os exibe em `/mural`.

**O mural não consulta diretamente as inscrições no Supabase.** A função `loadMembers()` em `src/lib/community.ts` usa `import.meta.glob` para carregar os arquivos JSON publicados.

### Supabase e proteção dos dados

O cliente do Supabase está em `src/lib/supabase.ts`, configurado com `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`.

A configuração de RLS da tabela de inscrições permite **INSERT** ao papel público, mas não libera leitura, alteração ou exclusão de cadastros pela interface. Uma chamada de resumo (`supabase.rpc("resumo_inscricoes")`, em `src/lib/resumo.ts`) fornece números agregados quando a função estiver disponível no banco.

As informações aprovadas em `membros/*.json` são públicas, já que fazem parte do repositório e do mural. Não confunda esses perfis publicados com os registros privados da tabela `inscricoes`.

**Atenção ao preparar um novo ambiente:** a migração inicial `supabase/migrations/0001_inscricoes.sql` é um registro histórico e não contém necessariamente todas as opções do formulário atual. Confira a compatibilidade entre o esquema implantado, os valores aceitos no formulário e as demais funções SQL antes de reutilizar a migração isoladamente.

## Café de Estudos

As trilhas e suas aulas estão descritas em `estudos/src/catalogo.ts`. O conteúdo didático mora em `estudos/conteudo/`, em arquivos `.mdx`. O site utiliza componentes próprios para blocos de código, exercícios, exemplos, quizzes e outros elementos de aula.

Para criar ou corrigir uma aula, consulte `estudos/README.md`. Ele descreve os componentes disponíveis, a organização das pastas e o cadastro de novas aulas no catálogo.

### Personalização do estudante

O cantinho de estudos fica em `estudos/src/cantinho/`.

- `temas.ts` define os seis estilos, as imagens e as mensagens diárias.
- `cantinho.tsx` mostra o perfil, a frase e o seletor lateral de temas.
- `perfil.ts` procura o GitHub de quem entrou entre os JSONs públicos aprovados.
- `cantinho.css` aplica a paleta e a capa à home e à nova faixa.

Quem entra no Café usa o **login do GitHub** (OAuth do Supabase, sem senha), em `estudos/src/conta/`. O cliente do Supabase só é baixado por quem clica em entrar ou já tem sessão. Se as variáveis do Supabase não existirem no build, o cantinho volta ao campo antigo de digitar o username, que **não é autenticação**.

O usuário não é identificado automaticamente a partir do armazenamento local do onboarding. Os dois sites têm origens diferentes e, portanto, não compartilham diretamente o mesmo `localStorage`.

As preferências do Café de Estudos ficam no navegador de quem está estudando:

| Informação                                 | Chave do `localStorage`                    |
| ------------------------------------------ | ------------------------------------------ |
| GitHub digitado (só sem login configurado) | `unidunedev:estudos:github:v1`             |
| Pedido da encomenda antes de ir ao forno   | `unidunedev:estudos:encomenda:rascunho:v1` |
| Tema do ambiente                           | `unidunedev:estudos:tema:v1`               |
| Aulas marcadas como concluídas             | `unidunedev:estudos:concluidas`            |

Esses dados não são sincronizados entre dispositivos. O progresso das aulas é gerenciado por `estudos/src/progresso.ts`.

O cabeçalho, o player, o Pomodoro e as animações dos cards das trilhas têm estilos próprios. O sistema de temas altera a ambientação da home e da faixa personalizada, sem reestilizar o cardápio das aulas.

### Ambientes especiais

Além dos seis ambientes do café (capas em WebP), existem três **ambientes especiais** que mudam o site inteiro: **Além das Estrelas**, **Vale das Colinas** e **Noite de Feitiços** (`ESPECIAIS` em `estudos/src/cantinho/temas.ts`).

- O tema escolhido fica num estado só para o site (`estudos/src/cantinho/tema-atual.ts`), que marca o `<html>` com `data-tema` e, nos especiais, `data-especial`. É isso que o CSS usa (`estudos/src/especiais/especiais.css`) para trocar as cores, o fundo, o cabeçalho, o player, o pomodoro e o topo das trilhas.
- O topo da home é uma imagem em WebP (`estudos/public/temas/especiais/`, miniaturas em `thumbs/`) com efeitos animados por cima, desenhados em canvas transparente (`estudos/src/especiais/cena-*.ts`). As imagens usam `cover` alinhado à direita; `encaixe()` em `motor.ts` faz a mesma conta para os efeitos caírem no ponto certo da foto (o disco do buraco negro, as janelas, a chaminé, as varinhas). No celular (até 760px) entra uma versão em pé de cada capa (`estudos/public/temas/mobile/`), na largura toda e encostada embaixo do hero; `encaixe(…, retrato)` usa a mesma conta, e cada cena tem coordenadas próprias para a versão em pé. Os ambientes sem canvas (Lo-fi Café, Cabana, Biblioteca, Dev focado, Laboratório, Manhãzinha) também têm capa em pé; os efeitos de CSS ficam presos à faixa de baixo da arte e o vapor e as luzes usam `--efeito-x`/`--efeito-y`.
- O botão **Pausar movimento** na home desliga a cena e os efeitos do site (fica salvo no navegador, `estudos/src/especiais/movimento.ts`).
- `estudos/src/especiais/efeitos.tsx` põe duas camadas pelo site: partículas leves atrás do conteúdo e, na frente, o efeito do clique e o rastro do mouse.
- As cenas só animam quando aparecem na tela e com a aba aberta, usam menos partículas no celular, e quem pediu menos movimento no sistema vê tudo parado.
- Cada especial toca a própria trilha sonora (`estrelas1.mp3`, `colinas2.mp3`… no R2). Veja `estudos/worker/README.md`.

### Mais ambientes com capa viva

Beco de Tóquio, Metrópole na Chuva e Orla Neon são ambientes normais (mudam só a home), mas com a mesma capa viva dos especiais: imagem em `estudos/public/temas/ambientes/` e efeitos em `estudos/src/especiais/cenas-ambientes.ts` (chuva com respingos, letreiros de neon, carros voadores, brilho no mar). Quais temas têm capa viva fica em `estudos/src/especiais/fabricas.ts`; a home marca `data-capa="viva"` e o CSS dos especiais cuida da capa à direita e do celular.

Músicas: qualquer ambiente pode ter lista própria em `MUSICAS_DOS_TEMAS` (`temas.ts`), com músicas novas (`toquio1.mp3`…) e reaproveitadas. Os ambientes sem lista tocam só o que não pertence a nenhum tema.

O seletor de ambientes (`EscolherTema` em `cantinho.tsx`, estilos em `seletor.css`) é um catálogo de capas: os especiais em cima, o primeiro em destaque, e os demais em duas colunas. Um ícone de nota marca quem tem trilha própria.

### A encomenda e o fermento

Um plano de estudos com cara de padaria. O pedido (`/encomenda`, em `estudos/src/pages/encomenda.tsx`) pergunta de onde a pessoa sai, aonde quer chegar, os medos, quanto tempo cabe por dia, o horário, por quantas semanas e para quem é. `estudos/src/encomenda/plano.ts` transforma isso em uma receita semana a semana (cada aula pesa 1,5× o tempo escrito, para caber leitura e prática).

O pote de fermento enche com o estudo de cada dia:

- **Quem conta o tempo é o banco** (`supabase/migrations/0006_encomendas.sql`): a aula aberta manda uma batida a cada 30 segundos, só com a aba visível e a pessoa mexendo na página no último minuto (`estudos/src/encomenda/batida.ts`). Cada batida vale no máximo 30 segundos e o dia nunca passa da meta escolhida — estudar 2 horas não enche o pote num dia.
- **As regras do pote** são funções puras em `src/lib/fermento.ts`, usadas pelos dois sites: uma porção por dia (proporcional à meta), dias de descanso sem fome, dois dias seguidos de fome tiram uma porção, e o pote nunca fica negativo. Pote cheio vira bolo (`retirar_bolo`).
- **O desenho** (pote, bolo e vitrine) é um componente só, em `src/components/fermento/`. O bolo sai no estilo que a pessoa votou no card do mural (lofi, gamificado, floresta, clean, terminal ou brutalismo); sem estilo, é o bolo clássico.
- **Na comunidade**, o Meu cantinho mostra o pote público pela função `fermento_publico`, que devolve só o destino e os dias de estudo — nunca os medos, o texto livre ou o porquê.

- **Compartilhar:** o bolo pronto (e o pote, no meio do caminho) vira um cartão 1080×1350 para o grupo do WhatsApp (`estudos/src/encomenda/cartao.tsx`). O próprio navegador desenha o PNG, sem servidor. No celular abre a folha de compartilhar do sistema; no computador, dá para copiar a imagem e colar no WhatsApp Web.

- **A confeitaria do mural:** quem já tirou bolo aparece numa prateleira no topo do mural e ganha um selinho 🎂 no card, pela função `confeitaria()` (`supabase/migrations/0007_confeitaria.sql`). Ela devolve só o GitHub, quantos bolos e o destino do último, mais quantos fermentos estão no forno agora.

Os testes do banco ficam em `supabase/testes/` (rodam num Postgres comum).

### Música: Worker e R2

O Worker definido em `wrangler.estudos.jsonc` serve o site gerado em `dist-estudos/` e encaminha as rotas de áudio para `estudos/worker/index.js`.

- `/audio/playlist.json` lista os arquivos de música disponíveis.
- `/audio/musics/<arquivo>.mp3` serve os arquivos armazenados no bucket R2 `unidunedev-musicas`, na pasta `musics/`.
- O streaming aceita requisições parciais (`Range`), necessárias para o navegador reproduzir e avançar o áudio sem baixar o arquivo inteiro.

O player React está em `estudos/src/components/mini-player.tsx`. O estado de reprodução fica em um provedor acima das páginas, para a música não parar durante a navegação interna.

## Como rodar localmente

Pré-requisitos: Node.js 22 ou superior e Git.

```bash
git clone https://github.com/Unidunedev/onboarding.git
cd onboarding
npm install
```

Para o site da comunidade:

```bash
npm run dev
```

Para o Café de Estudos:

```bash
npm run dev:estudos
```

O formulário do onboarding precisa de variáveis do Supabase para salvar inscrições. Use `.env.example` como referência e mantenha o arquivo `.env` fora do versionamento.

### Scripts

| Comando                   | Finalidade                                        |
| ------------------------- | ------------------------------------------------- |
| `npm run dev`             | Desenvolvimento do onboarding                     |
| `npm run dev:estudos`     | Desenvolvimento do Café de Estudos                |
| `npm run build`           | Verificação TypeScript e build do onboarding      |
| `npm run build:estudos`   | Verificação TypeScript e build do Café de Estudos |
| `npm test`                | Testes automatizados                              |
| `npm run lint`            | ESLint                                            |
| `npm run format`          | Prettier                                          |
| `npm run validar-membros` | Validação dos perfis do mural                     |

## CI e publicação

O workflow `.github/workflows/ci.yml` executa lint, testes e builds nos PRs de código. Alterações limitadas a Markdown e arquivos de membros são excluídas desse workflow; os arquivos em `membros/` passam por validação separada.

O site da comunidade é publicado na Cloudflare. O Café de Estudos é um Worker separado, configurado em `wrangler.estudos.jsonc`, com build `npm run build:estudos` e deploy:

```bash
npx wrangler deploy -c wrangler.estudos.jsonc
```

O deploy requer as permissões e os recursos da conta Cloudflare responsável pelo projeto. Não inclua credenciais, tokens de acesso ou dados privados no repositório.

## Onde registrar decisões futuras

Esta documentação guarda o funcionamento do código que está versionado. Planejamento interno, credenciais e anotações pessoais devem ficar em um local privado, fora do repositório público. Quando uma decisão afetar quem contribui ou mantém o projeto, registre aqui apenas a parte necessária para compreender ou operar o sistema.

## Ligar a encomenda em produção

1. **Banco:** rode `supabase/migrations/0006_encomendas.sql` no SQL Editor do projeto Supabase da comunidade.
2. **GitHub OAuth App:** em GitHub → Settings → Developer settings → OAuth Apps → New OAuth App. Homepage: `https://estudos.unidunedev.workers.dev`. Callback: `https://<projeto>.supabase.co/auth/v1/callback`.
3. **Supabase → Authentication → Sign In / Providers → GitHub:** ligue e cole o Client ID e o Client Secret do passo 2.
4. **Supabase → Authentication → URL Configuration:** Site URL `https://estudos.unidunedev.workers.dev` e, em Redirect URLs, `https://estudos.unidunedev.workers.dev/**` e `http://localhost:5173/**`.
5. **Cloudflare → Worker `estudos` → Settings → Build → Variables:** `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` (os mesmos da comunidade) e faça um novo deploy.
