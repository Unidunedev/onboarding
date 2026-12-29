import { describe, expect, it } from "vitest";

import { caminhoNaGrade, ladoNaTela } from "./movimento";

const xicara = (c: number, r: number) => c >= 5 && c <= 6 && r >= 5 && r <= 6;
const livre = () => false;

describe("andar na Praça", () => {
  it("vai piso por piso, sem diagonal", () => {
    const caminho = caminhoNaGrade([0, 0], [2, 1], livre);
    expect(caminho).toHaveLength(3);
    expect(caminho.at(-1)).toEqual([2, 1]);
    for (let i = 1; i < caminho.length; i++) {
      const [a, b] = [caminho[i - 1]!, caminho[i]!];
      expect(Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])).toBe(1);
    }
  });

  it("dá a volta na Xícara Seletora", () => {
    const caminho = caminhoNaGrade([4, 5], [7, 5], xicara);
    expect(caminho.at(-1)).toEqual([7, 5]);
    expect(caminho.some(([c, r]) => xicara(c, r))).toBe(false);
    expect(caminho.length).toBeGreaterThan(3);
  });

  it("não anda para fora da grade nem para cima da xícara", () => {
    expect(caminhoNaGrade([0, 0], [12, 0], livre)).toEqual([]);
    expect(caminhoNaGrade([0, 0], [5, 5], xicara)).toEqual([]);
    expect(caminhoNaGrade([3, 3], [3, 3], livre)).toEqual([]);
  });

  it("vira para o lado em que anda na tela", () => {
    expect(ladoNaTela([3, 3], [4, 3])).toBe("direita");
    expect(ladoNaTela([3, 3], [3, 2])).toBe("direita");
    expect(ladoNaTela([3, 3], [2, 3])).toBe("esquerda");
    expect(ladoNaTela([3, 3], [3, 4])).toBe("esquerda");
  });
});
