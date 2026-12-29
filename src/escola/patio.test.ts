import { describe, expect, it } from "vitest";

import { CENA, LADO, centroDoPiso, noPatio, pisoNaTela } from "./patio";

describe("o pátio em perspectiva", () => {
  it("o fundo fica no alto e menor; a frente embaixo e em tamanho cheio", () => {
    const fundo = noPatio(0.5, 0);
    const frente = noPatio(0.5, 1);
    expect(fundo.y).toBeLessThan(frente.y);
    expect(fundo.escala).toBeLessThan(0.5);
    expect(frente.escala).toBeCloseTo(1);
  });

  it("as colunas vão para o ponto de fuga, no meio da arte", () => {
    const meio = centroDoPiso(LADO / 2 - 0.5, 3);
    expect(meio.x).toBeCloseTo(CENA.largura / 2);
    const esquerdaFundo = noPatio(0, 0).x;
    const esquerdaFrente = noPatio(0, 1).x;
    expect(esquerdaFrente).toBeLessThan(esquerdaFundo);
  });

  it("os pisos de trás existem todos; nas pontas da frente, saem do quadro", () => {
    for (let c = 0; c < LADO; c++) expect(pisoNaTela(c, 0)).toBe(true);
    expect(pisoNaTela(0, LADO - 1)).toBe(false);
    expect(pisoNaTela(LADO / 2, LADO - 1)).toBe(true);
    expect(pisoNaTela(-1, 0)).toBe(false);
  });
});
