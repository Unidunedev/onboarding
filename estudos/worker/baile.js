import vinculos from "../../src/lib/baile-vinculos.json";
import { RETRATOS_DO_BAILE } from "./baile-dados.js";

export const PASTA_DO_BAILE = "retratos-baile-2027/";
const SEM_CACHE = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

function json(dados, status = 200, headers = {}) {
  return new Response(JSON.stringify(dados), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...SEM_CACHE, ...headers },
  });
}

// Como no presente de Natal, o usuário vem da identidade de login validada
// pelo Supabase. Metadados editáveis do perfil e parâmetros da URL não decidem o retrato.
async function githubDaSessao(autorizacao, env, buscar) {
  const resposta = await buscar(`${env.SUPABASE_URL.replace(/\/$/, "")}/auth/v1/user`, {
    headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY, Authorization: autorizacao },
  });
  if (resposta.status === 401 || resposta.status === 403) return null;
  if (!resposta.ok) throw new Error("Verificação de sessão indisponível");
  const usuario = await resposta.json();
  const identidades = Array.isArray(usuario.identities) ? usuario.identities : [];
  const dados = identidades.find((i) => i?.provider === "github")?.identity_data;
  const github = String(dados?.user_name || dados?.preferred_username || "")
    .trim()
    .toLowerCase();
  return /^[a-z0-9-]{1,39}$/.test(github) ? github : null;
}

export async function responderBaile(request, env, caminho, buscar = fetch) {
  if (request.method !== "GET")
    return json({ erro: "Método não permitido." }, 405, { Allow: "GET" });
  if (caminho !== "/api/baile/convite" && caminho !== "/api/baile/retrato") {
    return json({ erro: "Não encontrado." }, 404);
  }
  const autorizacao = request.headers.get("Authorization") ?? "";
  if (!/^Bearer \S+$/i.test(autorizacao)) {
    return json({ erro: "Entre com o GitHub para ver seu presente." }, 401);
  }
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) {
    return json({ erro: "O presente está indisponível no momento." }, 503);
  }

  try {
    const github = await githubDaSessao(autorizacao, env, buscar);
    if (!github) return json({ erro: "Entre com o GitHub para ver seu presente." }, 401);
    const slug = Object.hasOwn(vinculos, github) ? vinculos[github] : null;
    const retrato = slug ? RETRATOS_DO_BAILE[slug] : null;
    if (!retrato)
      return json({ erro: "Esta conta ainda não tem um retrato do Baile vinculado." }, 404);
    if (caminho === "/api/baile/convite") return json({ github, ...retrato });

    if (!env.MUSICAS) return json({ erro: "O presente está indisponível no momento." }, 503);
    const objeto = await env.MUSICAS.get(`${PASTA_DO_BAILE}${slug}.png`);
    if (!objeto)
      return json({ erro: "Seu convite está pronto. O retrato ainda está chegando." }, 404);
    return new Response(objeto.body, {
      headers: {
        "Content-Type": "image/png",
        "Content-Length": String(objeto.size),
        "Content-Disposition": `inline; filename="unidunedev-baile-2027-${slug}.png"`,
        ...SEM_CACHE,
      },
    });
  } catch {
    return json({ erro: "Não foi possível abrir o presente agora. Tente de novo." }, 503);
  }
}
