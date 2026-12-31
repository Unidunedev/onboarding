import { describe, expect, it } from "vitest";

import { inicioDoDiaDaPraca } from "./dia-da-praca";

describe("dia da conversa da Praça", () => {
  it("mantém o dia anterior até a meia-noite de Brasília", () => {
    expect(inicioDoDiaDaPraca(new Date("2027-01-01T02:59:59.999Z"))).toBe(
      "2026-12-31T03:00:00.000Z",
    );
  });

  it("abre um novo dia à meia-noite de Brasília", () => {
    expect(inicioDoDiaDaPraca(new Date("2027-01-01T03:00:00.000Z"))).toBe(
      "2027-01-01T03:00:00.000Z",
    );
  });
});
