import { describe, expect, it, vi } from "vitest";

import vinculos from "../../src/lib/baile-vinculos.json";
import { RETRATOS_DO_BAILE } from "./baile-dados.js";
import { PASTA_DO_BAILE, responderBaile } from "./baile.js";

const convite = "/api/baile/convite";
const retrato = "/api/baile/retrato";

function requisicao(caminho: string, autenticado = true) {
  return new Request(`https://cafe.example${caminho}`, {
    headers: autenticado ? { Authorization: "Bearer sessao" } : {},
  });
}

function ambiente() {
  return {
    SUPABASE_URL: "https://login.example",
    SUPABASE_PUBLISHABLE_KEY: "chave-publicavel",
    MUSICAS: { get: vi.fn(async (_key: string) => ({ body: new Uint8Array([1, 2, 3]), size: 3 })) },
  };
}

function login(github: string) {
  return vi.fn(async () =>
    Response.json({
      user_metadata: { user_name: "clehdev" },
      identities: [{ provider: "github", identity_data: { user_name: github } }],
    }),
  );
}

describe("presente do Baile", () => {
  it("tem um recado exclusivo para cada vínculo confirmado", () => {
    expect(new Set(Object.values(vinculos)).size).toBe(Object.keys(vinculos).length);
    expect(Object.values(vinculos).sort()).toEqual(Object.keys(RETRATOS_DO_BAILE).sort());
  });

  it("pede login antes de servir o retrato", async () => {
    const env = ambiente();
    const buscar = login("clehdev");
    const resposta = await responderBaile(requisicao(retrato, false), env, retrato, buscar);
    expect(resposta.status).toBe(401);
    expect(buscar).not.toHaveBeenCalled();
    expect(env.MUSICAS.get).not.toHaveBeenCalled();
  });

  it("ignora o usuário na URL e nos metadados editáveis da conta", async () => {
    const env = ambiente();
    const buscar = login("JOYNEALEX-CREATE");
    const carta = await responderBaile(requisicao(convite), env, convite, buscar);
    expect(await carta.json()).toMatchObject({
      nome: "Joy",
      frase: expect.stringContaining("fundar a Uni"),
    });
    const foto = await responderBaile(
      requisicao(`${retrato}?github=clehdev`),
      env,
      retrato,
      buscar,
    );
    expect(foto.status).toBe(200);
    expect(foto.headers.get("Content-Type")).toBe("image/png");
    expect(foto.headers.get("Cache-Control")).toBe("private, no-store");
    expect(env.MUSICAS.get).toHaveBeenCalledExactlyOnceWith(`${PASTA_DO_BAILE}joy.png`);
  });

  it("mantém reservado o retrato de quem não tem vínculo confirmado", async () => {
    const env = ambiente();
    const resposta = await responderBaile(
      requisicao(retrato),
      env,
      retrato,
      login("que-nao-consta"),
    );
    expect(resposta.status).toBe(404);
    expect(env.MUSICAS.get).not.toHaveBeenCalled();
  });

  it("trata o objeto ainda não enviado ao R2 sem trocar o retrato", async () => {
    const env = { ...ambiente(), MUSICAS: { get: vi.fn(async () => null) } };
    const resposta = await responderBaile(requisicao(retrato), env, retrato, login("ivella01"));
    expect(resposta.status).toBe(404);
    expect(await resposta.json()).toMatchObject({
      erro: expect.stringContaining("ainda está chegando"),
    });
  });
});
