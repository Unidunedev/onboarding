# Playlist de música via Cloudflare R2

O site de estudos usa o bucket **`unidunedev-musicas`**, com os MP3s dentro de **`musics/`** (atenção à grafia).

## Arquivos existentes

| Objeto R2                    | Nome exibido    |
| ---------------------------- | --------------- |
| `musics/trilha-1.mp3`        | Ocarina         |
| `musics/trilha-2.mp3`        | Loost wood      |
| `musics/cyberpunk.mp3`       | Cyberpunk       |
| `musics/ninja_focado.mp3`    | Ninja focado    |
| `musics/noite_solitaria.mp3` | Noite solitária |

O Worker **lista automaticamente** os arquivos `.mp3` dentro dessa pasta. Um arquivo novo (por exemplo `musics/cafe_ao_amanhecer.mp3`) será listado como _Cafe ao amanhecer_ sem redeploy, após o cache de catálogo (60 segundos). Não é necessário editar um JSON manualmente. O nome pode ter letras sem acento, números, `_`, `-` e espaços simples (por exemplo `BbY WOW_gta6.mp3`).

Somente arquivos com nomes de letras ASCII, números, `_` e `-` são expostos pela rota de áudio.

## Configuração

O arquivo `wrangler.estudos.jsonc` associa `MUSICAS` ao R2. O bucket não precisa ser público:

- `GET /audio/playlist.json` retorna `{"faixas":[{"nome":"...","arquivo":"/audio/musics/..."}]}`.
- `GET /audio/musics/<arquivo>.mp3` entrega streaming do objeto correspondente.
- O endpoint aceita `Range: bytes=...` e devolve `206 Partial Content` para navegar pelo áudio sem baixar o arquivo inteiro.
- Solicitações para outras pastas ou extensões são recusadas.

O mini player obtém a playlist pelo mesmo domínio; ao abrir o site, sorteia uma faixa e tenta tocá-la. A tentativa pode ser bloqueada pelo navegador até uma interação. O áudio continua entre as rotas, e o volume salvo permanece. Evite arquivos sem autorização de distribuição.

## Testar localmente com as músicas reais

Na raiz do repositório:

```powershell
npm install
npm run build:estudos
npx wrangler login
npx wrangler dev -c wrangler.estudos.jsonc
```

O servidor Wrangler normalmente abre em `http://localhost:8787`, mas use a URL mostrada no terminal.

**Importante:** `npm run dev:estudos` inicia somente o Vite. Ele não executa o Worker e não terá a rota `/audio/`; para testar o R2, use o Wrangler como acima.

O binding usa `remote: true` durante desenvolvimento: as leituras acessam o R2 real da conta Cloudflare. Não foi implementada nenhuma operação de exclusão ou escrita no bucket.

## Publicação

O projeto já utiliza:

- Build: `npm run build:estudos`
- Deploy: `npx wrangler deploy -c wrangler.estudos.jsonc`

O Worker continua servindo os arquivos estáticos da SPA normalmente e executa o código personalizado somente para `/audio/*` e `/api/*`.

## Músicas por ambiente

Cada ambiente pode ter trilha própria. A lista fica em `MUSICAS_DOS_TEMAS` (`estudos/src/cantinho/temas.ts`) e tem duas partes:

- **Músicas novas do tema:** ficam na mesma pasta `musics/`, com o nome do tema e um número. O player mostra o nome do ambiente com o número em romano.
- **Músicas reaproveitadas:** arquivos que já existem no bucket e combinam com o tema. Maiúsculas, `_` e `-` não importam na comparação.

| Ambiente           | Músicas novas (nome do arquivo)                   | Reaproveita                                                            |
| ------------------ | ------------------------------------------------- | ---------------------------------------------------------------------- |
| Além das Estrelas  | `estrelas1.mp3`, `estrelas2.mp3`, `estrelas3.mp3` | —                                                                      |
| Vale das Colinas   | `colinas1.mp3`, `colinas2.mp3`, `colinas3.mp3`    | —                                                                      |
| Noite de Feitiços  | `feiticos1.mp3`, `feiticos2.mp3`, `feiticos3.mp3` | —                                                                      |
| Orla Neon          | `orla1.mp3`, `orla2.mp3`…                         | inner light gta6, se me nota gta6, flower in a hurricane gta6, bby wow |
| Beco de Tóquio     | `toquio1.mp3`, `toquio2.mp3`…                     | insonia, 2am, samurai, ninja focado                                    |
| Metrópole na Chuva | `metropole1.mp3`, `metropole2.mp3`…               | cyberpunk, noite solitaria, beat noturno, memory reboot                |

Regras do player:

- Num ambiente com lista própria, tocam só as músicas dele: primeiro as novas (1, 2, 3…), depois as reaproveitadas.
- Nos ambientes sem lista (Lo-fi Café, Cabana…), tocam as músicas que não pertencem a nenhum tema.
- Se um ambiente ainda não tem nenhuma das suas músicas no bucket, toca a lista do café.

Para acrescentar uma música nova num tema: faça upload para `musics/` com o próximo número (`toquio3.mp3`, por exemplo). Não é necessário alterar o repositório nem fazer novo build. Para reaproveitar uma música que já existe, acrescente o nome (ou o começo do nome) dela em `reaproveita` no `temas.ts`.

## Presente de fim de ano (2026)

A página `/presente` do Café entrega um retrato em anime para cada pessoa vinculada. Ela some sozinha à meia-noite de 01/01/2027 (horário de Brasília): o cartão sai dos dois cantinhos e a API responde `410`.

- **Retratos:** ficam privados no bucket `unidunedev-musicas`, na pasta `retratos-2026/` (`cleidson.jpg`, `kedma.jpg`…). Não vão para `public/`: o Worker só entrega o arquivo para a conta do GitHub vinculada a ele.
- **Quem é quem:** a lista `VINCULOS` em `estudos/worker/presente.js`. Só entra quem está com `ativo: true`. Para liberar um perfil pendente, troque para `true`. Para quem ainda não tem GitHub, a entrada fica em `SEM_GITHUB` e o retrato é enviado à mão.
- **Login:** o Worker confere o token no Supabase (`/auth/v1/user`) e lê o usuário do GitHub em `identities`, que a pessoa não consegue editar.
- **Quem não tem retrato:** vê a carta, uma frase para 2027 e a ilustração da comunidade (`estudos/public/presente/comunidade-2026.jpg`).

Para subir os retratos (na pasta onde estão os JPGs):

```bash
for f in *.jpg; do npx wrangler r2 object put "unidunedev-musicas/retratos-2026/$f" --file="$f" --content-type=image/jpeg --remote; done
```

Depois de 2026, dá para apagar a pasta `retratos-2026/` do bucket e a pasta `estudos/src/presente/`.
