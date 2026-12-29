import { useEffect, useRef, useState } from "react";

import type { Mensagem } from "./api";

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

/** O balão em cima da cabeça: cresce com o texto até um limite; o resto fica na conversa. */
export function Fala({ texto }: { texto: string }) {
  return (
    <span className="escola-fala" role="status">
      <span className="escola-fala-texto">{texto}</span>
    </span>
  );
}
