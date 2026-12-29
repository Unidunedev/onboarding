import type { EscolaCasa, EscolaNumeros } from "@/lib/database.types";

/**
 * As quatro casas da Escola UniduneDev de Código e Encantamentos.
 * As cores do brasão moram aqui; o desenho está em brasao.tsx.
 */
export type Casa = {
  id: EscolaCasa;
  nome: string;
  curto: string;
  lema: string;
  traco: string;
  /** Cor do escudo. */
  cor: string;
  /** Cor do traço e do símbolo. */
  escuro: string;
  /** Cor para texto sobre o fundo noturno (contraste AA). */
  texto: string;
  /** Brilho atrás do brasão na revelação. */
  aura: string;
};

export const CASAS: Record<EscolaCasa, Casa> = {
  deploy: {
    id: "deploy",
    nome: "Casa Grifinória",
    curto: "Grifinória",
    lema: "Sobe na sexta.",
    traco: "Coragem para encarar o desconhecido: você entra no desafio antes de se sentir pronto.",
    cor: "#D9542B",
    escuro: "#2B2B2B",
    texto: "#F0875A",
    aura: "rgba(217, 84, 43, 0.38)",
  },
  pair: {
    id: "pair",
    nome: "Casa Lufa-Lufa",
    curto: "Lufa-Lufa",
    lema: "Ninguém aprende sozinho.",
    traco: "Você aprende ajudando: cada dúvida que responde vira conhecimento seu também.",
    cor: "#F2C230",
    escuro: "#4A2E1F",
    texto: "#F2C230",
    aura: "rgba(242, 194, 48, 0.3)",
  },
  forca: {
    id: "forca",
    nome: "Casa Sonserina",
    curto: "Sonserina",
    lema: "Tenta até abrir.",
    traco: "Você vai direto ao ponto e não larga o problema até ele ceder.",
    cor: "#9BE22D",
    escuro: "#2E3236",
    texto: "#A9EC45",
    aura: "rgba(155, 226, 45, 0.28)",
  },
  recursao: {
    id: "recursao",
    nome: "Casa Corvinal",
    curto: "Corvinal",
    lema: "Para entender, entenda.",
    traco: "Você só sossega quando entende o porquê, de dentro para fora.",
    cor: "#2F6FE0",
    escuro: "#2E3236",
    texto: "#7FA8FF",
    aura: "rgba(47, 111, 224, 0.4)",
  },
};

export const ORDEM_DAS_CASAS: EscolaCasa[] = ["deploy", "pair", "forca", "recursao"];

export function ehCasa(valor: unknown): valor is EscolaCasa {
  return typeof valor === "string" && valor in CASAS;
}

/** As perguntas da xícara para quem ainda tem pouca borra (poucos dias de estudo). */
export const PERGUNTAS_DA_XICARA: {
  pergunta: string;
  respostas: { texto: string; casa: EscolaCasa }[];
}[] = [
  {
    pergunta: "Seu código quebrou às 23h. O que você faz?",
    respostas: [
      { texto: "Tento de novo, e de novo, até passar", casa: "forca" },
      { texto: "Leio o erro com calma até entender", casa: "recursao" },
      { texto: "Chamo alguém no grupo para olhar junto", casa: "pair" },
      { texto: "Subo assim mesmo e arrumo amanhã", casa: "deploy" },
    ],
  },
  {
    pergunta: "Apareceu uma tecnologia que você nunca viu. E agora?",
    respostas: [
      { texto: "Já começo um projeto com ela", casa: "deploy" },
      { texto: "Vou atrás de como ela funciona por dentro", casa: "recursao" },
      { texto: "Faço o tutorial inteiro de uma vez", casa: "forca" },
      { texto: "Chamo a turma para aprender junto", casa: "pair" },
    ],
  },
  {
    pergunta: "No fim do dia, o que te deixa mais feliz?",
    respostas: [
      { texto: "Ter ajudado alguém a destravar", casa: "pair" },
      { texto: "Ter entendido algo de verdade", casa: "recursao" },
      { texto: "Ter terminado a tarefa, custe o que custar", casa: "forca" },
      { texto: "Ter publicado alguma coisa", casa: "deploy" },
    ],
  },
];

/** Precisa responder às perguntas? (a borra fica rala com menos de 5 dias de estudo) */
export function borraRala(numeros: EscolaNumeros | null): boolean {
  return !numeros || numeros.dias < 5;
}

/**
 * Mesma conta do servidor (escola_pontos_da_leitura), para as barras da xícara
 * mostrarem na tela o que o banco vai decidir.
 */
export function pontosDaLeitura(
  numeros: EscolaNumeros,
  respostas: EscolaCasa[],
  sussurro: EscolaCasa | null = null,
): Record<EscolaCasa, number> {
  const pontos: Record<EscolaCasa, number> = {
    deploy: (numeros.comecou_do_zero ? 8 : 0) + Math.min(numeros.trilhas, 4) * 3,
    pair: Math.floor(Math.min(numeros.dias, 10) / 2),
    forca: Math.min(numeros.dias_completos, 10) + Math.min(numeros.noite, 6),
    recursao: Math.floor(Math.min(numeros.aulas, 20) / 2) + Math.min(numeros.bolos, 3) * 3,
  };
  for (const r of respostas) pontos[r] += 10;
  if (sussurro) pontos[sussurro] += 20;
  return pontos;
}

/** A casa que a conta escolhe (o sussurro ganha no empate, como no servidor). */
export function casaDosPontos(
  pontos: Record<EscolaCasa, number>,
  sussurro: EscolaCasa | null = null,
): EscolaCasa {
  let melhor: EscolaCasa = "deploy";
  for (const id of ORDEM_DAS_CASAS) if (pontos[id] > pontos[melhor]) melhor = id;
  if (sussurro && pontos[sussurro] === pontos[melhor]) return sussurro;
  return melhor;
}

/** As falas da xícara, a partir dos números de verdade do aluno. */
export function falasDaXicara(numeros: EscolaNumeros | null): string[] {
  const falas = ["Hmm… deixa eu ver o fundo dessa xícara."];
  if (!numeros || numeros.dias === 0) {
    falas.push("A borra ainda está rala: quase nenhum dia de estudo no Café.");
    falas.push("Então vou te fazer umas perguntas. Responda com o coração.");
    return falas;
  }
  falas.push(
    `${numeros.dias} ${numeros.dias === 1 ? "dia" : "dias"} de estudo no Café${
      numeros.noite > numeros.dias / 2 ? ", quase sempre de madrugada" : ""
    }. Persistente.`,
  );
  if (numeros.dias_completos > 0)
    falas.push(
      `${numeros.dias_completos} ${numeros.dias_completos === 1 ? "dia" : "dias"} fechando a meta inteira. A ${CASAS.forca.curto} reparou nisso.`,
    );
  if (numeros.aulas > 0)
    falas.push(
      `${numeros.aulas} ${numeros.aulas === 1 ? "aula diferente" : "aulas diferentes"}. A ${CASAS.recursao.curto} também te quer.`,
    );
  if (numeros.bolos > 0)
    falas.push(
      `${numeros.bolos} ${numeros.bolos === 1 ? "bolo tirado" : "bolos tirados"} do forno. Paciência de quem entende.`,
    );
  if (numeros.comecou_do_zero || numeros.trilhas > 2)
    falas.push(
      numeros.comecou_do_zero
        ? "Começou do zero e não fugiu. Coragem… ou teimosia?"
        : `Passou por ${numeros.trilhas} trilhas. Coragem… ou teimosia?`,
    );
  else falas.push("Difícil. Muito difícil.");
  return falas;
}
