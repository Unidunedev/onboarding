import { describe, expect, it } from "vitest";

import {
  CABECAS,
  ROUPAS,
  aparenciaDe,
  fatorDaPele,
  separarPescoco,
  sugestaoDeCabeca,
  tingirPele,
} from "./vestuario";
import { pecasValidas } from "./boneco-custom";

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

  it("sabe quais golas são fechadas e quais rostos têm o pescoço separado", () => {
    const abertas = ROUPAS.filter((r) => !r.boca).map((r) => r.id);
    expect(abertas).toEqual(["uniforme-neutro", "vestido-gala", "verao-brasileiro"]);
    // Bruna e Natália: o pescoço quase não aparece, o rosto fica inteiro por cima.
    expect(CABECAS.filter((c) => !c.pescoco).map((c) => c.id)).toEqual(["bruna", "natalia"]);
  });

  it("põe o pescoço por baixo da roupa, menos dentro da boca da gola", () => {
    // 5 × 4 pixels; a gola começa na linha 1 e a boca é o pixel do meio da linha 2.
    const largura = 5;
    const rosto = new Uint8ClampedArray(5 * 4 * 4).fill(200);
    const mascara = new Uint8ClampedArray(5 * 4 * 4);
    for (const [x, y] of [
      [2, 0], // acima da gola: fica no rosto
      [1, 1],
      [2, 2], // dentro da boca: fica no rosto
      [3, 3],
    ] as const)
      mascara[(y * largura + x) * 4 + 3] = 255;
    const baixo = separarPescoco(rosto, mascara, largura, { cx: 2, cy: 2, rx: 0.5, ry: 0.5 }, 1);
    const opaco = (px: Uint8ClampedArray, x: number, y: number) => px[(y * largura + x) * 4 + 3]!;
    expect([
      opaco(rosto, 2, 0),
      opaco(rosto, 2, 2),
      opaco(rosto, 1, 1),
      opaco(rosto, 3, 3),
    ]).toEqual([200, 200, 0, 0]);
    expect([
      opaco(baixo, 1, 1),
      opaco(baixo, 3, 3),
      opaco(baixo, 2, 2),
      opaco(baixo, 0, 0),
    ]).toEqual([200, 200, 0, 0]);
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
});
