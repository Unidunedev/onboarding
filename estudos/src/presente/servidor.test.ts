import { describe, expect, it, vi } from "vitest";

import { FIM_DO_PRESENTE as FIM_NO_SITE, presenteNoAr } from "@/lib/presente";
import {
  FIM_DO_PRESENTE,
  FRASES_PARA_TODOS,
  SEM_GITHUB,
  VINCULOS,
  fraseParaTodos,
  quemPediu,
  responderPresente,
  vinculoAtivo,
} from "../../worker/presente.js";

const ENV = { SUPABASE_URL: "https://exemplo.supabase.co", SUPABASE_PUBLISHABLE_KEY: "chave" };

function pedido(caminho: string, token?: string) {
  return new Request("https://estudos.exemplo" + caminho, {
    headers: token ? { Authorization: "Bearer " + token } : {},
  });
}

/** Supabase de mentira: o token "clehdev" é a sessão do GitHub clehdev, e assim por diante. */
function supabaseFalso(metadadoEditado?: string) {
  return vi.fn(async (_url: RequestInfo | URL, init?: RequestInit) => {
    const token = String(new Headers(init?.headers).get("Authorization") ?? "").replace(
      "Bearer ",
      "",
    );
    if (token === "invalido") return new Response("{}", { status: 401 });
    return Response.json({
      user_metadata: { user_name: metadadoEditado ?? token },
      identities: [
        { provider: "github", identity_data: { user_name: token, full_name: "Ana Dev" } },
      ],
    });
  });
}

describe("presente de fim de ano: período", () => {
  it("site e servidor usam a mesma meia-noite de Brasília", () => {
    expect(FIM_DO_PRESENTE).toBe(FIM_NO_SITE);
    expect(new Date(FIM_DO_PRESENTE).toISOString()).toBe("2027-01-01T03:00:00.000Z");
  });

  it("fica no ar até 31/12 às 23:59 em Brasília e sai à meia-noite", () => {
    expect(presenteNoAr(Date.parse("2026-12-31T23:59:59-03:00"))).toBe(true);
    expect(presenteNoAr(Date.parse("2027-01-01T00:00:00-03:00"))).toBe(false);
  });
});

describe("presente de fim de ano: vínculos", () => {
  it("os 17 vínculos confirmados estão ativos, incluindo o da Íve", () => {
    const ativos = Object.keys(VINCULOS).filter((g) => VINCULOS[g]?.ativo);
    expect(ativos).toHaveLength(17);
    expect(vinculoAtivo("ivella01")?.arquivo).toBe("ivela.jpg");
    expect(vinculoAtivo("leegzmesdev")?.arquivo).toBe("leedev.jpg");
    expect(vinculoAtivo("leedev")).toBeNull();
    expect(vinculoAtivo("fernandalimatech")?.arquivo).toBe("fernanda.jpg");
    expect(vinculoAtivo("brunnalimadev")?.arquivo).toBe("bruna.jpg");
    expect(vinculoAtivo("codingwithnath")?.arquivo).toBe("natalia.jpg");
    expect(vinculoAtivo("ciprianoadones")).toBeNull();
    expect(vinculoAtivo("clehdev")?.arquivo).toBe("cleidson.jpg");
    expect(vinculoAtivo("constructor")).toBeNull();
  });

  it("os 23 retratos têm arquivo e frase exclusiva, sem repetir", () => {
    const todos = [...Object.values(VINCULOS), ...Object.values(SEM_GITHUB)];
    expect(todos).toHaveLength(23);
    expect(new Set(todos.map((v) => v.arquivo)).size).toBe(23);
    expect(new Set(todos.map((v) => v.frase)).size).toBe(23);
    for (const v of todos) expect(v.frase).toContain("2027");
  });

  it("quem não tem retrato recebe sempre a mesma frase do sorteio", () => {
    expect(fraseParaTodos("alguem")).toBe(fraseParaTodos("alguem"));
    expect(FRASES_PARA_TODOS).toContain(fraseParaTodos("alguem"));
    expect(FRASES_PARA_TODOS).toContain(fraseParaTodos(""));
  });
});

describe("presente de fim de ano: servidor", () => {
  it("lê o GitHub da identidade, não do user_metadata (que a pessoa pode editar)", async () => {
    const buscar = supabaseFalso("clehdev");
    const quem = await quemPediu(pedido("/api/presente", "outra-pessoa"), ENV, buscar);
    expect(quem?.github).toBe("outra-pessoa");
  });

  it("sem login ou com sessão inválida, não há retrato", async () => {
    vi.stubGlobal("fetch", supabaseFalso());
    const agora = Date.parse("2026-12-24T12:00:00-03:00");
    const semLogin = await responderPresente(
      pedido("/api/presente/retrato"),
      ENV,
      "/api/presente/retrato",
      agora,
    );
    expect(semLogin.status).toBe(401);
    const invalido = await responderPresente(
      pedido("/api/presente/retrato", "invalido"),
      ENV,
      "/api/presente/retrato",
      agora,
    );
    expect(invalido.status).toBe(401);
    vi.unstubAllGlobals();
  });

  it("entrega o retrato só para a conta ligada a ele", async () => {
    vi.stubGlobal("fetch", supabaseFalso());
    const agora = Date.parse("2026-12-24T12:00:00-03:00");
    const pedidos: string[] = [];
    const env = {
      ...ENV,
      MUSICAS: {
        get: async (chave: string) => {
          pedidos.push(chave);
          return { body: "jpg", size: 3 };
        },
      },
    };
    const meu = await responderPresente(
      pedido("/api/presente/retrato", "clehdev"),
      env,
      "/api/presente/retrato",
      agora,
    );
    expect(meu.status).toBe(200);
    expect(pedidos).toEqual(["retratos-2026/cleidson.jpg"]);

    const semRetrato = await responderPresente(
      pedido("/api/presente/retrato", "ciprianoadones"),
      env,
      "/api/presente/retrato",
      agora,
    );
    expect(semRetrato.status).toBe(404);
    expect(pedidos).toHaveLength(1);

    const dados = await (
      await responderPresente(pedido("/api/presente", "clehdev"), env, "/api/presente", agora)
    ).json();
    expect(dados).toMatchObject({ logado: true, nome: "Cledilson", retrato: true });
    vi.unstubAllGlobals();
  });

  it("depois da meia-noite de 01/01/2027 o servidor não entrega mais nada", async () => {
    const depois = Date.parse("2027-01-01T00:00:01-03:00");
    const resposta = await responderPresente(pedido("/api/presente"), ENV, "/api/presente", depois);
    expect(resposta.status).toBe(410);
  });
});
