/**
 * Presente de fim de ano da Unidunedev (até 31/12/2026, no horário de Brasília).
 *
 * Os retratos ficam no R2, em unidunedev-musicas/retratos-2026/, e NÃO são
 * públicos: o Worker só entrega o retrato de quem provar, com a sessão do
 * Supabase, que é a dona ou o dono daquela conta do GitHub.
 *
 * O username vem de `identities` (o que o próprio GitHub informou no login), e
 * não de `user_metadata`, que a pessoa consegue editar pela API.
 *
 * Para ligar um vínculo pendente: confirme o GitHub e troque `ativo` para true.
 */

/** 01/01/2027 00:00 em Brasília (UTC-3). Daí em diante o presente sai do ar. */
export const FIM_DO_PRESENTE = Date.UTC(2027, 0, 1, 3, 0, 0);

export const PASTA_DOS_RETRATOS = "retratos-2026/";

/** GitHub (minúsculas) → retrato e frase exclusiva para 2027. */
export const VINCULOS = {
  clehdev: {
    nome: "Cledilson",
    arquivo: "cleidson.jpg",
    desde: "2026-11-12",
    ativo: true,
    frase:
      "Você construiu um lugar onde ninguém precisa fingir que já sabe. Em 2027, lembre de descansar também: até quem acende a luz do café precisa sentar e tomar o seu.",
  },
  "lealemanuelle752-crypto": {
    nome: "Emanuelle",
    arquivo: "emanuelle.jpg",
    desde: "2026-11-15",
    ativo: true,
    frase:
      "Sonhos grandes não pedem pressa, pedem constância. Em 2027, deixe a curiosidade puxar a fila e a paciência segurar a sua mão: cada tela que você cria é um pedaço do sonho ficando de pé.",
  },
  kedmafonseca: {
    nome: "Kedma",
    arquivo: "kedma.jpg",
    desde: "2026-11-20",
    ativo: true,
    frase:
      "Mudar de carreira é atravessar uma ponte enquanto ela ainda está sendo construída, e você já está no meio dela. Em 2027, olhe para trás de vez em quando: o caminho que você fez é a prova de que dá.",
  },
  "joynealex-create": {
    nome: "Joy",
    arquivo: "joy.jpg",
    desde: "2026-11-13",
    ativo: true,
    frase:
      'O seu "bom dia, devs" esquenta o grupo antes do primeiro café. Em 2027, guarde um pouco dessa luz para você nos dias nublados: eles passam, e você continua.',
  },
  // A conta antiga (leedev) ficou trancada; o retrato agora vai para a conta nova.
  leegzmesdev: {
    nome: "Lee",
    arquivo: "leedev.jpg",
    desde: "2026-12-20",
    ativo: true,
    frase:
      "Quem cuida dos outros também merece cuidado. Em 2027, não ter certeza da área não é atraso, é espaço para descobrir. Vá devagar, mas vá.",
  },
  raynaracabral: {
    nome: "Raynara",
    arquivo: "raynara.jpg",
    desde: "2026-11-25",
    ativo: true,
    frase:
      "Você escreveu o lema da casa melhor do que ninguém: um café e um commit de cada vez. Em 2027, quando parecer pouco, lembre que é exatamente assim que se chega longe.",
  },
  "nyxcode-01": {
    nome: "Anália",
    arquivo: "analia.jpg",
    desde: "2026-12-10",
    ativo: true,
    frase:
      "Você não só estudou: mexeu no código da comunidade e deixou a sua marca nele. Em 2027, confie mais no que você já é capaz de fazer. Não saber tudo ainda é só o começo da história.",
  },
  amandaassis88: {
    nome: "Mandhynha",
    arquivo: "mandhynha.jpg",
    desde: "2026-11-26",
    ativo: true,
    frase:
      "Reclamar e resolver é o jeito mais honesto de seguir em frente. Em 2027, pode reclamar à vontade, só não desista: você já mostrou que resolve.",
  },
  "sabrina-lima": {
    nome: "Sabrina",
    arquivo: "sabrina.jpg",
    desde: "2026-12-05",
    ativo: true,
    frase:
      "A fé que você carrega também mora na persistência de cada dia de estudo. Em 2027, caminhe sem medo: você não anda sozinha, e a comunidade também está com você.",
  },
  mariosgj: {
    nome: "Mário",
    arquivo: "mario.jpg",
    desde: "2026-12-10",
    ativo: true,
    frase:
      "Quem cuida de testes e deploy sabe que erro não é fim, é informação. Em 2027, trate os seus tropeços do mesmo jeito: leia o log, ajuste e suba de novo.",
  },
  jorgeduardobit: {
    nome: "Jorge",
    arquivo: "jorge.jpg",
    desde: "2026-11-14",
    ativo: true,
    frase:
      "Às vezes é o código que testa a gente, e é aí que a gente cresce. Em 2027, que os testes difíceis virem boas histórias para contar, e que você passe em todos no seu tempo.",
  },
  micaellucca: {
    nome: "Micael",
    arquivo: "micael.jpg",
    desde: "2026-11-14",
    ativo: true,
    frase:
      "Leveza também é uma habilidade, e você tem de sobra. Em 2027, que você saiba escolher as batalhas certas e encarar as difíceis com a mesma calma.",
  },
  kakalpdev: {
    nome: "Kaka Lopes",
    arquivo: "kaka-lopes.jpg",
    desde: "2026-11-13",
    ativo: true,
    frase:
      '"Perai, já vejo" é como tudo começa: alguém que para, olha e tenta. Em 2027, dê a você o mesmo tempo que você dá aos outros. Ninguém precisa resolver tudo agora.',
  },
  // Confirmados depois pelo Cledilson (eram prováveis).
  fernandalimatech: {
    nome: "Fernanda",
    arquivo: "fernanda.jpg",
    desde: "2026-11-15",
    ativo: true,
    frase:
      "Lutar não significa lutar sozinha. Em 2027, a luta continua, mas com a comunidade do seu lado e com cada pequena vitória contando.",
  },
  brunnalimadev: {
    nome: "Bruna",
    arquivo: "bruna.jpg",
    desde: "2026-11-14",
    ativo: true,
    frase:
      "Querer conhecer tudo é sinal de uma curiosidade enorme. Em 2027, escolha um caminho de cada vez, sem medo de trocar: nada do que você aprende se perde.",
  },
  codingwithnath: {
    nome: "Natália",
    arquivo: "natalia.jpg",
    desde: "2026-11-14",
    ativo: true,
    frase:
      "Um cappuccino de cada vez, uma descoberta de cada vez. Em 2027, não ter a resposta ainda é só um convite para continuar provando sabores, linguagens e caminhos.",
  },
  ivella01: {
    nome: "Íve",
    arquivo: "ivela.jpg",
    desde: "2026-11-14",
    ativo: true,
    frase:
      "Primeiro, um café. Depois, aquela consulta que você jurava que nunca ia entender. Que em 2027 você tenha tempo para aprender no seu ritmo e gente boa pra celebrar cada descoberta com você.",
  },
};

/**
 * Retratos sem GitHub conhecido. Quando a pessoa contar o GitHub, mova a
 * entrada para VINCULOS (com `ativo: true`). A frase já está pronta.
 */
export const SEM_GITHUB = {
  yasmim: {
    nome: "Yasmim",
    arquivo: "yasmim.jpg",
    frase:
      "O ano que vem não precisa ser perfeito para ser bom. Em 2027, que você tenha coragem de começar coisas novas e carinho com você mesma enquanto aprende.",
  },
  pablo: {
    nome: "Pablo",
    arquivo: "pablo.jpg",
    frase:
      "Todo dev que você admira já travou num erro que parecia impossível. Em 2027, quando travar, lembre: é exatamente assim que se aprende.",
  },
  katherine: {
    nome: "Katherine",
    arquivo: "katherine.jpg",
    frase:
      "Força não é nunca cair, é saber voltar. Em 2027, que cada volta seja mais leve, e que você se orgulhe do caminho, não só da chegada.",
  },
  aline: {
    nome: "Aline",
    arquivo: "aline.jpg",
    frase:
      "O seu ritmo é seu, e ele é suficiente. Em 2027, que você troque a comparação pela curiosidade e celebre cada passo pequeno.",
  },
  jusy: {
    nome: "Jusy",
    arquivo: "jusy.jpg",
    frase:
      "Os dias difíceis não definem quem você é: mostram do que você é capaz. Em 2027, siga com calma, porque o que você está construindo leva tempo mesmo.",
  },
  nagoya: {
    nome: "Nagoya",
    arquivo: "nagoya.jpg",
    frase:
      "Aprender é como subir uma montanha: às vezes a vista só aparece lá no alto. Em 2027, continue subindo, um passo de cada vez, com a gente ao lado.",
  },
};

/** Para quem não tem retrato: uma destas, sorteada. */
export const FRASES_PARA_TODOS = [
  "O momento difícil de hoje não é o lugar onde você vai morar para sempre. Em 2027, siga um passo de cada vez: o que parece pesado agora vai virar história.",
  "Ninguém aprende sem tropeçar. O que importa é como a gente levanta. Em 2027, que você levante com mais carinho por você.",
  "O seu momento atual não é o seu destino. Cada linha que você escreve hoje é um tijolo do lugar onde você vai estar amanhã.",
  "Comparar o seu começo com o meio do caminho de alguém não é justo com você. Em 2027, olhe para a sua própria estrada: ela já é bonita.",
  "Dias ruins passam. Bugs se resolvem. Você continua. Em 2027, que a gente caminhe sem medo, porque ninguém aqui caminha sozinho.",
  "Não saber ainda é a parte mais honesta de aprender. Em 2027, que você tenha coragem para perguntar, paciência para errar e companhia para continuar.",
  "A vida tem dias de chuva, e dá para estudar com chuva também. Em 2027, que você encontre o seu café, a sua música e o seu ritmo.",
  "Coragem não é não ter medo, é começar mesmo com ele. Em 2027, comece pequeno: o resto vem com o tempo.",
];

/** Sempre a mesma frase para a mesma pessoa; sorteada para quem não entrou. */
export function fraseParaTodos(github) {
  if (!github) return FRASES_PARA_TODOS[Math.floor(Math.random() * FRASES_PARA_TODOS.length)];
  let soma = 0;
  for (const letra of github) soma = (soma * 31 + letra.charCodeAt(0)) >>> 0;
  return FRASES_PARA_TODOS[soma % FRASES_PARA_TODOS.length];
}

/** Só os vínculos confirmados ganham retrato. */
export function vinculoAtivo(github) {
  const vinculo = Object.hasOwn(VINCULOS, github) ? VINCULOS[github] : null;
  return vinculo && vinculo.ativo ? vinculo : null;
}

export function presenteNoAr(agora = Date.now()) {
  return agora < FIM_DO_PRESENTE;
}

const SEM_CACHE = { "Cache-Control": "private, no-store" };

function json(dados, status = 200) {
  return new Response(JSON.stringify(dados), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...SEM_CACHE },
  });
}

/**
 * Confere a sessão no Supabase e devolve o GitHub de quem fez login.
 * null = sem login (ou sessão inválida).
 */
export async function quemPediu(request, env, buscar = fetch) {
  const cabecalho = request.headers.get("Authorization") || "";
  if (!cabecalho.startsWith("Bearer ") || !env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) {
    return null;
  }
  const resposta = await buscar(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY, Authorization: cabecalho },
  });
  if (!resposta.ok) return null;
  const usuario = await resposta.json();
  const identidade = (usuario.identities || []).find((i) => i && i.provider === "github");
  const dados = (identidade && identidade.identity_data) || {};
  const github = String(dados.user_name || dados.preferred_username || "")
    .trim()
    .toLowerCase();
  if (!/^[a-z0-9-]{1,39}$/.test(github)) return null;
  const nomeCompleto = String(dados.full_name || dados.name || "").trim();
  return { github, primeiroNome: nomeCompleto.split(/\s+/)[0] || "" };
}

/** GET /api/presente e GET /api/presente/retrato */
export async function responderPresente(request, env, caminho, agora = Date.now()) {
  if (request.method !== "GET") return new Response("Método não permitido.", { status: 405 });
  if (!presenteNoAr(agora)) return json({ noAr: false }, 410);

  const pessoa = await quemPediu(request, env);
  const vinculo = pessoa ? vinculoAtivo(pessoa.github) : null;

  if (caminho === "/api/presente") {
    if (!pessoa) return json({ noAr: true, logado: false, frase: fraseParaTodos("") });
    return json({
      noAr: true,
      logado: true,
      github: pessoa.github,
      nome: vinculo ? vinculo.nome : pessoa.primeiroNome || pessoa.github,
      frase: vinculo ? vinculo.frase : fraseParaTodos(pessoa.github),
      retrato: Boolean(vinculo),
      desde: vinculo ? vinculo.desde : null,
    });
  }

  if (caminho === "/api/presente/retrato") {
    if (!pessoa) return json({ erro: "Entre com o GitHub para ver o seu retrato." }, 401);
    if (!vinculo) return json({ erro: "Não há retrato ligado a esta conta." }, 404);
    if (!env.MUSICAS) return json({ erro: "Retratos indisponíveis." }, 500);
    const objeto = await env.MUSICAS.get(PASTA_DOS_RETRATOS + vinculo.arquivo);
    if (!objeto) return json({ erro: "O retrato ainda está chegando." }, 404);
    return new Response(objeto.body, {
      headers: {
        "Content-Type": "image/jpeg",
        "Content-Length": String(objeto.size),
        "X-Content-Type-Options": "nosniff",
        ...SEM_CACHE,
      },
    });
  }

  return json({ erro: "Não encontrado." }, 404);
}
