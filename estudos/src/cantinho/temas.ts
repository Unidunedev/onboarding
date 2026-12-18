/** Ambientes de estudo: a escolha não altera as trilhas nem o voto do desafio 1.
 * As capas estão em WebP. Os seis primeiros têm animação leve no CSS; os mais
 * novos ganham efeitos em canvas por cima da imagem (estudos/src/especiais/).
 *
 * Para criar um ambiente novo: a imagem vai em public/temas/ambientes/<id>.webp
 * (e a miniatura em thumbs/), a entrada entra aqui, a paleta em ambientes.css e,
 * se tiver músicas próprias, uma linha em MUSICAS_DOS_TEMAS logo abaixo.
 */
export const TEMAS = [
  {
    id: "lofi",
    nome: "Lo-fi Café",
    resumo: "Chuva e café quente",
    descricao: "Chuva na janela, café quente e código sem pressa.",
    emoji: "☕",
    imagem: "/temas/ambientes/lofi.webp",
    miniatura: "/temas/ambientes/thumbs/lofi.webp",
  },
  {
    id: "toquio",
    nome: "Beco de Tóquio",
    resumo: "Chuva, 2h da manhã",
    descricao: "Uma ruazinha molhada, o café aceso na esquina e a cidade dormindo.",
    emoji: "🏮",
    imagem: "/temas/ambientes/toquio.webp",
    miniatura: "/temas/ambientes/thumbs/toquio.webp",
  },
  {
    id: "metropole",
    nome: "Metrópole na Chuva",
    resumo: "Neon e arranha-céus",
    descricao: "Uma varanda no alto da cidade, chuva caindo e luzes de neon lá embaixo.",
    emoji: "🌃",
    imagem: "/temas/ambientes/metropole.webp",
    miniatura: "/temas/ambientes/thumbs/metropole.webp",
  },
  {
    id: "orla",
    nome: "Orla Neon",
    resumo: "Pôr do sol e palmeiras",
    descricao: "Fim de tarde na beira-mar, palmeiras no vento e letreiros de neon.",
    emoji: "🌴",
    imagem: "/temas/ambientes/orla.webp",
    miniatura: "/temas/ambientes/thumbs/orla.webp",
  },
  {
    id: "samurai",
    nome: "Caminho do Samurai",
    resumo: "Templo sob a lua cheia",
    descricao: "Uma trilha de pedra até o templo, folhas vermelhas caindo e a lua cheia.",
    emoji: "⛩️",
    imagem: "/temas/ambientes/samurai.webp",
    miniatura: "/temas/ambientes/thumbs/samurai.webp",
  },
  {
    id: "cabana",
    nome: "Cabana na Chuva",
    resumo: "Lareira acesa",
    descricao: "Lareira acesa, madeira e um refúgio para se concentrar.",
    emoji: "🏡",
    imagem: "/temas/ambientes/cabana.webp",
    miniatura: "/temas/ambientes/thumbs/cabana.webp",
  },
  {
    id: "biblioteca",
    nome: "Biblioteca Encantada",
    resumo: "Livros e luar",
    descricao: "Livros, luar e um pouquinho de magia no ar.",
    emoji: "📚",
    imagem: "/temas/ambientes/biblioteca.webp",
    miniatura: "/temas/ambientes/thumbs/biblioteca.webp",
  },
  {
    id: "neon",
    nome: "Dev focado",
    resumo: "Noite colorida",
    descricao: "Uma noite colorida para criar e explorar ideias.",
    emoji: "🌌",
    imagem: "/temas/ambientes/neon.webp",
    miniatura: "/temas/ambientes/thumbs/neon.webp",
  },
  {
    id: "laboratorio",
    nome: "Laboratório de idéias",
    resumo: "Robôs e protótipos",
    descricao: "Robôs, protótipos e curiosidade sobre a mesa.",
    emoji: "🧪",
    imagem: "/temas/ambientes/laboratorio.webp",
    miniatura: "/temas/ambientes/thumbs/laboratorio.webp",
  },
  {
    id: "solar",
    nome: "Manhãzinha",
    resumo: "Sol pela janela",
    descricao: "Sol entrando pela janela e espaço para respirar.",
    emoji: "☀️",
    imagem: "/temas/ambientes/solar.webp",
    miniatura: "/temas/ambientes/thumbs/solar.webp",
  },
] as const;

/**
 * Ambientes especiais: o site inteiro muda (cores, a capa com efeitos
 * animados por cima, efeitos ao clicar e as músicas do player). Os efeitos
 * ficam em estudos/src/especiais/.
 */
export const ESPECIAIS = [
  {
    id: "estrelas",
    nome: "Além das Estrelas",
    resumo: "Buraco negro e estrelas cadentes",
    descricao:
      "Um buraco negro girando, uma estação em órbita e estrelas cadentes para pensar grande.",
    emoji: "🌌",
    imagem: "/temas/especiais/estrelas.webp",
    miniatura: "/temas/especiais/thumbs/estrelas.webp",
  },
  {
    id: "colinas",
    nome: "Vale das Colinas",
    resumo: "Colinas ao sol da tarde",
    descricao: "Colinas ao sol da tarde, chaminé fumegando e folhas caindo da árvore.",
    emoji: "🌿",
    imagem: "/temas/especiais/colinas.webp",
    miniatura: "/temas/especiais/thumbs/colinas.webp",
  },
  {
    id: "feiticos",
    nome: "Noite de Feitiços",
    resumo: "Castelo na névoa",
    descricao: "Um castelo na névoa, janelas acesas e duelos de varinha no pátio.",
    emoji: "✨",
    imagem: "/temas/especiais/feiticos.webp",
    miniatura: "/temas/especiais/thumbs/feiticos.webp",
  },
] as const;

export type TemaNormalId = (typeof TEMAS)[number]["id"];
export type EspecialId = (typeof ESPECIAIS)[number]["id"];
export type TemaId = TemaNormalId | EspecialId;
export const TEMA_PADRAO: TemaId = "lofi";
export const CHAVE_TEMA = "unidunedev:estudos:tema:v1";

export function ehEspecial(valor: unknown): valor is EspecialId {
  return typeof valor === "string" && ESPECIAIS.some((tema) => tema.id === valor);
}

export function temaValido(valor: unknown): valor is TemaId {
  return (
    typeof valor === "string" && (TEMAS.some((tema) => tema.id === valor) || ehEspecial(valor))
  );
}

export type InfoDoTema = {
  id: TemaId;
  nome: string;
  resumo: string;
  descricao: string;
  emoji: string;
  miniatura: string;
  especial: boolean;
};

export function buscarTema(id: TemaId): InfoDoTema {
  const especial = ESPECIAIS.find((t) => t.id === id);
  if (especial) return { ...especial, especial: true };
  const normal = TEMAS.find((t) => t.id === id) ?? TEMAS[0];
  return { ...normal, especial: false };
}

/**
 * As músicas de cada ambiente, no R2 (unidunedev-musicas/musics/).
 *
 * - `prefixo`: as músicas novas do tema se chamam prefixo + número:
 *   toquio1.mp3, toquio2.mp3… Basta subir o arquivo com esse nome.
 * - `reaproveita`: músicas que já existem e combinam com o tema. Escreva o
 *   nome do arquivo sem .mp3; maiúsculas, _ e - não importam.
 *
 * Uma música que pertence a algum tema não toca nos ambientes sem lista
 * própria; esses tocam as músicas que sobram (as do café).
 */
export type MusicasDoTema = { prefixo: string; reaproveita?: readonly string[] };

export const MUSICAS_DOS_TEMAS: Partial<Record<TemaId, MusicasDoTema>> = {
  estrelas: { prefixo: "estrelas" },
  colinas: { prefixo: "colinas" },
  feiticos: { prefixo: "feiticos" },
  orla: {
    prefixo: "orla",
    reaproveita: ["inner light gta6", "se me nota gta6", "flower in a hurricane gta6"],
  },
  toquio: { prefixo: "toquio", reaproveita: ["insonia", "2am"] },
  metropole: {
    prefixo: "metropole",
    reaproveita: ["cyberpunk", "noite solitaria", "beat noturno"],
  },
  samurai: { prefixo: "samurai", reaproveita: ["ninja focado"] },
};

/** Os começos de nome reservados para músicas de tema: estrelas1.mp3, toquio2.mp3… */
export const PREFIXOS_DE_MUSICA: readonly string[] = Object.values(MUSICAS_DOS_TEMAS).map(
  (m) => m.prefixo,
);

export function temMusicaPropria(id: TemaId): boolean {
  return id in MUSICAS_DOS_TEMAS;
}

/** Preferências antigas continuam aproveitáveis após a troca da coleção. */
const MIGRACAO_TEMAS: Record<string, TemaId> = {
  gamificado: "neon",
  floresta: "biblioteca",
  clean: "solar",
  terminal: "neon",
  brutalismo: "laboratorio",
};

export function normalizarTema(valor: unknown): TemaId {
  if (temaValido(valor)) return valor;
  if (typeof valor === "string") return MIGRACAO_TEMAS[valor] ?? TEMA_PADRAO;
  return TEMA_PADRAO;
}

export const MENSAGENS = [
  "Você não precisa ser o melhor programador hoje. Só precisa continuar estudando.",
  "Respeite seu processo. Não se cobre para aprender rápido. Volte aqui e repita.",
  "Toda pessoa que programa começou sem saber. O importante é não desistir de aprender.",
  "Um conceito de cada vez. Um commit de cada vez. Você está construindo seu caminho.",
  "Não compare seu capítulo um com o capítulo vinte de outra pessoa.",
  "Hoje pode ser só uma revisão. Consistência também se constrói com calma.",
  "Não entendeu de primeira? Tudo bem. Aprender também é tentar de novo.",
  "Seu ritmo não precisa ser igual ao dos outros para te levar longe.",
  "O código melhora aos poucos. Você também.",
  "Pequenos avanços merecem ser comemorados. Continue.",
  "Você pode descansar e ainda assim estar evoluindo.",
  "Estude com curiosidade, não com medo de errar.",
] as const;

/** A frase varia por dia e username, mas não muda a cada renderização. */
export function fraseDoDia(github: string, dataLocal: string): string {
  const chave = github.trim().toLowerCase() + "|" + dataLocal;
  let hash = 2166136261;
  for (const letra of chave) {
    hash ^= letra.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return MENSAGENS[(hash >>> 0) % MENSAGENS.length] ?? MENSAGENS[0];
}

export function dataLocalHoje(agora = new Date()): string {
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}
