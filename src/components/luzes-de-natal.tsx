import { useEffect, useRef, useState } from "react";

import { luzesNoAr } from "@/lib/presente";

import "./luzes-de-natal.css";

/**
 * O cordão de luzes de Natal que fica pendurado logo abaixo do cabeçalho, nos
 * dois sites. Fica por cima de tudo (de qualquer tema) e não pega cliques.
 * Com "reduzir movimento" no sistema, as lâmpadas ficam acesas, sem piscar.
 * Some sozinho depois do Dia de Reis: 07/01/2027, 00:00 em Brasília.
 */

const CORES = ["#ffd35a", "#ff4d5e", "#4fdc8a", "#5aaeff", "#ffa13c"];
const ALTURA = 46;
const PRESO = 3;

type Lampada = {
  x: number;
  y: number;
  giro: number;
  cor: string;
  indiceDaCor: number;
  atraso: number;
};

function montar(largura: number) {
  const vaos = Math.max(2, Math.round(largura / 190));
  const passo = largura / vaos;
  const caida = Math.min(20, Math.max(10, passo * 0.09));
  const fios: string[] = [];
  const lampadas: Lampada[] = [];
  let n = 0;
  for (let v = 0; v < vaos; v++) {
    const x0 = v * passo;
    const x1 = x0 + passo;
    const cx = (x0 + x1) / 2;
    const cy = PRESO + caida * 2;
    fios.push(
      `M${x0.toFixed(1)} ${PRESO} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} ${PRESO}`,
    );
    const porVao = passo > 150 ? 5 : 4;
    for (let i = 1; i <= porVao; i++) {
      const t = i / (porVao + 1);
      const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
      const y = (1 - t) * (1 - t) * PRESO + 2 * (1 - t) * t * cy + t * t * PRESO;
      // Inclinação do fio naquele ponto: a lâmpada acompanha um pouco a curva.
      const dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx);
      const dy = 2 * (1 - t) * (cy - PRESO) + 2 * t * (PRESO - cy);
      const giro = (Math.atan2(dy, dx) * 180) / Math.PI;
      lampadas.push({
        x,
        y,
        giro: giro * 0.6,
        cor: CORES[n % CORES.length] ?? "#ffd35a",
        indiceDaCor: n % CORES.length,
        atraso: (n * 0.37) % 2.6,
      });
      n++;
    }
  }
  return { fios, lampadas };
}

export function LuzesDeNatal({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [largura, setLargura] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const medir = () => setLargura(Math.round(el.getBoundingClientRect().width));
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  if (!luzesNoAr()) return null;
  const { fios, lampadas } = largura > 0 ? montar(largura) : { fios: [], lampadas: [] };

  return (
    <div ref={ref} className={"luzes-natal " + className} aria-hidden="true">
      {largura > 0 && (
        <svg width={largura} height={ALTURA} viewBox={`0 0 ${largura} ${ALTURA}`}>
          <defs>
            {CORES.map((cor, i) => (
              <radialGradient key={cor} id={`luzes-natal-brilho-${i}`}>
                <stop offset="0" stopColor="#fff" stopOpacity="0.85" />
                <stop offset="0.3" stopColor={cor} stopOpacity="0.55" />
                <stop offset="1" stopColor={cor} stopOpacity="0" />
              </radialGradient>
            ))}
          </defs>
          {fios.map((d, i) => (
            <path key={i} d={d} className="luzes-natal-fio" />
          ))}
          {lampadas.map((l, i) => (
            <g
              key={i}
              className="luzes-natal-lampada"
              transform={`translate(${l.x.toFixed(1)} ${l.y.toFixed(1)}) rotate(${l.giro.toFixed(1)})`}
              style={{ color: l.cor, animationDelay: `${l.atraso.toFixed(2)}s` }}
            >
              <circle
                className="luzes-natal-halo"
                cx="0"
                cy="11"
                r="13"
                fill={`url(#luzes-natal-brilho-${l.indiceDaCor})`}
              />
              <rect x="-2.6" y="0" width="5.2" height="5" rx="1.2" className="luzes-natal-bocal" />
              <path
                className="luzes-natal-vidro"
                d="M-3.6 5 C-5.2 8.5 -5.6 13 -3 16.2 C-1.4 18.2 1.4 18.2 3 16.2 C5.6 13 5.2 8.5 3.6 5 Z"
              />
              <ellipse cx="-1.3" cy="9.5" rx="0.9" ry="2.4" className="luzes-natal-reflexo" />
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}
