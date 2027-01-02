import type { EscolaAvatarCustom } from "@/lib/database.types";

export const CABELOS = {
  curto: "Curto",
  rabo: "Rabo de cavalo",
  cachos: "Cachos longos",
  black: "Black",
  coque: "Coque",
  careca: "Raspado",
  coelho: "Capuz de coelho",
  raposa: "Capuz de raposa",
} as const;

export const CORES_CABELO = ["#2b1d16", "#6a3b22", "#c2571f", "#e2a64b", "#e1ddd4", "#8e7cc3"];
export const PELES = ["#f6d3b3", "#eab48e", "#c98b62", "#9a6142", "#6b412b"];
// As seis primeiras posições correspondem aos índices de roupa já guardados nas fichas.
export const ROUPAS_CUSTOM = [
  "vestido-gala",
  "uniforme-neutro",
  "casaco-biblioteca",
  "vestido-luar",
  "avental-de-pocoes",
  "verao-brasileiro",
  "vestido-aurora",
  "vestido-flor-de-cha",
  "vestido-baile-encantado",
  "casa-verde-preto",
  "casa-vermelho-preto",
  "casa-azul-preto",
  "casa-dourado-preto",
  "vestido-rubi",
] as const;
export const DETALHES: [string, string][] = [
  ["nada", "Nada"],
  ["oculos", "Óculos"],
  ["laco", "Laço"],
];

export const CUSTOM_PADRAO: EscolaAvatarCustom = {
  cabelo: "curto",
  cor: 0,
  pele: 2,
  roupa: 2,
  detalhe: "nada",
};

export function pecasValidas(
  p: Partial<EscolaAvatarCustom> | null | undefined,
): EscolaAvatarCustom {
  const n = (v: unknown, max: number, padrao: number) =>
    typeof v === "number" && Number.isInteger(v) && v >= 0 && v < max ? v : padrao;
  return {
    cabelo:
      typeof p?.cabelo === "string" && Object.hasOwn(CABELOS, p.cabelo)
        ? p.cabelo
        : CUSTOM_PADRAO.cabelo,
    cor: n(p?.cor, CORES_CABELO.length, CUSTOM_PADRAO.cor),
    pele: n(p?.pele, PELES.length, CUSTOM_PADRAO.pele),
    roupa: n(p?.roupa, ROUPAS_CUSTOM.length, CUSTOM_PADRAO.roupa),
    detalhe:
      p?.detalhe && DETALHES.some(([id]) => id === p.detalhe) ? p.detalhe : CUSTOM_PADRAO.detalhe,
  };
}
