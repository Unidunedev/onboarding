import { beforeEach, describe, expect, it } from "vitest";

import {
  CHAVE_PRESENTE_ABERTO,
  idDoPresente,
  luzesNoAr,
  marcarPresenteAberto,
  presenteJaAberto,
} from "./presente";

describe("presente já aberto", () => {
  beforeEach(() => localStorage.clear());

  it("lembra quem já abriu, separando cada GitHub e quem abriu sem login", () => {
    expect(presenteJaAberto(idDoPresente("CleHDev"))).toBe(false);
    marcarPresenteAberto(idDoPresente("CleHDev"));
    marcarPresenteAberto(idDoPresente("clehdev"));
    expect(presenteJaAberto("clehdev")).toBe(true);
    expect(presenteJaAberto(idDoPresente("kedmafonseca"))).toBe(false);
    expect(presenteJaAberto(idDoPresente(null))).toBe(false);
    expect(JSON.parse(localStorage.getItem(CHAVE_PRESENTE_ABERTO) ?? "")).toEqual(["clehdev"]);
  });

  it("não quebra com um valor estranho salvo no navegador", () => {
    localStorage.setItem(CHAVE_PRESENTE_ABERTO, "{quebrado");
    expect(presenteJaAberto("visitante")).toBe(false);
    marcarPresenteAberto("visitante");
    expect(presenteJaAberto("visitante")).toBe(true);
  });
});

describe("luzes de Natal", () => {
  it("ficam acesas até o Dia de Reis e somem à meia-noite de 07/01/2027", () => {
    expect(luzesNoAr(Date.parse("2026-12-24T13:00:00-03:00"))).toBe(true);
    expect(luzesNoAr(Date.parse("2027-01-06T23:59:00-03:00"))).toBe(true);
    expect(luzesNoAr(Date.parse("2027-01-07T00:00:00-03:00"))).toBe(false);
  });
});
