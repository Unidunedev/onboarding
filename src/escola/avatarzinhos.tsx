import type { CSSProperties } from "react";

/**
 * Os avatarzinhos de corpo inteiro da Praça e do lado de fora do castelo.
 *
 * As imagens moram em src/assets/avatarzinhos/<categoria>-<número>.png
 * (PNG transparente, 512 × 768, pés na borda de baixo). Basta colocar o arquivo
 * na pasta: ele aparece sozinho na escolha do avatarzinho. O nome do arquivo é o
 * mesmo do avatar do onboarding que ele representa (feminino-07 ↔ /avatares/feminino/07.svg),
 * então a pessoa já chega com o avatarzinho certo sugerido.
 *
 * Enquanto a imagem de um avatar não chega, aparece o provisório: a silhueta com o
 * rosto do próprio avatar do onboarding.
 */
const ARQUIVOS = import.meta.glob<string>("../assets/avatarzinhos/*.png", {
  eager: true,
  query: "?url",
  import: "default",
});

export const PADRAO_AVATARZINHO = /^[a-z]+-[0-9]{2}$/;

/** id → endereço da imagem, só dos que já existem. */
export const AVATARZINHOS: Record<string, string> = Object.fromEntries(
  Object.entries(ARQUIVOS).flatMap(([caminho, url]) => {
    const id =
      caminho
        .split("/")
        .pop()
        ?.replace(/\.png$/, "") ?? "";
    return PADRAO_AVATARZINHO.test(id) ? [[id, url]] : [];
  }),
);

export const CATEGORIAS_DO_AVATARZINHO: { id: string; nome: string }[] = [
  { id: "feminino", nome: "Feminino" },
  { id: "masculino", nome: "Masculino" },
  { id: "fofinhos", nome: "Fofinhos" },
  { id: "anime", nome: "Anime" },
  { id: "robos", nome: "Robôs" },
  { id: "serios", nome: "Sérios" },
  { id: "pixel", nome: "Pixel" },
  { id: "emoji", nome: "Emoji" },
];

const ESTILO_DICEBEAR: Record<string, string> = {
  "bottts-neutral": "robos",
  lorelei: "anime",
  notionists: "serios",
  "pixel-art": "pixel",
  "fun-emoji": "emoji",
};

/** O avatarzinho que combina com o avatar escolhido no onboarding (ou null). */
export function avatarzinhoDoAvatar(avatar: string | undefined | null): string | null {
  if (!avatar) return null;
  const local = /^\/avatares\/([a-z]+)\/(\d{2})\.svg$/.exec(avatar);
  if (local) return `${local[1]}-${local[2]}`;
  try {
    const url = new URL(avatar);
    if (url.hostname !== "api.dicebear.com") return null;
    const estilo = url.pathname.split("/")[2] ?? "";
    const categoria = ESTILO_DICEBEAR[estilo];
    const numero = /(\d+)$/.exec(url.searchParams.get("seed") ?? "")?.[1];
    if (!categoria || !numero) return null;
    return `${categoria}-${numero.padStart(2, "0").slice(-2)}`;
  } catch {
    return null;
  }
}

export function categoriaDoAvatarzinho(id: string): string {
  return id.split("-")[0] ?? "";
}

/**
 * Desenha o avatarzinho. Sem imagem pronta, mostra o provisório com o rosto
 * (o avatar do onboarding ou a foto do GitHub).
 */
export function Avatarzinho({
  id,
  rosto,
  altura = 120,
  corDaCasa,
  rotulo,
  className,
  style,
}: {
  id: string | null | undefined;
  rosto?: string | null;
  altura?: number;
  /** Anel no chão na cor da casa (sem casa: dourado neutro). */
  corDaCasa?: string | null;
  rotulo?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const largura = Math.round((altura * 2) / 3);
  const imagem = id ? AVATARZINHOS[id] : undefined;
  const anel = corDaCasa ?? "rgba(232, 194, 106, 0.55)";
  return (
    <span
      className={`avatarzinho ${className ?? ""}`}
      style={{ width: largura, height: altura, ...style }}
      role={rotulo ? "img" : undefined}
      aria-label={rotulo}
      aria-hidden={rotulo ? undefined : true}
    >
      <span className="avatarzinho-anel" style={{ background: anel }} />
      {imagem ? (
        <img src={imagem} alt="" width={largura} height={altura} draggable={false} />
      ) : (
        <svg
          viewBox="0 0 120 180"
          width={largura}
          height={altura}
          className="avatarzinho-provisorio"
        >
          <defs>
            <clipPath id={`rosto-${id ?? "sem"}-${altura}`}>
              <circle cx={60} cy={52} r={34} />
            </clipPath>
          </defs>
          <path
            d="M30 176 V128 C30 104 44 92 60 92 C76 92 90 104 90 128 V176 Z"
            fill="#3b4270"
            stroke="#2b2418"
            strokeWidth={2.4}
          />
          <path d="M44 100 Q60 112 76 100" fill="none" stroke="#e8c26a" strokeWidth={5} />
          <circle cx={60} cy={52} r={36} fill="#f3e6c8" stroke="#2b2418" strokeWidth={2.4} />
          {rosto ? (
            <image
              href={rosto}
              x={26}
              y={18}
              width={68}
              height={68}
              clipPath={`url(#rosto-${id ?? "sem"}-${altura})`}
              preserveAspectRatio="xMidYMid slice"
            />
          ) : (
            <text x={60} y={62} textAnchor="middle" fontSize={26} fill="#6e2422">
              ?
            </text>
          )}
        </svg>
      )}
    </span>
  );
}
