import type { EscolaAvatarCustom } from "@/lib/database.types";

/**
 * O avatarzinho "Customizado": montado peça por peça, no mesmo traço dos avatares
 * da matrícula (contorno escuro, formas redondas). O cachecol fica na cor da casa.
 */
export const CABELOS: Record<
  string,
  {
    nome: string;
    atras: string;
    frente: string;
    orelhas?: string;
    dentro?: string;
    capuz?: boolean;
  }
> = {
  rabo: {
    nome: "Rabo de cavalo",
    atras: "M84 40 C112 30 118 72 100 98 C96 82 92 66 84 58 Z",
    frente: "M26 60 C22 30 44 20 62 22 C84 22 98 38 94 60 C86 46 72 40 58 42 C44 42 34 48 26 60 Z",
  },
  cachos: {
    nome: "Cachos longos",
    atras:
      "M18 70 C8 34 36 14 60 16 C86 14 112 34 102 70 C108 92 104 112 92 118 C86 104 36 104 28 118 C16 112 12 92 18 70 Z",
    frente:
      "M24 62 C22 32 44 20 62 22 C84 22 100 36 96 62 C92 50 84 44 76 42 C74 50 66 52 58 46 C50 52 38 52 34 46 C30 50 26 56 24 62 Z",
  },
  curto: {
    nome: "Curto",
    atras: "M0 0",
    frente:
      "M26 58 C24 30 44 18 62 20 C84 20 98 34 94 58 C90 48 84 42 76 40 C66 46 48 46 34 44 C30 48 28 52 26 58 Z",
  },
  black: {
    nome: "Black",
    atras: "M14 58 C8 14 112 14 106 58 C110 80 96 92 84 86 L36 86 C24 92 10 80 14 58 Z",
    frente: "M26 54 C30 34 90 34 94 54 C84 46 36 46 26 54 Z",
  },
  coque: {
    nome: "Coque",
    atras: "M44 24 A16 15 0 1 1 76 24 Z",
    frente: "M26 58 C24 32 44 22 60 22 C76 22 96 32 94 58 C84 44 36 44 26 58 Z",
  },
  careca: {
    nome: "Raspado",
    atras: "M0 0",
    frente: "M27 62 C26 52 30 46 35 43 L35 60 Z M93 62 C94 52 90 46 85 43 L85 60 Z",
  },
  coelho: {
    nome: "Capuz de coelho",
    capuz: true,
    atras: "M18 66 C14 24 106 24 102 66 C104 92 90 104 60 104 C30 104 16 92 18 66 Z",
    frente: "M24 52 C30 26 90 26 96 52 C86 42 74 38 60 38 C46 38 34 42 24 52 Z",
    orelhas: "M38 32 C28 -4 44 -12 50 28 Z M70 28 C76 -12 92 -4 82 32 Z",
    dentro: "M40 26 C35 4 43 0 46 24 Z M74 24 C77 0 85 4 80 26 Z",
  },
  raposa: {
    nome: "Capuz de raposa",
    capuz: true,
    atras: "M18 66 C14 24 106 24 102 66 C104 92 90 104 60 104 C30 104 16 92 18 66 Z",
    frente: "M24 52 C30 26 90 26 96 52 C86 42 74 38 60 38 C46 38 34 42 24 52 Z",
    orelhas: "M28 42 L30 2 L56 30 Z M64 30 L90 2 L92 42 Z",
    dentro: "M33 34 L34 14 L48 29 Z M72 29 L86 14 L87 34 Z",
  },
};
export const CORES_CABELO = ["#2b1d16", "#6a3b22", "#c2571f", "#e2a64b", "#f3efe6", "#8e7cc3"];
export const PELES = ["#f6d3b3", "#eab48e", "#c98b62", "#9a6142", "#6b412b"];
export const ROUPAS_CUSTOM = ["#f3efe6", "#2e3236", "#5b6399", "#c0aede", "#4db6ac", "#e07a5f"];
export const DETALHES: [string, string][] = [
  ["nada", "Nada"],
  ["oculos", "Óculos"],
  ["laco", "Laço"],
];
const LACO = "M80 30 L96 22 L94 40 Z M80 30 L72 16 L88 18 Z";
const TRACO = "#2b2418";

export const CUSTOM_PADRAO: EscolaAvatarCustom = {
  cabelo: "curto",
  cor: 0,
  pele: 2,
  roupa: 2,
  detalhe: "nada",
};

/** Peças fora da lista voltam para o padrão (a ficha vem do banco). */
export function pecasValidas(
  p: Partial<EscolaAvatarCustom> | null | undefined,
): EscolaAvatarCustom {
  const n = (v: unknown, max: number, padrao: number) =>
    typeof v === "number" && Number.isInteger(v) && v >= 0 && v < max ? v : padrao;
  return {
    cabelo: p?.cabelo && p.cabelo in CABELOS ? p.cabelo : CUSTOM_PADRAO.cabelo,
    cor: n(p?.cor, CORES_CABELO.length, CUSTOM_PADRAO.cor),
    pele: n(p?.pele, PELES.length, CUSTOM_PADRAO.pele),
    roupa: n(p?.roupa, ROUPAS_CUSTOM.length, CUSTOM_PADRAO.roupa),
    detalhe:
      p?.detalhe && DETALHES.some(([id]) => id === p.detalhe) ? p.detalhe : CUSTOM_PADRAO.detalhe,
  };
}

/** O boneco customizado de corpo inteiro (viewBox 120 × 200, pés no chão). */
export function BonecoCustom({
  pecas,
  corDaCasa,
  escuroDaCasa,
}: {
  pecas: EscolaAvatarCustom;
  corDaCasa?: string | null;
  escuroDaCasa?: string | null;
}) {
  const p = pecasValidas(pecas);
  const c = CABELOS[p.cabelo]!;
  const roupa = ROUPAS_CUSTOM[p.roupa]!;
  const pele = PELES[p.pele]!;
  const cabelo = c.capuz ? (roupa === "#f3efe6" ? "#e9e2d4" : roupa) : CORES_CABELO[p.cor]!;
  const cachecol = corDaCasa ?? "#b9b2d6";
  const cachecolEscuro = escuroDaCasa ?? "#8a84ad";
  const detalhe = p.roupa === 1 ? "#5b6188" : "rgba(43,36,24,.35)";
  const s = { stroke: TRACO, strokeWidth: 2.2 };
  return (
    <svg viewBox="0 -24 120 204" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <path d={c.atras} fill={cabelo} {...s} />
      <g className="avatarzinho-perna">
        <rect x={45} y={140} width={12} height={27} rx={5} fill="#3b3f5c" {...s} />
        <ellipse cx={49} cy={168} rx={9} ry={5} fill={TRACO} />
      </g>
      <g className="avatarzinho-perna avatarzinho-perna--oposta">
        <rect x={63} y={140} width={12} height={27} rx={5} fill="#3b3f5c" {...s} />
        <ellipse cx={71} cy={168} rx={9} ry={5} fill={TRACO} />
      </g>
      {["M38 112 C28 120 25 132 28 142", "M82 112 C92 120 95 132 92 142"].map((d) => (
        <g key={d}>
          <path d={d} fill="none" stroke={TRACO} strokeWidth={15} strokeLinecap="round" />
          <path d={d} fill="none" stroke={roupa} strokeWidth={10.5} strokeLinecap="round" />
        </g>
      ))}
      <circle cx={28} cy={146} r={6} fill={pele} {...s} />
      <circle cx={92} cy={146} r={6} fill={pele} {...s} />
      <path d="M34 148 C32 118 42 100 60 100 C78 100 88 118 86 148 Z" fill={roupa} {...s} />
      <path d="M60 114 V146" stroke={detalhe} strokeWidth={2} />
      <rect
        x={46}
        y={128}
        width={28}
        height={10}
        rx={4}
        fill="none"
        stroke={detalhe}
        strokeWidth={2}
      />
      <path d="M40 102 Q60 116 80 102 L82 110 Q60 126 38 110 Z" fill={cachecol} {...s} />
      <path d="M66 116 L70 136 L78 134 L74 114 Z" fill={cachecol} {...s} />
      <path d="M44 108 Q60 119 76 108" fill="none" stroke={cachecolEscuro} strokeWidth={2.5} />
      {!c.capuz && (
        <>
          <circle cx={26} cy={64} r={7} fill={pele} {...s} />
          <circle cx={94} cy={64} r={7} fill={pele} {...s} />
        </>
      )}
      <circle cx={60} cy={60} r={34} fill={pele} {...s} />
      <ellipse cx={48} cy={66} rx={3.3} ry={4} fill={TRACO} />
      <ellipse cx={72} cy={66} rx={3.3} ry={4} fill={TRACO} />
      <circle cx={49.2} cy={64.4} r={1.1} fill="#fff" />
      <circle cx={73.2} cy={64.4} r={1.1} fill="#fff" />
      <ellipse cx={41} cy={75} rx={6} ry={3.5} fill="#f29c9c" opacity={0.55} />
      <ellipse cx={79} cy={75} rx={6} ry={3.5} fill="#f29c9c" opacity={0.55} />
      <path
        d="M53 78 Q60 84 67 78"
        fill="none"
        stroke={TRACO}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <path d={c.frente} fill={cabelo} {...s} />
      {c.orelhas && <path d={c.orelhas} fill={cabelo} {...s} />}
      {c.dentro && <path d={c.dentro} fill="#f6b8c4" />}
      {p.detalhe === "laco" && !c.capuz && (
        <path d={LACO} fill={cachecol} stroke={TRACO} strokeWidth={2} />
      )}
      {p.detalhe === "oculos" && (
        <g fill="rgba(255,255,255,.18)" stroke={TRACO} strokeWidth={2}>
          <circle cx={48} cy={66} r={8.5} />
          <circle cx={72} cy={66} r={8.5} />
          <path d="M56.5 66 H63.5" />
        </g>
      )}
    </svg>
  );
}
