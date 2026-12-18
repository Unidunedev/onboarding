import { describe, expect, it } from "vitest";

import { chaveDaFaixa, faseDoFimDeAno } from "./fase";

describe("faixa de fim de ano", () => {
  it("mostra Boas festas de 15 a 25 de dezembro", () => {
    expect(faseDoFimDeAno("2026-12-15")).toEqual({ tipo: "festas", ano: 2026 });
    expect(faseDoFimDeAno("2026-12-18")).toEqual({ tipo: "festas", ano: 2026 });
    expect(faseDoFimDeAno("2026-12-25")).toEqual({ tipo: "festas", ano: 2026 });
  });

  it("mostra o ano novo de 26 de dezembro a 10 de janeiro", () => {
    expect(faseDoFimDeAno("2026-12-26")).toEqual({ tipo: "ano-novo", ano: 2027 });
    expect(faseDoFimDeAno("2026-12-31")).toEqual({ tipo: "ano-novo", ano: 2027 });
    expect(faseDoFimDeAno("2027-01-01")).toEqual({ tipo: "ano-novo", ano: 2027 });
    expect(faseDoFimDeAno("2027-01-10")).toEqual({ tipo: "ano-novo", ano: 2027 });
  });

  it("some no resto do ano", () => {
    expect(faseDoFimDeAno("2026-12-14")).toBeNull();
    expect(faseDoFimDeAno("2027-01-11")).toBeNull();
    expect(faseDoFimDeAno("2027-07-01")).toBeNull();
    expect(faseDoFimDeAno("lixo")).toBeNull();
  });

  it("fechar vale só para aquela fase daquele ano", () => {
    expect(chaveDaFaixa({ tipo: "festas", ano: 2026 })).not.toBe(
      chaveDaFaixa({ tipo: "ano-novo", ano: 2027 }),
    );
  });
});
