import { describe, expect, it } from "vitest";

import { CABECAS, ROUPAS, aparenciaDe, fatorDaPele, tingirPele } from "./vestuario";
import { pecasValidas } from "./boneco-custom";

describe("o vestuário da Praça", () => {
  it("lê os rostos e as roupas do encaixe.json", () => {
    expect(CABECAS.map((c) => c.id)).toEqual(expect.arrayContaining(["ive-demo", "cleidson-demo"]));
    expect(ROUPAS.map((r) => r.id)).toEqual(
      expect.arrayContaining(["uniforme-neutro", "vestido-gala", "verao-brasileiro"]),
    );
  });

  it("tinge a pele com a mesma conta da prévia", () => {
    expect(fatorDaPele(0)).toBeCloseTo(0.18);
    expect(fatorDaPele(83)).toBeCloseTo(0.18 + 0.61 * (83 / 84));
    expect(fatorDaPele(255)).toBeCloseTo(1.1);
    const pixels = new Uint8ClampedArray([255, 255, 255, 255, 40, 40, 40, 0]);
    tingirPele(pixels, "#e8a673");
    // 0xe8 × 1.1 passa de 255 e fica no limite; o pixel transparente não muda.
    expect([...pixels]).toEqual([255, 183, 127, 255, 40, 40, 40, 0]);
  });

  it("entende a ficha: pronto, customizado ou nada", () => {
    expect(aparenciaDe({ avatarzinho: "ive-demo", roupa: "vestido-gala" })).toEqual({
      tipo: "pronto",
      cabeca: "ive-demo",
      roupa: "vestido-gala",
    });
    expect(aparenciaDe({ avatarzinho: "ive-demo", roupa: "nao-existe" })).toMatchObject({
      roupa: ROUPAS[0]!.id,
    });
    expect(aparenciaDe({ avatarzinho: "feminino-99" })).toBeNull();
    const custom = { cabelo: "cachos", cor: 2, pele: 1, roupa: 3, detalhe: "oculos" };
    expect(aparenciaDe({ avatarzinho: "custom", avatar_custom: custom })).toEqual({
      tipo: "custom",
      pecas: custom,
    });
  });

  it("descarta peças estranhas do customizado", () => {
    expect(pecasValidas({ cabelo: "moicano", cor: 99, pele: -1, roupa: 2, detalhe: "x" })).toEqual({
      cabelo: "curto",
      cor: 0,
      pele: 2,
      roupa: 2,
      detalhe: "nada",
    });
  });
});
