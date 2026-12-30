/**
 * As metas de 2027: o que a Unidunedev recomenda que cada aluno consiga fazer no ano.
 * Não são áreas (front, back, mobile): são as habilidades que o mercado de 2027 vai cobrar.
 * Cada meta aponta para os itens do Café de Estudos que levam até ela (ids do catálogo do Café).
 */
export type Meta = {
  id: string;
  /** Nome no botão e no perfil. */
  nome: string;
  /** Nome curto, para o mapa das estrelas. */
  curto: string;
  emoji: string;
  /** Uma frase: o que você vai conseguir fazer. */
  texto: string;
  /** Por que essa meta vale em 2027. */
  porque: string;
  /** Itens do Café, na ordem sugerida: [id da trilha, nome no cardápio]. */
  cafe: [string, string][];
};

export const METAS: Meta[] = [
  {
    id: "base",
    nome: "Base de aço",
    curto: "Base de aço",
    emoji: "🧱",
    texto: "Lógica, fundamentos, algoritmos, redes, concorrência e Git, sem pular etapa.",
    porque:
      "A IA escreve rápido, mas é a base que te deixa saber se o que ela escreveu está certo.",
    cafe: [
      ["fundamentos", "Café coado"],
      ["logica", "Chocolate quente"],
      ["algoritmos", "Café moído na hora"],
      ["redes", "Café no delivery"],
      ["concorrencia", "Espresso duplo"],
      ["git", "Prato e talheres"],
    ],
  },
  {
    id: "arquiteto",
    nome: "Pensar como arquiteto",
    curto: "Arquitetura",
    emoji: "🏛️",
    texto: "Decidir como um sistema cresce, aguenta muita gente e continua fácil de mudar.",
    porque:
      "É o que as vagas de 2027 mais vão filtrar: decisão, escala e desenho de sistemas grandes.",
    cafe: [
      ["arquitetura", "A brigada de cozinha"],
      ["design-de-sistemas", "A hora do rush"],
      ["sql", "A despensa"],
    ],
  },
  {
    id: "seguranca",
    nome: "Código que não vaza",
    curto: "Segurança",
    emoji: "🔐",
    texto: "Segurança desde a primeira linha: login, segredos, dependências e criptografia.",
    porque:
      "Vazamentos, ataques a pacotes e a troca da criptografia (RSA e curvas elípticas) já começaram.",
    cafe: [
      ["seguranca", "A vigilância sanitária"],
      ["ciberseguranca", "Bolo de rolo"],
      ["producao", "O alarme de fumaça"],
    ],
  },
  {
    id: "ia",
    nome: "Dev que revisa a IA",
    curto: "IA com juízo",
    emoji: "🤖",
    texto: "Trabalhar com agentes de IA com spec, teste e revisão, sem entregar a chave da casa.",
    porque: "Equipes menores com agentes: quem sabe pedir, conferir e limitar a IA vale mais.",
    cafe: [
      ["ia", "Máquina de espresso automática"],
      ["testes", "A colher de prova"],
      ["ia-engenharia", "Bolo de pote"],
    ],
  },
  {
    id: "legado",
    nome: "Cuidar de sistema de verdade",
    curto: "Legado",
    emoji: "📜",
    texto: "Entrar num código que já está no ar, entender, corrigir e melhorar sem quebrar.",
    porque:
      "Muito sistema foi feito às pressas em 2025 e 2026. Alguém vai precisar manter e consertar.",
    cafe: [
      ["legado", "A receita da vó"],
      ["testes", "A colher de prova"],
      ["terminal", "A faca do chef"],
    ],
  },
  {
    id: "produto",
    nome: "Botar um produto no ar",
    curto: "Produto no ar",
    emoji: "🚀",
    texto: "Do zero à produção: front, back ou mobile, com deploy, backup e alerta.",
    porque:
      "Fazer software ficou mais barato, então surgem mais produtos e mais sistemas internos.",
    cafe: [
      ["produto", "Pão francês"],
      ["producao", "O alarme de fumaça"],
      ["devops", "Pão de fermentação natural"],
    ],
  },
  {
    id: "vaga",
    nome: "A vaga, aqui ou lá fora",
    curto: "A vaga",
    emoji: "✈️",
    texto: "Portfólio, LinkedIn, inglês e o processo seletivo de hoje.",
    porque: "A régua subiu: quem mostra prova de trabalho e se comunica bem passa na frente.",
    cafe: [
      ["carreira", "Virar chef"],
      ["linkedin", "A vitrine da fachada"],
      ["ingles", "O cardápio bilíngue"],
      ["design-de-sistemas", "A hora do rush"],
    ],
  },
];

/** As trilhas da primeira versão da carta, para quem jurou antes das metas. */
const ANTIGAS: Record<string, string> = {
  fundamentos: "base",
  front: "produto",
  back: "produto",
  mobile: "produto",
  dados: "arquiteto",
  devops: "produto",
  ingles: "vaga",
};

/** A meta de um juramento (também entende as trilhas antigas). */
export function metaDe(id: string | null | undefined): Meta | undefined {
  if (!id) return undefined;
  return METAS.find((m) => m.id === id) ?? METAS.find((m) => m.id === ANTIGAS[id]);
}
