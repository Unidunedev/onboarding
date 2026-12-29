import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it, vi } from "vitest";

import type { Mensagem } from "./api";
import { tempoDaFala, tomDe, useFalas } from "./falas";

const msg = (id: number, github: string, texto: string): Mensagem => ({
  id,
  sala: "praca",
  usuario: github,
  github,
  texto,
  criada_em: "2026-12-29T19:00:00Z",
});

describe("o balão de fala", () => {
  it("fica mais tempo para texto longo, com limite", () => {
    expect(tempoDaFala("oi")).toBeLessThan(tempoDaFala("uma frase bem maior que oi"));
    expect(tempoDaFala("x".repeat(500))).toBe(10_000);
  });

  it("só mensagem nova vira fala, e ela some depois", () => {
    vi.useFakeTimers();
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    const container = document.createElement("div");
    const root = createRoot(container);
    function Cena({ mensagens }: { mensagens: Mensagem[] }) {
      const falas = useFalas(mensagens, true);
      return createElement("span", null, JSON.stringify(falas));
    }
    const mostrar = (m: Mensagem[]) =>
      act(() => root.render(createElement(Cena, { mensagens: m })));
    try {
      const antigas = [msg(1, "bia", "mensagem de ontem")];
      mostrar(antigas);
      expect(container.textContent).toBe("{}");
      mostrar([...antigas, msg(2, "bia", "cheguei!")]);
      expect(container.textContent).toBe('{"bia":"cheguei!"}');
      mostrar([
        ...antigas,
        msg(2, "bia", "cheguei!"),
        msg(3, "lee", "oi, Bia! Bora estudar junto hoje?"),
      ]);
      expect(JSON.parse(container.textContent ?? "{}")).toEqual({
        bia: "cheguei!",
        lee: "oi, Bia! Bora estudar junto hoje?",
      });
      act(() => {
        vi.advanceTimersByTime(tempoDaFala("cheguei!") + 10);
      });
      expect(JSON.parse(container.textContent ?? "{}")).toEqual({
        lee: "oi, Bia! Bora estudar junto hoje?",
      });
    } finally {
      act(() => root.unmount());
      vi.useRealTimers();
      vi.unstubAllGlobals();
    }
  });
});

describe("o tom de cada pessoa", () => {
  it("é sempre o mesmo para o mesmo GitHub, e varia entre pessoas", () => {
    expect(tomDe("clehdev")).toEqual(tomDe("ClehDev"));
    const tons = new Set(
      ["clehdev", "brunnalimadev", "ivella01", "leegzmesdev", "kakalpdev", "amandaassis88"].map(
        (g) => tomDe(g).fundo,
      ),
    );
    expect(tons.size).toBeGreaterThan(3);
  });
});
