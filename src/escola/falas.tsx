import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

import type { Mensagem } from "./api";
import { nomeDe } from "./comum";

/** Quanto tempo a fala fica em cima da cabeça: mais para texto longo, com limite. */
export function tempoDaFala(texto: string): number {
  return Math.min(10_000, 4_000 + texto.length * 60);
}

/**
 * As falas de agora: a última mensagem nova de cada pessoa, enquanto ainda está no ar.
 * O que já estava na conversa quando a cena abriu não vira fala.
 */
export function useFalas(mensagens: Mensagem[], carregou: boolean): Record<string, string> {
  const [falas, setFalas] = useState<Record<string, { id: number; texto: string }>>({});
  const vistas = useRef<Set<number> | null>(null);
  const relogios = useRef<number[]>([]);
  useEffect(() => {
    if (!carregou) return;
    if (!vistas.current) {
      vistas.current = new Set(mensagens.map((m) => m.id));
      return;
    }
    for (const m of mensagens) {
      if (vistas.current.has(m.id)) continue;
      vistas.current.add(m.id);
      setFalas((atual) => ({ ...atual, [m.github]: { id: m.id, texto: m.texto } }));
      const relogio = window.setTimeout(() => {
        setFalas((atual) => {
          if (atual[m.github]?.id !== m.id) return atual;
          const resto = { ...atual };
          delete resto[m.github];
          return resto;
        });
      }, tempoDaFala(m.texto));
      relogios.current.push(relogio);
    }
  }, [mensagens, carregou]);
  useEffect(() => () => relogios.current.forEach((r) => window.clearTimeout(r)), []);
  return Object.fromEntries(Object.entries(falas).map(([github, f]) => [github, f.texto]));
}

/**
 * O tom de cada pessoa na conversa: o balão fica levemente colorido e o nome na
 * conversa usa a mesma cor. Sai do GitHub, então é igual em todas as telas.
 */
const TONS = [
  { fundo: "#fbe3e1", borda: "#e58f87", nome: "#f3a49c", escuro: "#a8413a" }, // rosa
  { fundo: "#fcecd2", borda: "#e3a24a", nome: "#f0bd6e", escuro: "#8f5a12" }, // âmbar
  { fundo: "#e2f3e4", borda: "#6fbf7d", nome: "#8fd59b", escuro: "#2f7a3d" }, // menta
  { fundo: "#e0edfb", borda: "#6f9fe0", nome: "#93b9f0", escuro: "#2d5fa6" }, // céu
  { fundo: "#ece4fa", borda: "#9e83dc", nome: "#b9a2ee", escuro: "#5f43a3" }, // lilás
  { fundo: "#fde6d6", borda: "#ec9561", nome: "#f6ae82", escuro: "#a0501f" }, // pêssego
  { fundo: "#dcf2f0", borda: "#4fb3aa", nome: "#7fd0c7", escuro: "#1f7068" }, // água
  { fundo: "#eef4d6", borda: "#a5bf4a", nome: "#c2d872", escuro: "#5c7414" }, // lima
  { fundo: "#f9e0ee", borda: "#d77fb0", nome: "#ec9fca", escuro: "#9a3570" }, // framboesa
  { fundo: "#f1ebdf", borda: "#b59c76", nome: "#d5bf98", escuro: "#6e5a3a" }, // areia
] as const;

export function tomDe(github: string) {
  let h = 5381;
  for (const letra of github.toLowerCase()) h = ((h << 5) + h + letra.charCodeAt(0)) >>> 0;
  return TONS[h % TONS.length]!;
}

/** O balão em cima da cabeça: cresce com o texto até um limite; o resto fica na conversa. */
export function Fala({ texto, github }: { texto: string; github: string }) {
  // só o primeiro nome, como numa conversa: "Cleh: bora estudar?"
  const nome = nomeDe(github).split(" ")[0];
  const tom = tomDe(github);
  const estilo = { "--fala-fundo": tom.fundo, "--fala-borda": tom.borda } as CSSProperties;
  return (
    <span className="escola-fala" role="status" style={estilo}>
      <span className="escola-fala-texto">
        <b className="escola-fala-nome" style={{ color: tom.escuro }}>
          {nome}:
        </b>{" "}
        {texto}
      </span>
    </span>
  );
}

type Caixa = { left: number; right: number; top: number; bottom: number };
const FOLGA = 4;
const cruza = (a: Caixa, b: Caixa) =>
  a.left < b.right + FOLGA &&
  a.right > b.left - FOLGA &&
  a.top < b.bottom + FOLGA &&
  a.bottom > b.top - FOLGA;

/**
 * Quando duas pessoas perto uma da outra falam ao mesmo tempo, os balões não se cobrem:
 * o de baixo fica no lugar e o que encostar nele sobe o necessário. Refaz a conta a cada
 * quadro enquanto houver balão (as pessoas podem estar andando).
 */
export function useBaloesSemSobrepor(cena: RefObject<HTMLElement | null>, ativo: boolean) {
  useEffect(() => {
    if (!ativo) return;
    let quadro = 0;
    const arrumar = () => {
      const el = cena.current;
      if (el) {
        const baloes = [...el.querySelectorAll<HTMLElement>(".escola-fala")];
        const caixas = baloes.map((b) => {
          const sobe = Number.parseFloat(b.style.getPropertyValue("--fala-sobe") || "0");
          const r = b.getBoundingClientRect();
          // a posição de antes de subir, para a conta não acumular
          return {
            b,
            r: { left: r.left, right: r.right, top: r.top + sobe, bottom: r.bottom + sobe },
          };
        });
        caixas.sort((a, c) => c.r.bottom - a.r.bottom);
        const postos: Caixa[] = [];
        for (const { b, r } of caixas) {
          let caixa = r;
          let sobe = 0;
          for (let volta = 0; volta < 8; volta++) {
            const bate = postos.find((p) => cruza(caixa, p));
            if (!bate) break;
            // deixa espaço para a pontinha do balão de cima
            const d = caixa.bottom - (bate.top - FOLGA - 10);
            sobe += d;
            caixa = { ...caixa, top: caixa.top - d, bottom: caixa.bottom - d };
          }
          const valor = `${Math.round(sobe)}px`;
          if (b.style.getPropertyValue("--fala-sobe") !== valor)
            b.style.setProperty("--fala-sobe", valor);
          postos.push(caixa);
        }
      }
      quadro = window.requestAnimationFrame(arrumar);
    };
    quadro = window.requestAnimationFrame(arrumar);
    return () => window.cancelAnimationFrame(quadro);
  }, [cena, ativo]);
}
