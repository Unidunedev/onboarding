import { describe, expect, it } from "vitest";

import { proximoPasso } from "./api";
import { avatarzinhoDoAvatar } from "./avatarzinhos";
import { borraRala, casaDosPontos, falasDaXicara, pontosDaLeitura } from "./casas";
import type { EscolaFicha, EscolaNumeros } from "@/lib/database.types";

const numeros: EscolaNumeros = {
  dias: 12,
  dias_completos: 8,
  aulas: 14,
  trilhas: 3,
  noite: 5,
  bolos: 1,
  comecou_do_zero: true,
};

describe("a leitura da borra", () => {
  it("faz a mesma conta do servidor (escola_pontos_da_leitura)", () => {
    // Valor conferido no Postgres com supabase/testes/escola.sql (bloco 16).
    expect(pontosDaLeitura(numeros, ["deploy"])).toEqual({
      deploy: 27,
      pair: 5,
      forca: 13,
      recursao: 10,
    });
  });

  it("dá 20 ao sussurro, que ganha no empate", () => {
    const pontos = pontosDaLeitura({ ...numeros, comecou_do_zero: false, trilhas: 0 }, [], "pair");
    expect(pontos.pair).toBe(25);
    expect(casaDosPontos({ deploy: 10, pair: 10, forca: 3, recursao: 1 }, "pair")).toBe("pair");
    expect(casaDosPontos({ deploy: 10, pair: 10, forca: 3, recursao: 1 })).toBe("deploy");
  });

  it("pede as perguntas quando a borra está rala", () => {
    expect(borraRala(null)).toBe(true);
    expect(borraRala({ ...numeros, dias: 4 })).toBe(true);
    expect(borraRala(numeros)).toBe(false);
    expect(falasDaXicara({ ...numeros, dias: 0 }).join(" ")).toContain("perguntas");
  });

  it("fala dos números de verdade", () => {
    const falas = falasDaXicara(numeros).join(" ");
    expect(falas).toContain("12 dias de estudo");
    expect(falas).toContain("14 aulas diferentes");
    expect(falas).toContain("Começou do zero");
    expect(falas).toContain("Sonserina");
    expect(falas).toContain("Corvinal");
  });
});

describe("o avatarzinho que combina com o avatar do onboarding", () => {
  it("entende os avatares em arquivo e os do DiceBear", () => {
    expect(avatarzinhoDoAvatar("/avatares/feminino/07.svg")).toBe("feminino-07");
    expect(
      avatarzinhoDoAvatar("https://api.dicebear.com/9.x/bottts-neutral/svg?seed=Rob%C3%B4s3&x=1"),
    ).toBe("robos-03");
    expect(avatarzinhoDoAvatar("https://api.dicebear.com/9.x/lorelei/svg?seed=Anime12")).toBe(
      "anime-12",
    );
    expect(avatarzinhoDoAvatar("https://github.com/clehdev.png")).toBeNull();
    expect(avatarzinhoDoAvatar("")).toBeNull();
  });
});

describe("o caminho da escola", () => {
  const ficha = (parcial: Partial<EscolaFicha>): EscolaFicha => ({
    usuario: "u",
    github: "cleh",
    avatarzinho: null,
    roupa: null,
    avatar_custom: null,
    carta_aberta_em: null,
    casa: null,
    leitura: null,
    casa_em: null,
    juramento: null,
    trilha: null,
    juramento_publico: false,
    juramento_em: null,
    criado_em: "",
    atualizado_em: "",
    ...parcial,
  });

  it("segue portão → matrícula → avatarzinho → lá fora → carta → Praça", () => {
    expect(proximoPasso(null, false)).toBe("portao");
    expect(proximoPasso(ficha({}), false)).toBe("matricula");
    expect(proximoPasso(ficha({}), true)).toBe("avatarzinho");
    expect(proximoPasso(ficha({ avatarzinho: "feminino-07" }), true)).toBe("la-fora");
    expect(proximoPasso(ficha({ avatarzinho: "feminino-07", carta_aberta_em: "x" }), true)).toBe(
      "carta",
    );
    expect(
      proximoPasso(
        ficha({ avatarzinho: "a-01", carta_aberta_em: "x", casa: "pair", juramento: "oi" }),
        true,
      ),
    ).toBe("praca");
  });
});
