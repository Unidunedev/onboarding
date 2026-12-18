/** Ambientes de estudo: a escolha não altera as trilhas nem o voto do desafio 1.
 * As capas estão em WebP; a animação de chuva, vapor e luz vive no CSS.
 */
export const TEMAS = [
  {
    id: "lofi",
    nome: "Lo-fi Café",
    descricao: "Chuva na janela, café quente e código sem pressa.",
    emoji: "☕",
    imagem: "/temas/ambientes/lofi.webp",
    miniatura: "/temas/ambientes/thumbs/lofi.webp",
  },
  {
    id: "cabana",
    nome: "Cabana na Chuva",
    descricao: "Lareira acesa, madeira e um refúgio para se concentrar.",
    emoji: "🏡",
    imagem: "/temas/ambientes/cabana.webp",
    miniatura: "/temas/ambientes/thumbs/cabana.webp",
  },
  {
    id: "biblioteca",
    nome: "Biblioteca Encantada",
    descricao: "Livros, luar e um pouquinho de magia no ar.",
    emoji: "📚",
    imagem: "/temas/ambientes/biblioteca.webp",
    miniatura: "/temas/ambientes/thumbs/biblioteca.webp",
  },
  {
    id: "neon",
    nome: "Dev focado",
    descricao: "Uma noite colorida para criar e explorar ideias.",
    emoji: "🌌",
    imagem: "/temas/ambientes/neon.webp",
    miniatura: "/temas/ambientes/thumbs/neon.webp",
  },
  {
    id: "laboratorio",
    nome: "Laboratório de idéias",
    descricao: "Robôs, protótipos e curiosidade sobre a mesa.",
    emoji: "🧪",
    imagem: "/temas/ambientes/laboratorio.webp",
    miniatura: "/temas/ambientes/thumbs/laboratorio.webp",
  },
  {
    id: "solar",
    nome: "Manhãzinha",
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
 * O campo `musica` é o começo do nome dos MP3 no R2 (estrelas1.mp3…).
 */
export const ESPECIAIS = [
  {
    id: "estrelas",
    nome: "Além das Estrelas",
    descricao:
      "Um buraco negro girando, uma estação em órbita e estrelas cadentes para pensar grande.",
    emoji: "🌌",
    musica: "estrelas",
    imagem: "/temas/especiais/estrelas.webp",
    miniatura: "/temas/especiais/thumbs/estrelas.webp",
  },
  {
    id: "colinas",
    nome: "Vale das Colinas",
    descricao: "Colinas ao sol da tarde, chaminé fumegando e folhas caindo da árvore.",
    emoji: "🌿",
    musica: "colinas",
    imagem: "/temas/especiais/colinas.webp",
    miniatura: "/temas/especiais/thumbs/colinas.webp",
  },
  {
    id: "feiticos",
    nome: "Noite de Feitiços",
    descricao: "Um castelo na névoa, janelas acesas e duelos de varinha no pátio.",
    emoji: "✨",
    musica: "feiticos",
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

/** Os MP3 dos especiais começam com o id do tema: estrelas1.mp3, colinas2.mp3… */
export const PREFIXOS_DE_MUSICA: readonly string[] = ESPECIAIS.map((t) => t.musica);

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
