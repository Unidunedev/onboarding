import { describe, expect, it } from "vitest";

import { faixasDoTema, prefixoDaFaixa } from "./musicas";

const f = (nome: string) => ({ nome, arquivo: `/audio/musics/${nome}` });
const todas = [
  f("cyberpunk.mp3"),
  f("estrelas2.mp3"),
  f("ninja_focado.mp3"),
  f("estrelas1.mp3"),
  f("colinas1.mp3"),
  f("feiticos3.mp3"),
  f("trilha-1.mp3"),
];

describe("músicas por ambiente", () => {
  it("reconhece só os prefixos dos ambientes especiais", () => {
    expect(prefixoDaFaixa("/audio/musics/estrelas1.mp3")).toBe("estrelas");
    expect(prefixoDaFaixa("/audio/musics/feiticos12.mp3")).toBe("feiticos");
    expect(prefixoDaFaixa("/audio/musics/trilha-1.mp3")).toBeNull();
    expect(prefixoDaFaixa("/audio/musics/estrelasx.mp3")).toBeNull();
    expect(prefixoDaFaixa("/audio/musics/outra1.mp3")).toBeNull();
  });

  it("no ambiente especial, toca só as dele, em ordem", () => {
    expect(faixasDoTema(todas, "estrelas").map((x) => x.nome)).toEqual([
      "estrelas1.mp3",
      "estrelas2.mp3",
    ]);
    expect(faixasDoTema(todas, "colinas").map((x) => x.nome)).toEqual(["colinas1.mp3"]);
  });

  it("nos ambientes de sempre, as músicas especiais não aparecem", () => {
    expect(faixasDoTema(todas, "lofi").map((x) => x.nome)).toEqual([
      "cyberpunk.mp3",
      "ninja_focado.mp3",
      "trilha-1.mp3",
    ]);
  });

  it("especial ainda sem música toca a lista normal", () => {
    const semFeiticos = todas.filter((x) => !x.nome.startsWith("feiticos"));
    expect(faixasDoTema(semFeiticos, "feiticos").map((x) => x.nome)).toContain("cyberpunk.mp3");
  });
});
