import { describe, expect, it } from "vitest";

import {
  CABECAS,
  CABECAS_CUSTOM,
  ROUPAS,
  aparenciaDe,
  fatorDaPele,
  montarPecas,
  sugestaoDeCabeca,
  tingirPele,
} from "./vestuario";
import { CABELOS, ROUPAS_CUSTOM, pecasValidas } from "./boneco-custom";

describe("o vestuário da Praça", () => {
  it("lê os rostos e as roupas do encaixe.json", () => {
    expect(CABECAS.map((c) => c.id)).toEqual(expect.arrayContaining(["ive-demo", "cleidson-demo"]));
    expect(ROUPAS.map((r) => r.id)).toEqual(
      expect.arrayContaining([
        "uniforme-neutro",
        "vestido-gala",
        "verao-brasileiro",
        "vestido-rubi",
        "vestido-aurora",
        "vestido-luar",
        "vestido-flor-de-cha",
        "casa-verde-preto",
        "casa-vermelho-preto",
        "casa-azul-preto",
        "casa-dourado-preto",
      ]),
    );
    expect(CABECAS).toHaveLength(23);
    expect(ROUPAS.every((r) => r.caminhada)).toBe(true);
    expect(ROUPAS.find((r) => r.id === "vestido-rubi")?.caminhada?.mascara).toBeTruthy();
  });

  it("registra um recorte para todos os rostos e um encaixe para todas as roupas", () => {
    expect(CABECAS.every(({ mandibula }) => mandibula.cut.startsWith("M"))).toBe(true);
    expect(ROUPAS.every(({ gola }) => gola.width > 0 && gola.y > 336 && gola.y < 360)).toBe(true);
    const abertas = ROUPAS.filter((r) => !r.gola.opening).map((r) => r.id);
    expect(abertas).toEqual(["uniforme-neutro", "vestido-gala", "verao-brasileiro"]);
  });

  it("sugere rostos pessoais distintos para duas pessoas com o mesmo avatar da matrícula", () => {
    expect(sugestaoDeCabeca("LEALEMANUELLE752-CRYPTO", "feminino-01")).toBe("emanuelle");
    expect(sugestaoDeCabeca("raynaracabral", "feminino-01")).toBe("raynara");
    expect(sugestaoDeCabeca("outra-pessoa", "feminino-01")).toBe("feminino-01");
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

  it("encaixa todas as peças do customizado no vestuário e na caminhada", () => {
    expect(CABECAS_CUSTOM.map((c) => c.id).sort()).toEqual(
      Object.keys(CABELOS)
        .map((id) => `custom-${id}`)
        .sort(),
    );
    const roupasComCaminhada = ROUPAS.filter((r) => r.caminhada).map((r) => r.id);
    expect(roupasComCaminhada).toEqual(expect.arrayContaining([...ROUPAS_CUSTOM]));
    expect(montarPecas({ cabelo: "cachos", cor: 2, pele: 1, roupa: 3, detalhe: "oculos" })).toEqual(
      {
        cabeca: "custom-cachos",
        roupa: "vestido-luar",
        personalizacao: { cabelo: "#c2571f", pele: "#eab48e", detalhe: "oculos", corDoLaco: "" },
      },
    );
    expect(
      montarPecas({ cabelo: "coelho", cor: 5, pele: 4, roupa: 13, detalhe: "laco" }, "#9be22d"),
    ).toMatchObject({
      cabeca: "custom-coelho",
      roupa: "vestido-rubi",
      personalizacao: { corDoLaco: "#9be22d" },
    });
  });
});
