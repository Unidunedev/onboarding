import type { EscolaCasa } from "@/lib/database.types";
import { CASAS } from "./casas";

/**
 * Os brasões das casas, desenhados em SVG (escudo + símbolo).
 * Deploy: foguete-espada saindo das chamas. Pair: duas xícaras brindando.
 * Força Bruta: raio com cabeça de carneiro. Recursão: a espiral que se repete.
 */
const ESCUDO = "M-62,0 H62 V70 C62,120 30,145 0,160 C-30,145 -62,120 -62,70 Z";
const FILETE = "M-52,10 H52 V70 C52,113 25,134 0,148 C-25,134 -52,113 -52,70 Z";
const ESPIRAL =
  "M0,0 a3,3 0 0 1 3,3 a5,5 0 0 1 -5,5 a8,8 0 0 1 -8,-8 a13,13 0 0 1 13,-13 a21,21 0 0 1 21,21 a34,34 0 0 1 -34,34";

function Xicara({ transform }: { transform: string }) {
  return (
    <g transform={transform}>
      <path d="M-18,-20 H18 L14,16 C13,22 8,24 2,24 H-2 C-8,24 -13,22 -14,16 Z" fill="#4A2E1F" />
      <path d="M17,-12 C30,-10 30,8 15,8" fill="none" stroke="#4A2E1F" strokeWidth={4} />
    </g>
  );
}

function Simbolo({ casa }: { casa: EscolaCasa }) {
  switch (casa) {
    case "deploy":
      return (
        <>
          <path
            d="M-26,132 C-30,112 -14,104 -12,90 C-4,102 -2,108 0,98 C4,108 10,102 12,90 C14,104 30,112 26,132 Z"
            fill="#F2C14E"
            stroke="#2B2B2B"
            strokeWidth={2}
          />
          <path d="M-12,82 L-26,102 L-12,98 Z M12,82 L26,102 L12,98 Z" fill="#2B2B2B" />
          <path
            d="M0,20 C10,32 12,50 12,72 L12,98 L-12,98 L-12,72 C-12,50 -10,32 0,20 Z"
            fill="#F3E6C8"
            stroke="#2B2B2B"
            strokeWidth={2.5}
          />
          <circle cx={0} cy={56} r={6} fill="#2B2B2B" />
          <rect x={-7} y={98} width={14} height={8} fill="#2B2B2B" />
        </>
      );
    case "pair":
      return (
        <>
          <path
            d="M0,62 C-14,50 -20,40 -12,32 C-6,26 0,30 0,36 C0,30 6,26 12,32 C20,40 14,50 0,62 Z"
            fill="none"
            stroke="#4A2E1F"
            strokeWidth={3}
          />
          <Xicara transform="translate(-20,100) rotate(14) scale(-1,1)" />
          <Xicara transform="translate(20,100) rotate(-14)" />
        </>
      );
    case "forca":
      return (
        <>
          <path d="M8,50 L-18,98 L0,98 L-10,140 L22,82 L4,82 L16,50 Z" fill="#2E3236" />
          <ellipse cx={4} cy={40} rx={12} ry={15} fill="#2E3236" />
          <path
            d="M-6,32 C-22,22 -34,34 -27,45 C-22,52 -13,49 -14,42"
            fill="none"
            stroke="#2E3236"
            strokeWidth={5}
            strokeLinecap="round"
          />
          <path
            d="M14,32 C30,22 42,34 35,45 C30,52 21,49 22,42"
            fill="none"
            stroke="#2E3236"
            strokeWidth={5}
            strokeLinecap="round"
          />
          <circle cx={-1} cy={40} r={2.2} fill="#9BE22D" />
          <circle cx={9} cy={40} r={2.2} fill="#9BE22D" />
        </>
      );
    case "recursao":
      return (
        <g transform="translate(0,78) scale(1.7) translate(-7,-14.5)">
          <path d={ESPIRAL} fill="none" stroke="#2E3236" strokeWidth={2.2} strokeLinecap="round" />
          <path d={ESPIRAL} fill="none" stroke="#F3E6C8" strokeWidth={0.8} strokeLinecap="round" />
          <circle cx={0} cy={0} r={1.6} fill="#F3E6C8" />
        </g>
      );
  }
}

export function Brasao({
  casa,
  largura = 56,
  rotulo,
  className,
}: {
  casa: EscolaCasa;
  largura?: number;
  /** Texto para leitores de tela. Sem rótulo, o brasão é decorativo. */
  rotulo?: string;
  className?: string;
}) {
  const c = CASAS[casa];
  const filete = casa === "deploy" ? "#F2C14E" : c.escuro;
  return (
    <svg
      className={className}
      viewBox="-70 -8 140 176"
      width={largura}
      height={Math.round((largura * 176) / 140)}
      role={rotulo ? "img" : undefined}
      aria-label={rotulo}
      aria-hidden={rotulo ? undefined : true}
    >
      <path d={ESCUDO} fill={c.cor} stroke={c.escuro} strokeWidth={4} />
      <path d={FILETE} fill="none" stroke={filete} strokeWidth={1.5} />
      <Simbolo casa={casa} />
    </svg>
  );
}
