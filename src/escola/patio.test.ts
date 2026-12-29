import { describe, expect, it } from "vitest";

import { CENA, LADO, centroDoPiso, elipseNoChao, noPatio, pisoNaTela } from "./patio";

describe("a projeção ortográfica do pátio", () => {
  it("as linhas e as colunas ficam paralelas", () => {
    const fundo = noPatio(0, 0);
    const frente = noPatio(0, 1);
    expect(fundo.x).toBe(frente.x);
    expect(fundo.y).toBeLessThan(frente.y);
    expect(noPatio(1, 0).y).toBe(fundo.y);
    expect(noPatio(1, 1).y).toBe(frente.y);
  });

  it("dois passos ocupam a mesma distância na frente e no fundo", () => {
    const largura = (r: number) => centroDoPiso(2, r).x - centroDoPiso(0, r).x;
    const altura = (r: number) => centroDoPiso(0, r + 2).y - centroDoPiso(0, r).y;
    expect(largura(0)).toBeCloseTo(largura(LADO - 1));
    expect(altura(0)).toBeCloseTo(altura(LADO - 3));
  });

  it("a primeira e a última fileira cabem na cena inteira", () => {
    const inicio = noPatio(0, 0);
    const fim = noPatio(1, 1);
    expect(inicio.x).toBeGreaterThan(0);
    expect(inicio.y).toBeGreaterThan(0);
    expect(fim.x).toBeLessThan(CENA.largura);
    expect(fim.y).toBeLessThan(CENA.altura);
    for (let c = 0; c < LADO; c++) {
      expect(pisoNaTela(c, 0)).toBe(true);
      expect(pisoNaTela(c, LADO - 1)).toBe(true);
    }
    expect(pisoNaTela(-1, 0)).toBe(false);
    expect(pisoNaTela(0, LADO)).toBe(false);
  });

  it("a base da xícara fica no mesmo centro que os pisos bloqueados", () => {
    const meio = centroDoPiso(LADO / 2 - 0.5, LADO / 2 - 0.5);
    const base = elipseNoChao(0.5, 0.5, 0.11, 0.1);
    expect(base.cx).toBe(meio.x);
    expect(base.cy).toBe(meio.y);
  });
});
