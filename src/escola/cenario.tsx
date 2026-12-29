/**
 * Peças do cenário da Escola: o céu estrelado, os passarinhos de papel que levam
 * as cartas e o castelo. Tudo em SVG, com animações que param para quem pede
 * menos movimento (styles-escola.css).
 */
const ESTRELAS: [number, number, number, number][] = [
  [4, 12, 1.6, 0],
  [12, 5, 1.2, 0.8],
  [19, 18, 1.8, 1.6],
  [28, 8, 1.2, 0.3],
  [36, 15, 1.5, 2.1],
  [45, 4, 1.9, 0.4],
  [53, 13, 1.3, 1.2],
  [61, 7, 1.7, 2.4],
  [69, 19, 1.3, 1],
  [77, 6, 1.5, 1.8],
  [84, 14, 1.4, 0.6],
  [92, 9, 1.6, 2.2],
  [97, 22, 1.2, 1.4],
  [8, 30, 1.3, 2.8],
  [88, 33, 1.5, 0.9],
];

export function CeuEstrelado({ className = "" }: { className?: string }) {
  return (
    <svg className={`escola-ceu ${className}`} aria-hidden="true" preserveAspectRatio="none">
      <g fill="#f6dc9a">
        {ESTRELAS.map(([x, y, r, atraso]) => (
          <circle
            key={`${x}-${y}`}
            className="escola-pisca"
            cx={`${x}%`}
            cy={`${y}%`}
            r={r}
            style={{ animationDelay: `${atraso}s` }}
          />
        ))}
      </g>
    </svg>
  );
}

/** O passarinho de papel. Com carta, leva o envelope com o lacre vermelho. */
export function PassaroDePapel({
  largura = 56,
  comCarta = false,
  comLanterna = false,
}: {
  largura?: number;
  comCarta?: boolean;
  comLanterna?: boolean;
}) {
  return (
    <svg width={largura} height={Math.round(largura * 0.95)} viewBox="0 0 46 44" aria-hidden="true">
      <polygon points="2,14 26,2 18,20" fill="#f3e6c8" />
      <polygon points="18,20 26,2 32,22" fill="#d9c79f" />
      <polygon points="32,22 44,12 38,26" fill="#f3e6c8" />
      {(comCarta || comLanterna) && (
        <line x1={20} y1={22} x2={20} y2={29} stroke="#8a7a5a" strokeWidth={1.1} />
      )}
      {comCarta && (
        <>
          <rect x={10} y={29} width={21} height={13} rx={1.5} fill="#f3e6c8" />
          <polygon points="10,29.5 20.5,36 31,29.5" fill="#e6d5b0" />
          <circle cx={20.5} cy={35.5} r={2.8} fill="#9b2d2a" />
        </>
      )}
      {comLanterna && (
        <>
          <circle cx={20} cy={34} r={9} fill="#f6dc9a" opacity={0.18} />
          <circle className="escola-chama" cx={20} cy={34} r={5} fill="#f6dc9a" />
        </>
      )}
    </svg>
  );
}

/** A silhueta do castelo, com as janelas acesas e a porta de luz. */
export function Castelo({ className = "" }: { className?: string }) {
  const janelas: [number, number, number][] = [
    [34, 130, 0],
    [52, 190, 0.6],
    [245, 70, 1.1],
    [245, 160, 0.3],
    [130, 170, 1.5],
    [370, 180, 0.9],
    [456, 150, 1.8],
    [460, 230, 0.2],
  ];
  return (
    <svg className={className} viewBox="0 -110 520 550" aria-hidden="true">
      <g fill="#0f1330">
        <rect x={50} y={170} width={420} height={270} />
        <rect x={10} y={80} width={80} height={360} />
        <polygon points="0,80 50,-10 100,80" />
        <rect x={430} y={100} width={80} height={340} />
        <polygon points="420,100 470,12 520,100" />
        <rect x={200} y={30} width={120} height={410} />
        <polygon points="186,30 260,-100 334,30" />
        <rect x={110} y={130} width={60} height={310} />
        <polygon points="102,130 140,68 178,130" />
        <rect x={350} y={140} width={56} height={300} />
        <polygon points="342,140 378,80 414,140" />
      </g>
      <path d="M220 440 V360 C220 320 300 320 300 360 V440 Z" fill="#e8a54b" />
      <path
        className="escola-chama"
        d="M220 440 V360 C220 320 300 320 300 360 V440 Z"
        fill="#f6dc9a"
        opacity={0.5}
      />
      <g fill="#e8c26a">
        {janelas.map(([x, y, atraso]) => (
          <rect
            key={`${x}-${y}`}
            className="escola-chama"
            x={x}
            y={y}
            width={14}
            height={22}
            rx={7}
            style={{ animationDelay: `${atraso}s` }}
          />
        ))}
      </g>
    </svg>
  );
}
