import { describe, expect, it } from "vitest";

import { chaveDaMusica, faixasDoTema, prefixoDaFaixa } from "./musicas";

const f = (nome: string) => ({ nome, arquivo: `/audio/musics/${encodeURIComponent(nome)}` });
const todas = [
  f("cyberpunk.mp3"),
  f("estrelas2.mp3"),
  f("ninja_focado.mp3"),
  f("estrelas1.mp3"),
  f("colinas1.mp3"),
  f("feiticos3.mp3"),
  f("trilha-1.mp3"),
  f("trilha-2.mp3"),
  f("Flower_In_A_Hurricane_gta6.mp3"),
  f("inner_light_gta6.mp3"),
  f("2am.mp3"),
  f("toquio1.mp3"),
  f("samurai.mp3"),
  f("Memory_Reboot.mp3"),
  f("BbY WOW_gta6.mp3"),
];

describe("músicas por ambiente", () => {
  it("reconhece só os prefixos dos temas", () => {
    expect(prefixoDaFaixa("/audio/musics/estrelas1.mp3")).toBe("estrelas");
    expect(prefixoDaFaixa("/audio/musics/feiticos12.mp3")).toBe("feiticos");
    expect(prefixoDaFaixa("/audio/musics/toquio3.mp3")).toBe("toquio");
    expect(prefixoDaFaixa("/audio/musics/trilha-1.mp3")).toBeNull();
    expect(prefixoDaFaixa("/audio/musics/estrelasx.mp3")).toBeNull();
    expect(prefixoDaFaixa("/audio/musics/outra1.mp3")).toBeNull();
  });

  it("compara nomes sem ligar para maiúsculas, acentos, _ ou -", () => {
    expect(chaveDaMusica("Flower_In_A-Hurricane gta6.mp3")).toBe(
      chaveDaMusica("flower in a hurricane gta6"),
    );
    expect(chaveDaMusica("Insônia.mp3")).toBe("insonia");
  });

  it("no ambiente especial, toca só as dele, em ordem", () => {
    expect(faixasDoTema(todas, "estrelas").map((x) => x.nome)).toEqual([
      "estrelas1.mp3",
      "estrelas2.mp3",
    ]);
    expect(faixasDoTema(todas, "colinas").map((x) => x.nome)).toEqual(["colinas1.mp3"]);
  });

  it("um tema junta as músicas novas dele com as que reaproveita", () => {
    expect(faixasDoTema(todas, "toquio").map((x) => x.nome)).toEqual([
      "toquio1.mp3",
      "2am.mp3",
      "samurai.mp3",
      "ninja_focado.mp3",
    ]);
    expect(faixasDoTema(todas, "orla").map((x) => x.nome)).toEqual([
      "inner_light_gta6.mp3",
      "Flower_In_A_Hurricane_gta6.mp3",
      "BbY WOW_gta6.mp3",
    ]);
    expect(faixasDoTema(todas, "metropole").map((x) => x.nome)).toEqual([
      "cyberpunk.mp3",
      "Memory_Reboot.mp3",
    ]);
  });

  it("nos ambientes sem lista, só tocam as músicas que não são de tema", () => {
    expect(faixasDoTema(todas, "lofi").map((x) => x.nome)).toEqual([
      "trilha-1.mp3",
      "trilha-2.mp3",
    ]);
  });

  it("tema ainda sem música toca a lista do café", () => {
    const semFeiticos = todas.filter((x) => !x.nome.startsWith("feiticos"));
    expect(faixasDoTema(semFeiticos, "feiticos").map((x) => x.nome)).toEqual([
      "trilha-1.mp3",
      "trilha-2.mp3",
    ]);
  });
});
