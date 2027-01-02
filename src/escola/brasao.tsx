import type { EscolaCasa } from "@/lib/database.types";
import { MEDALHOES_DAS_CASAS } from "./arte-da-escola";
import { CASAS } from "./casas";

/**
 * Escudo e animais em traço plano, com silhuetas legíveis também no placar.
 */
const ESCUDO = "M-62,0 H62 V70 C62,120 30,145 0,160 C-30,145 -62,120 -62,70 Z";
const FILETE = "M-52,10 H52 V70 C52,113 25,134 0,148 C-25,134 -52,113 -52,70 Z";
const COBRA =
  "M21 29 C0 16 -25 22 -37 37 C-51 56 -27 75 -4 80 C14 84 27 91 21 101 C16 109 4 110 -8 108 C-22 106 -31 119 -13 130 Q-19 119 -8 120 C17 125 37 114 38 98 C41 79 24 70 6 66 C-14 61 -28 55 -23 44 C-18 34 1 30 15 45Z";

function Simbolo({ casa }: { casa: EscolaCasa }) {
  const tinta = CASAS[casa].escuro;

  switch (casa) {
    case "deploy":
      return (
        <g strokeLinejoin="round">
          <path
            d="M0 21 C-13 19 -26 25 -32 36 L-42 35 L-39 50 L-47 61 L-41 72 L-45 86 L-34 91 L-35 105 L-23 108 L-18 119 L-8 117 L0 129 L8 117 L18 119 L23 108 L35 105 L34 91 L45 86 L41 72 L47 61 L39 50 L42 35 L32 36 C26 25 13 19 0 21Z"
            fill="#E9AA42"
            stroke={tinta}
            strokeWidth={4}
          />
          <path
            d="M-27 55 C-39 44 -30 33 -21 38 L-15 44 Q0 36 15 44 L21 38 C30 33 39 44 27 55 L29 73 Q26 86 19 89 Q15 105 0 108 Q-15 105 -19 89 Q-26 86 -29 73Z"
            fill="#F8E3A9"
            stroke={tinta}
            strokeWidth={3.5}
          />
          <path d="M-21 61 L-9 65 L-12 71 L-19 68Z M21 61 L9 65 L12 71 L19 68Z" fill={tinta} />
          <path
            d="M-8 82 Q0 78 8 82 Q7 88 0 90 Q-7 88 -8 82Z M0 89 V96 M-12 95 Q-7 101 0 96 Q7 101 12 95"
            fill={tinta}
            stroke={tinta}
            strokeWidth={2.8}
            strokeLinecap="round"
          />
          <path d="M-36 76 L-29 89 M36 76 L29 89" fill="none" stroke={tinta} strokeWidth={2.4} />
        </g>
      );
    case "forca":
      return (
        <g strokeLinejoin="round">
          <path d={COBRA} fill="#E9EEDC" stroke={tinta} strokeWidth={4} />
          <path
            d="M38 44 L46 49 L49 48 M46 49 L47 53"
            fill="none"
            stroke={tinta}
            strokeWidth={2.8}
            strokeLinecap="round"
          />
          <path
            d="M6 32 Q19 19 31 26 Q41 31 43 44 Q31 51 19 46 Q11 42 6 32Z"
            fill="#E9EEDC"
            stroke={tinta}
            strokeWidth={4}
          />
          <circle cx={30} cy={34} r={3.3} fill={tinta} />
        </g>
      );
    case "pair":
      return (
        <g strokeLinejoin="round">
          <circle cx={-26} cy={46} r={13} fill={tinta} />
          <circle cx={26} cy={46} r={13} fill={tinta} />
          <path
            d="M-33 53 Q-28 32 0 33 Q28 32 33 53 C40 75 25 91 15 107 Q11 124 0 126 Q-11 124 -15 107 C-25 91 -40 75 -33 53Z"
            fill="#F7EDD5"
            stroke={tinta}
            strokeWidth={4}
          />
          <path
            d="M-28 43 C-36 50 -37 66 -29 82 Q-18 98 -11 111 L-8 101 Q-15 79 -13 63 L-10 36 Q-21 37 -28 43Z M28 43 C36 50 37 66 29 82 Q18 98 11 111 L8 101 Q15 79 13 63 L10 36 Q21 37 28 43Z"
            fill={tinta}
          />
          <path d="M-10 110 Q0 105 10 110 L7 117 Q0 123 -7 117Z" fill={tinta} />
          <path
            d="M-25 65 L-18 68 M25 65 L18 68"
            stroke="#F7EDD5"
            strokeWidth={3}
            strokeLinecap="round"
          />
        </g>
      );
    case "recursao":
      return (
        <g stroke={tinta} strokeLinejoin="round">
          <path
            d="M0 67 Q-20 61 -44 35 L-43 52 L-33 61 L-46 57 L-42 71 L-29 77 L-40 76 L-34 88 L-23 92 L-29 95 L-21 102 L-9 101 L-16 119 L0 131 L16 119 L9 101 L21 102 L29 95 L23 92 L34 88 L40 76 L29 77 L42 71 L46 57 L33 61 L43 52 L44 35 Q20 61 0 67Z"
            fill="#EDD197"
            strokeWidth={4}
          />
          <path
            d="M-25 63 Q-19 75 -9 79 M25 63 Q19 75 9 79 M-26 85 L-16 90 M26 85 L16 90 M0 107 V122"
            fill="none"
            strokeWidth={2.8}
            strokeLinecap="round"
          />
          <path
            d="M-11 67 L-6 56 Q-3 40 9 40 Q24 40 24 54 L27 59 L16 59 Q10 67 7 80Z"
            fill="#F7EDD5"
            strokeWidth={3.5}
          />
          <path d="M17 51 Q30 50 29 59 L25 65 L22 60 L15 59Z" fill="#E9AA42" strokeWidth={2.5} />
          <circle cx={11} cy={50} r={2.6} fill={tinta} stroke="none" />
        </g>
      );
  }
}

export function MedalhaoDaCasa({
  casa,
  largura,
  rotulo = "",
  className,
}: {
  casa: EscolaCasa;
  largura: number;
  rotulo?: string;
  className?: string;
}) {
  return (
    <img
      className={className}
      src={MEDALHOES_DAS_CASAS[casa]}
      width={largura}
      height={largura}
      alt={rotulo}
      decoding="async"
    />
  );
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
