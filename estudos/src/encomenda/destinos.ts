import type { TrilhaId } from "../catalogo";

/**
 * O que dá para encomendar: os destinos, de onde a pessoa sai, e as escolhas
 * de rotina. Os ids precisam bater com supabase/migrations/0006_encomendas.sql.
 *
 * Os textos sobre IA são a nossa leitura do mercado, escrita com cuidado para
 * não prometer nada: o que muda, o que continua valendo e para onde a gente
 * empurraria um amigo.
 */

export type Partida = "zero" | "comecando" | "trabalho" | "experiente";
export type Horario = "manha" | "almoco" | "tarde" | "noite";
export type Minutos = 15 | 30 | 45 | 60;
export type Semanas = 4 | 8 | 12;

export const PARTIDAS: { id: Partida; emoji: string; nome: string; texto: string }[] = [
  { id: "zero", emoji: "🌱", nome: "Do zero", texto: "Nunca programei, ou quase nada." },
  { id: "comecando", emoji: "🌿", nome: "Começando", texto: "Já fiz uns cursos, mas ainda travo." },
  {
    id: "trabalho",
    emoji: "🌳",
    nome: "Já trabalho com tecnologia",
    texto: "Sou dev, suporte, design ou de uma área vizinha.",
  },
  {
    id: "experiente",
    emoji: "🏔️",
    nome: "Tenho estrada, mas me sinto para trás",
    texto: "Anos de experiência e vontade de subir de nível.",
  },
];

/** Para onde a IA está empurrando cada área, na nossa leitura. */
export type Sinal = "sobe" | "muda" | "firme";
export const SINAIS: Record<Sinal, { rotulo: string; texto: string }> = {
  sobe: {
    rotulo: "A IA aumenta a procura",
    texto: "Mais IA no mundo, mais gente precisando disso.",
  },
  muda: { rotulo: "A IA muda o dia a dia", texto: "O trabalho continua, mas com outra cara." },
  firme: { rotulo: "Base sempre útil", texto: "A IA acelera, mas não substitui." },
};

export type Destino = {
  id: string;
  nome: string;
  emoji: string;
  /** A trilha de profissão no Café, quando existe. */
  trilha?: TrilhaId;
  /** Em uma frase, o que a pessoa faz. */
  oQueE: string;
  /** O que a IA muda nessa área e o que continua valendo. */
  comIA: string;
  sinal: Sinal;
  recomendado?: boolean;
  /** As trilhas do Café, na ordem em que vão para o forno. */
  caminho: TrilhaId[];
};

export const DESTINOS: Destino[] = [
  {
    id: "engenharia",
    nome: "Engenharia de software",
    emoji: "🏗️",
    oQueE:
      "Pensa o sistema inteiro: entende o problema, desenha a arquitetura, escreve, testa e mantém. Não é uma linguagem, é um jeito de trabalhar.",
    comIA:
      "Com a IA escrevendo boa parte do código, o valor vai para quem decide o que construir, revisa o que a IA fez e segura a qualidade. É o trabalho de engenharia.",
    sinal: "sobe",
    recomendado: true,
    caminho: [
      "fundamentos",
      "logica",
      "algoritmos",
      "redes",
      "concorrencia",
      "poo",
      "git",
      "testes",
      "legado",
      "arquitetura",
      "design-de-sistemas",
      "sql",
      "back-end",
      "seguranca",
      "ia",
      "ia-engenharia",
      "devops",
      "producao",
      "terminal",
    ],
  },
  {
    id: "back-end",
    nome: "Back-end",
    emoji: "🎂",
    trilha: "back-end",
    oQueE: "Faz o servidor: as APIs, as regras de negócio e o banco de dados.",
    comIA:
      "O cadastro simples a IA faz rápido. Continua valendo quem entende de dados, segurança, desempenho e sistemas que não podem cair.",
    sinal: "firme",
    caminho: [
      "fundamentos",
      "logica",
      "algoritmos",
      "redes",
      "concorrencia",
      "poo",
      "sql",
      "git",
      "terminal",
      "back-end",
      "testes",
      "arquitetura",
      "design-de-sistemas",
      "seguranca",
      "devops",
      "producao",
    ],
  },
  {
    id: "ia-engenharia",
    nome: "Engenharia de IA",
    emoji: "🤖",
    trilha: "ia-engenharia",
    oQueE: "Constrói produtos com IA dentro: modelos, agentes, busca e avaliação.",
    comIA:
      "É a área que mais cresce agora, mas pede base: programação, dados e saber medir se a IA está acertando.",
    sinal: "sobe",
    caminho: [
      "fundamentos",
      "logica",
      "python",
      "algoritmos",
      "ia",
      "ia-engenharia",
      "sql",
      "back-end",
      "testes",
    ],
  },
  {
    id: "mobile",
    nome: "Mobile",
    emoji: "📱",
    trilha: "mobile",
    oQueE: "Faz os apps do celular, para Android e iOS.",
    comIA:
      "A IA acelera as telas. O diferencial é publicar e manter um app de verdade: arquitetura, modo offline, testes e loja.",
    sinal: "muda",
    caminho: [
      "fundamentos",
      "logica",
      "dart",
      "poo",
      "concorrencia",
      "redes",
      "git",
      "mobile",
      "ui-ux",
      "testes",
      "arquitetura",
      "back-end",
    ],
  },
  {
    id: "front-end",
    nome: "Front-end",
    emoji: "🎨",
    trilha: "front-end",
    oQueE: "Faz o que a pessoa vê e toca no navegador.",
    comIA:
      "Telas comuns a IA gera em minutos. Fica valioso quem cuida de acessibilidade, desempenho e da experiência inteira.",
    sinal: "muda",
    caminho: [
      "fundamentos",
      "logica",
      "javascript",
      "typescript",
      "redes",
      "git",
      "front-end",
      "ui-ux",
      "design-system",
      "testes",
      "arquitetura",
    ],
  },
  {
    id: "devops",
    nome: "DevOps",
    emoji: "🚚",
    trilha: "devops",
    oQueE: "Cuida do caminho do código até o ar: deploy, nuvem e monitoramento.",
    comIA:
      "Automatizar já é o trabalho, e a IA vira mais uma ferramenta. Quem entende de infraestrutura, custo e confiabilidade segue disputado.",
    sinal: "firme",
    caminho: [
      "fundamentos",
      "terminal",
      "redes",
      "git",
      "logica",
      "python",
      "devops",
      "producao",
      "seguranca",
      "back-end",
      "arquitetura",
    ],
  },
  {
    id: "ciberseguranca",
    nome: "Cibersegurança",
    emoji: "🛡️",
    trilha: "ciberseguranca",
    oQueE: "Protege sistemas e pessoas: encontra brechas antes de quem quer usá-las.",
    comIA:
      "Mais código gerado por IA é mais código para revisar e proteger. Segurança ganha importância.",
    sinal: "sobe",
    caminho: [
      "fundamentos",
      "terminal",
      "redes",
      "logica",
      "python",
      "seguranca",
      "producao",
      "ciberseguranca",
      "back-end",
      "devops",
    ],
  },
  {
    id: "qa",
    nome: "Qualidade (QA)",
    emoji: "🔍",
    trilha: "qa",
    oQueE: "Garante que o produto funciona antes de chegar nas pessoas.",
    comIA:
      "Conferir clicando na mão está sumindo. Automação de testes e olhar crítico sobre o que a IA gerou crescem.",
    sinal: "muda",
    caminho: ["fundamentos", "logica", "javascript", "git", "qa", "testes", "front-end"],
  },
  {
    id: "ui-ux",
    nome: "UI/UX",
    emoji: "✏️",
    trilha: "ui-ux",
    oQueE: "Desenha a experiência: pesquisa, fluxos e telas.",
    comIA: "A IA gera telas bonitas. Entender pessoas, pesquisar e decidir continua humano.",
    sinal: "muda",
    caminho: ["fundamentos", "ui-ux", "design-system", "produto", "front-end"],
  },
  {
    id: "produto",
    nome: "Produto",
    emoji: "🧭",
    trilha: "produto",
    oQueE: "Decide o que construir e por quê, junto com o time.",
    comIA: "Quando construir fica barato, decidir o que construir passa a valer mais.",
    sinal: "sobe",
    caminho: ["fundamentos", "produto", "ui-ux", "ia", "sql", "qa"],
  },
];

export function buscarDestino(id: string): Destino | undefined {
  return DESTINOS.find((d) => d.id === id);
}

export const MINUTOS: { valor: Minutos; nome: string; texto: string }[] = [
  { valor: 15, nome: "15 min", texto: "Uma xícara. Pouco, mas todo dia muda tudo." },
  { valor: 30, nome: "30 min", texto: "Um café com calma. É o que a gente recomenda." },
  { valor: 45, nome: "45 min", texto: "Café e pão de queijo." },
  { valor: 60, nome: "1 hora", texto: "Lindo, se couber de verdade na sua semana." },
];

export const HORARIOS: { id: Horario; emoji: string; nome: string }[] = [
  { id: "manha", emoji: "☀️", nome: "De manhã, antes de tudo" },
  { id: "almoco", emoji: "🍱", nome: "Na hora do almoço" },
  { id: "tarde", emoji: "🌤️", nome: "À tarde" },
  { id: "noite", emoji: "🌙", nome: "À noite, quando a casa acalma" },
];

export const SEMANAS: { valor: Semanas; nome: string; texto: string }[] = [
  { valor: 4, nome: "4 semanas", texto: "Um bolo pequeno, para pegar o jeito." },
  { valor: 8, nome: "8 semanas", texto: "Dois meses: dá para fechar uma área." },
  { valor: 12, nome: "12 semanas", texto: "Três meses: o tempo de mudar de patamar." },
];

/** Faculdade ou não: o que cada caminho entrega, sem torcida. */
export const GRADUACOES: { nome: string; tipo: string; texto: string }[] = [
  {
    nome: "Ciência da Computação",
    tipo: "Bacharelado · 4 anos",
    texto:
      "A base mais funda: algoritmos, matemática e como o computador funciona. É o diploma mais reconhecido lá fora para vagas de engenharia.",
  },
  {
    nome: "Engenharia de Software",
    tipo: "Bacharelado · 4 a 5 anos",
    texto: "Processo, arquitetura, qualidade e gestão de projetos de software.",
  },
  {
    nome: "Sistemas de Informação",
    tipo: "Bacharelado · 4 anos",
    texto: "Tecnologia com um pé em negócios e gestão.",
  },
  {
    nome: "Análise e Desenvolvimento de Sistemas",
    tipo: "Tecnólogo · 2 a 3 anos",
    texto:
      "Direto ao ponto: programar, banco de dados e redes. Ótimo para entrar rápido, mas algumas vagas e países pedem bacharelado.",
  },
  {
    nome: "Sem faculdade (por enquanto)",
    tipo: "Cursos, bootcamps e projetos",
    texto:
      "Funciona, principalmente com portfólio forte no GitHub. Só saiba que alguns processos seletivos e vistos pedem diploma.",
  },
];

export const RECOMENDACAO_FACULDADE =
  "Com a IA, perde valor quem só decora sintaxe e ganha quem tem fundamento: algoritmos, arquitetura, dados e resolver problema. Por isso, se for fazer faculdade, a gente recomenda um bacharelado (Ciência da Computação ou Engenharia). Se não dá agora, estude essa mesma base aqui, no seu ritmo — e a faculdade pode vir depois.";

export const FORA_DO_BRASIL = {
  texto:
    "Diploma não é a única porta. A Alemanha, por exemplo, aceita profissionais de TI sem diploma no visto EU Blue Card, com pelo menos 3 anos de experiência nos últimos 7 e uma oferta de emprego. Nos dois casos, o inglês pesa muito.",
  link: {
    rotulo: "Ver as regras no site oficial",
    url: "https://www.make-it-in-germany.com/en/visa-residence/types/eu-blue-card",
  },
};

/** O que o padeiro fala em cada passo do pedido. */
export const FALAS = {
  balcao:
    "Bem-vindo ao balcão. Aqui ninguém pede o bolo pronto: a gente faz junto, um pouco por dia.",
  partida: "Toda receita começa sabendo o que já tem na despensa.",
  destino: "Agora o sabor. Não existe escolha errada, só escolhas que você pode trocar depois.",
  medos: "Antes de assar, vale dizer o que dá medo. Medo dito em voz alta pesa menos.",
  tempo: "Escolha o tempo que cabe na sua semana ruim, não na semana boa.",
  horario: "Fermento gosta de rotina: mesmo horário, todo dia, e ele cresce sozinho.",
  prazo: "Quanto tempo no forno? Bolo apressado sola no meio.",
  porque: "Por último: para quem é este bolo? Essa frase vai estar lá quando der vontade de parar.",
  comanda: "Confere a comanda. Se estiver tudo certo, é só levar para o forno.",
} as const;
