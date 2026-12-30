import type { ComponentType } from "react";

// Catálogo do site de estudos: as trilhas, a ordem das aulas e onde fica cada arquivo.
// Para adicionar uma aula: crie o .mdx em estudos/conteudo/<pasta>/ e coloque uma linha aqui.
// O teste catalogo.test.ts confere se cada aula listada tem o seu arquivo (e vice-versa).

export type TrilhaId =
  | "fundamentos"
  | "logica"
  | "algoritmos"
  | "redes"
  | "concorrencia"
  | "c"
  | "python"
  | "java"
  | "javascript"
  | "typescript"
  | "dart"
  | "go"
  | "poo"
  | "git"
  | "ia"
  | "sql"
  | "seguranca"
  | "produto"
  | "front-end"
  | "back-end"
  | "mobile"
  | "devops"
  | "ui-ux"
  | "qa"
  | "ciberseguranca"
  | "ia-engenharia"
  | "ingles"
  | "linkedin"
  | "carreira"
  | "terminal"
  | "testes"
  | "funcional"
  | "arquitetura"
  | "design-system"
  | "legado"
  | "design-de-sistemas"
  | "producao";

export type Aula = {
  /** Parte final da URL: /c/ponteiros */
  slug: string;
  /** Nome do arquivo em estudos/conteudo/<pasta>/ (sem .mdx) */
  arquivo: string;
  titulo: string;
  resumo: string;
  minutos: number;
};

export type Trilha = {
  id: TrilhaId;
  nome: string;
  /** Pasta no repositório estudos (e em estudos/conteudo/) */
  pasta: string;
  grupo:
    | "fundamentos"
    | "disciplinas"
    | "linguagens"
    | "paradigmas"
    | "ferramentas"
    | "cozinha"
    | "profissoes"
    | "viagem";
  /** O item do cardápio: bebida (linguagens e bases) ou sobremesa/pão (profissões) */
  bebida: string;
  emoji: string;
  frase: string;
  sobre: string;
  aprender: string[];
  /** Profissões: quão "pesada" é a trilha (1 leve, 2 média, 3 pesada) */
  peso?: 1 | 2 | 3;
  /** Profissões: ids das linguagens mais usadas na área (viram link quando a trilha existir) */
  linguagens?: string[];
  /** Profissões: o que essa área faz no projeto do chat da Unidunedev */
  noChat?: string;
  /** Cursos recomendados (aparecem no fim da última aula quando existirem) */
  cursos?: { titulo: string; url: string; texto: string }[];
  /** Links para se aprofundar, mostrados no fim da última aula */
  documentacao?: { titulo: string; url: string; texto: string }[];
  /** Onde praticar no fim da trilha (no lugar dos desafios do repositório estudos) */
  pratica?: { titulo: string; texto: string; url: string; rotulo: string };
  /** Linguagem usada no botão "Testar" dos códigos */
  linguagem?: LinguagemTestavel;
  aulas: Aula[];
};

export const ESTUDOS_REPO_URL = "https://github.com/unidunedev/estudos";
export const ONBOARDING_URL = "https://onboarding.unidunedev.workers.dev";

export type LinguagemTestavel =
  "c" | "python" | "java" | "javascript" | "typescript" | "dart" | "go";

/** Onde o botão "Testar" abre o código (copiado para a área de transferência). */
export const TESTAR_URL: Record<LinguagemTestavel, string> = {
  c: "https://www.onlinegdb.com/online_c_compiler",
  python: "https://www.onlinegdb.com/online_python_compiler",
  java: "https://www.onlinegdb.com/online_java_compiler",
  javascript: "https://www.programiz.com/javascript/online-compiler/",
  typescript: "https://www.typescriptlang.org/play",
  dart: "https://dartpad.dev/",
  go: "https://go.dev/play/",
};

/** O nome do lugar onde o código roda, para o aviso depois do "Testar". */
export const NOME_DO_TESTADOR: Record<LinguagemTestavel, string> = {
  c: "OnlineGDB",
  python: "OnlineGDB",
  java: "OnlineGDB",
  javascript: "Programiz",
  typescript: "TypeScript Playground",
  dart: "DartPad",
  go: "Go Playground",
};

export const GRUPOS: { id: Trilha["grupo"]; pasta: string; titulo: string; texto: string }[] = [
  {
    id: "fundamentos",
    pasta: "fundamentos/",
    titulo: "Fundamentos",
    texto: "O que acontece por trás de qualquer linguagem.",
  },
  {
    id: "disciplinas",
    pasta: "disciplinas/",
    titulo: "Disciplinas",
    texto: "A base que vale para todas as linguagens.",
  },
  {
    id: "linguagens",
    pasta: "linguagens/",
    titulo: "Linguagens",
    texto: "Mão no código, uma linguagem por vez.",
  },
  {
    id: "paradigmas",
    pasta: "paradigmas/",
    titulo: "Paradigmas",
    texto: "Os adoçantes: um jeito de organizar o código que vai em qualquer linguagem.",
  },
  {
    id: "ferramentas",
    pasta: "ferramentas/",
    titulo: "Ferramentas",
    texto: "O prato e os talheres: sem eles, nenhuma receita chega à mesa.",
  },
  {
    id: "cozinha",
    pasta: "bastidores/",
    titulo: "Bastidores",
    texto: "A cozinha: ninguém vê, mas é ela que segura o restaurante inteiro.",
  },
  {
    id: "profissoes",
    pasta: "profissoes/",
    titulo: "Profissões",
    texto: "Cada área da tecnologia e onde ela fica no produto.",
  },
  {
    id: "viagem",
    pasta: "carreira/",
    titulo: "Para viagem",
    texto: "O que você leva daqui para o mercado: a vitrine, o idioma e o plano.",
  },
];

export const PESOS = {
  1: { rotulo: "Leve", icone: "🪶" },
  2: { rotulo: "Médio", icone: "🍽️" },
  3: { rotulo: "Pesado", icone: "🏋️" },
} as const;

export const TRILHAS: Trilha[] = [
  {
    id: "fundamentos",
    nome: "Fundamentos",
    pasta: "fundamentos",
    grupo: "fundamentos",
    bebida: "Café coado",
    emoji: "☕",
    frase: "O básico de todo dia. Sem ele, nada funciona.",
    sobre:
      "Antes de escrever código, vale entender o que o computador faz com ele: memória, processador, compilador, interpretador e as mensagens de erro que vão te acompanhar para sempre.",
    aprender: [
      "Como o computador guarda e executa um programa",
      "A diferença entre linguagens compiladas e interpretadas",
      "Ler mensagens de erro sem pânico",
      "Editor, IDE e terminal: quem é quem",
    ],
    aulas: [
      {
        slug: "como-o-computador-executa",
        arquivo: "01-como-o-computador-executa",
        titulo: "Como o computador executa um programa",
        resumo: "Processador, memória e por que tudo vira número.",
        minutos: 12,
      },
      {
        slug: "linguagens-de-programacao",
        arquivo: "02-linguagens-de-programacao",
        titulo: "Linguagens de programação",
        resumo: "Alto e baixo nível, tipagem e onde cada linguagem aparece.",
        minutos: 12,
      },
      {
        slug: "compilada-ou-interpretada",
        arquivo: "03-compilada-ou-interpretada",
        titulo: "Compilada ou interpretada?",
        resumo: "Tradutor de livro × intérprete ao vivo (e o meio-termo do Java).",
        minutos: 10,
      },
      {
        slug: "sintaxe-semantica-e-erros",
        arquivo: "04-sintaxe-semantica-e-erros",
        titulo: "Sintaxe, semântica e os 3 tipos de erro",
        resumo: "Por que o programa não roda, ou roda e faz besteira.",
        minutos: 12,
      },
      {
        slug: "ambiente-de-programacao",
        arquivo: "05-ambiente-de-programacao",
        titulo: "Seu ambiente de programação",
        resumo: "Editor, IDE, terminal, PATH e IDEs online.",
        minutos: 10,
      },
    ],
  },
  {
    id: "logica",
    nome: "Lógica de programação",
    pasta: "disciplinas/logica",
    grupo: "disciplinas",
    bebida: "Chocolate quente",
    emoji: "🍫",
    frase: "Esquenta o raciocínio antes de qualquer linguagem.",
    sobre:
      "Lógica é pensar o passo a passo antes de digitar. Cada aula mostra a ideia em pseudocódigo e depois em C, Python e Java, para você ver que a lógica é a mesma e só a escrita muda.",
    aprender: [
      "Escrever algoritmos em pseudocódigo",
      "Variáveis, operadores e condicionais",
      "Laços de repetição sem medo",
      "Vetores e funções",
    ],
    aulas: [
      {
        slug: "algoritmo",
        arquivo: "01-algoritmo",
        titulo: "O que é um algoritmo",
        resumo: "Receitas, entrada → processamento → saída e teste de mesa.",
        minutos: 10,
      },
      {
        slug: "variaveis-e-tipos",
        arquivo: "02-variaveis-e-tipos",
        titulo: "Variáveis e tipos",
        resumo: "Caixinhas com etiqueta e o problema dos dois copos.",
        minutos: 12,
      },
      {
        slug: "operadores",
        arquivo: "03-operadores",
        titulo: "Operadores",
        resumo: "Contas, comparações e o famoso resto da divisão.",
        minutos: 10,
      },
      {
        slug: "condicionais",
        arquivo: "04-condicionais",
        titulo: "Condicionais",
        resumo: "Se, senão e como testar os limites.",
        minutos: 12,
      },
      {
        slug: "repeticoes",
        arquivo: "05-repeticoes",
        titulo: "Repetições",
        resumo: "Enquanto, para, contador e acumulador.",
        minutos: 15,
      },
      {
        slug: "vetores",
        arquivo: "06-vetores",
        titulo: "Vetores",
        resumo: "Um armário com gavetas numeradas a partir do zero.",
        minutos: 12,
      },
      {
        slug: "funcoes",
        arquivo: "07-funcoes",
        titulo: "Funções",
        resumo: "Máquinas de suco: entra fruta, sai suco.",
        minutos: 12,
      },
    ],
  },
  {
    id: "algoritmos",
    nome: "Algoritmos e estruturas de dados",
    pasta: "disciplinas/algoritmos",
    grupo: "disciplinas",
    bebida: "Café moído na hora",
    emoji: "⚙️",
    frase: "O grão, o processo e a precisão: fazer funcionar bem, não só funcionar.",
    pratica: {
      titulo: "Treine com problemas de verdade",
      texto:
        "O Beecrowd é brasileiro, em português, com milhares de problemas por nível. Treine sem IA e compare depois.",
      url: "https://www.beecrowd.com.br/judge/pt/",
      rotulo: "Abrir o Beecrowd",
    },
    documentacao: [
      {
        titulo: "Python: estruturas de dados (tutorial oficial)",
        url: "https://docs.python.org/pt-br/3/tutorial/datastructures.html",
        texto:
          "Listas como pilhas e filas, deque, conjuntos e dicionários, na documentação oficial.",
      },
      {
        titulo: "VisuAlgo",
        url: "https://visualgo.net/pt",
        texto: "Animações de ordenação, buscas, pilhas, filas e tabelas hash, passo a passo.",
      },
    ],
    sobre:
      "A Lógica ensina a fazer o programa funcionar. Algoritmos e estruturas de dados ensinam a escolher, entre vários jeitos que funcionam, o que aguenta muitos dados: medir o custo com Big O, buscar e ordenar com eficiência, usar pilhas, filas, dicionários e conjuntos, e pensar recursivamente. É o que cai nas entrevistas técnicas e o raciocínio que a IA não faz por você.",
    aprender: [
      "Medir a eficiência com Big O, sem matemática pesada",
      "Busca linear e busca binária",
      "Ordenação: dos jeitos simples ao dividir para conquistar",
      "Pilhas, filas, dicionários e conjuntos",
      "Recursão e um método para resolver problemas de entrevista",
    ],
    aulas: [
      {
        slug: "eficiencia",
        arquivo: "01-eficiencia",
        titulo: "Lógica × algoritmos: o que é eficiência",
        resumo: "Contar passos e a notação Big O.",
        minutos: 20,
      },
      {
        slug: "busca",
        arquivo: "02-busca",
        titulo: "Busca linear e busca binária",
        resumo: "Um milhão de itens em 20 passos.",
        minutos: 22,
      },
      {
        slug: "ordenacao",
        arquivo: "03-ordenacao",
        titulo: "Ordenação",
        resumo: "Selection, Insertion, Merge Sort e o sort da linguagem.",
        minutos: 25,
      },
      {
        slug: "pilhas-e-filas",
        arquivo: "04-pilhas-e-filas",
        titulo: "Pilhas e filas",
        resumo: "A pilha de pratos e a fila do caixa.",
        minutos: 22,
      },
      {
        slug: "dicionarios-e-conjuntos",
        arquivo: "05-dicionarios-e-conjuntos",
        titulo: "Dicionários e conjuntos",
        resumo: "Os potes etiquetados da despensa: busca em O(1).",
        minutos: 25,
      },
      {
        slug: "recursao-e-resolucao",
        arquivo: "06-recursao-e-resolucao",
        titulo: "Recursão e como resolver problemas",
        resumo: "Bonecas russas e o método da entrevista técnica.",
        minutos: 25,
      },
    ],
  },
  {
    id: "redes",
    nome: "Redes e HTTP",
    pasta: "disciplinas/redes-e-http",
    grupo: "disciplinas",
    bebida: "Café no delivery",
    emoji: "🛵",
    frase: "O pedido só chega quente se o caminho até a sua porta for bem feito.",
    pratica: {
      titulo: "Abra o capô de um pedido",
      texto:
        "Escolha três sites que você usa e investigue cada um com dig, curl -v e a aba Network do navegador: o IP, o certificado, a versão do HTTP, os cabeçalhos de cache. Depois responda em voz alta a pergunta clássica: o que acontece quando você digita o endereço e aperta Enter?",
      url: "https://developer.mozilla.org/pt-BR/docs/Web/HTTP",
      rotulo: "Abrir o guia de HTTP da MDN",
    },
    documentacao: [
      {
        titulo: "MDN: HTTP",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/HTTP",
        texto:
          "A referência de métodos, cabeçalhos, códigos de status, cache e CORS, em português.",
      },
      {
        titulo: "How DNS Works",
        url: "https://howdns.works/",
        texto: "Uma história em quadrinhos que explica a resolução de nomes passo a passo.",
      },
      {
        titulo: "High Performance Browser Networking",
        url: "https://hpbn.co/",
        texto: "O livro gratuito de referência sobre TCP, TLS, HTTP/2 e desempenho na rede.",
      },
    ],
    sobre:
      "Quase todo sistema conversa pela rede, e quase toda entrevista para júnior pergunta o que acontece quando você digita um endereço no navegador. Esta trilha abre o caminho de um pedido do começo ao fim: endereços IP e portas, TCP e UDP, DNS, o HTTP a fundo (métodos, idempotência, códigos e cabeçalhos), HTTPS, cache e CORS. No fim, você responde a pergunta clássica inteira, e sabe em qual camada procurar quando algo dá errado.",
    aprender: [
      "IP, portas, localhost, NAT e as camadas da rede",
      "TCP e UDP: o aperto de mão, a confiabilidade e quando usar cada um",
      "DNS: do nome ao IP, registros, cache e TTL",
      "HTTP a fundo: métodos seguros e idempotentes, códigos e cabeçalhos",
      "HTTPS e certificados, cache do HTTP e CORS",
      "A resposta completa para 'o que acontece quando você digita uma URL'",
    ],
    aulas: [
      {
        slug: "a-viagem-de-um-pacote",
        arquivo: "01-a-viagem-de-um-pacote",
        titulo: "A viagem de um pacote",
        resumo: "O delivery: endereço IP, porta, roteadores e as camadas da rede.",
        minutos: 20,
      },
      {
        slug: "tcp-e-udp",
        arquivo: "02-tcp-e-udp",
        titulo: "TCP e UDP",
        resumo: "A entrega com assinatura e o panfleto na caixa de correio.",
        minutos: 20,
      },
      {
        slug: "dns",
        arquivo: "03-dns",
        titulo: "DNS: a agenda da internet",
        resumo: "Do nome ao IP, os registros do dia a dia e por que a mudança demora.",
        minutos: 20,
      },
      {
        slug: "http-a-fundo",
        arquivo: "04-http-a-fundo",
        titulo: "HTTP a fundo",
        resumo: "Cabeçalhos, métodos seguros e idempotentes, códigos de status e versões.",
        minutos: 26,
      },
      {
        slug: "https-cache-e-a-pergunta-classica",
        arquivo: "05-https-cache-e-a-pergunta-classica",
        titulo: "HTTPS, cache e a pergunta clássica",
        resumo: "TLS, cache do HTTP, CORS e o que acontece quando você digita uma URL.",
        minutos: 28,
      },
    ],
  },
  {
    id: "concorrencia",
    nome: "Concorrência e paralelismo",
    pasta: "disciplinas/concorrencia-e-paralelismo",
    grupo: "disciplinas",
    bebida: "Espresso duplo",
    emoji: "🔀",
    frase: "Dois cafés ao mesmo tempo, sem derramar nenhum.",
    pratica: {
      titulo: "Provoque uma corrida (de propósito)",
      texto:
        "Escreva um endpoint que vende o último ingresso com um if no código, dispare 50 pedidos ao mesmo tempo com Promise.all ou com o k6 e conte quantas vendas passaram. Depois corrija com uma operação atômica no banco e rode de novo até só uma passar.",
      url: "https://grafana.com/docs/k6/latest/",
      rotulo: "Conhecer o k6",
    },
    documentacao: [
      {
        titulo: "Python: concurrent.futures e asyncio",
        url: "https://docs.python.org/pt-br/3/library/concurrency.html",
        texto: "Threads, processos e programação assíncrona na documentação oficial.",
      },
      {
        titulo: "MDN: o event loop do JavaScript",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Event_loop",
        texto: "Como o JavaScript roda o código, a fila de tarefas e por que não bloquear.",
      },
      {
        titulo: "Dart: concorrência e isolates",
        url: "https://dart.dev/language/concurrency",
        texto:
          "O event loop do Dart e como tirar trabalho pesado da thread da interface no Flutter.",
      },
    ],
    sobre:
      "Todo servidor atende várias pessoas ao mesmo tempo, todo app mobile desenha a tela enquanto espera a rede, e toda entrevista pergunta a diferença entre concorrência e paralelismo. Esta trilha explica processos, threads e o modelo de cada linguagem (o GIL do Python, o event loop do JavaScript e do Dart, as threads do Java, as goroutines do Go), a condição de corrida, os locks e o deadlock, o async e await de verdade e os padrões que os sistemas reais usam para não cair nessas armadilhas.",
    aprender: [
      "Concorrência × paralelismo, tarefas de E/S × de CPU e a lei de Amdahl",
      "Processos e threads, e o modelo de cada linguagem",
      "Condição de corrida, seção crítica, locks e deadlock",
      "Async, await e o event loop, sem bloquear",
      "Os padrões do mundo real e o checklist de código concorrente",
    ],
    aulas: [
      {
        slug: "concorrencia-e-paralelismo",
        arquivo: "01-concorrencia-e-paralelismo",
        titulo: "Concorrência e paralelismo",
        resumo: "Um barista alternando ou três baristas ao mesmo tempo.",
        minutos: 18,
      },
      {
        slug: "processos-e-threads",
        arquivo: "02-processos-e-threads",
        titulo: "Processos e threads",
        resumo: "Cafeterias e baristas, e o modelo de cada linguagem.",
        minutos: 24,
      },
      {
        slug: "condicao-de-corrida-e-locks",
        arquivo: "03-condicao-de-corrida-e-locks",
        titulo: "Condição de corrida e locks",
        resumo: "A última fatia de bolo, a seção crítica e o abraço travado.",
        minutos: 26,
      },
      {
        slug: "async-e-event-loop",
        arquivo: "04-async-e-event-loop",
        titulo: "Async e event loop",
        resumo: "O barista que nunca espera parado.",
        minutos: 24,
      },
      {
        slug: "concorrencia-no-mundo-real",
        arquivo: "05-concorrencia-no-mundo-real",
        titulo: "Concorrência no mundo real",
        resumo: "Os padrões que resolvem quase tudo e as perguntas de entrevista.",
        minutos: 22,
      },
    ],
  },
  {
    id: "c",
    nome: "C",
    pasta: "linguagens/c",
    grupo: "linguagens",
    bebida: "Espresso",
    emoji: "☕",
    frase: "Curto, forte e bem pertinho da máquina.",
    linguagem: "c",
    documentacao: [
      {
        titulo: "cppreference: C",
        url: "https://en.cppreference.com/w/c",
        texto:
          "A referência mais usada de C: cada função, tipo e biblioteca, com exemplos. O C não tem um site oficial (a definição oficial é o padrão ISO, que é pago), então é aqui que os devs consultam no dia a dia.",
      },
      {
        titulo: "Manual do GNU C",
        url: "https://www.gnu.org/software/gnu-c-manual/",
        texto:
          "O manual do projeto GNU, o mesmo do compilador gcc, explicando a linguagem do começo ao fim.",
      },
    ],
    sobre:
      "C é a linguagem que mostra o que as outras escondem: memória, endereços e tipos com tamanho certo. Ela é a base do Linux, do Python e de muitas linguagens. Quem entende C entende o computador.",
    aprender: [
      "Do código ao executável: o que o gcc faz",
      "printf, scanf, if e for na prática",
      "Como as variáveis moram na memória",
      "Ponteiros sem bicho-papão",
      "Structs: o mais perto de uma classe em C",
    ],
    aulas: [
      {
        slug: "do-codigo-ao-executavel",
        arquivo: "01-do-codigo-ao-executavel",
        titulo: "Do código ao executável",
        resumo: "Seu primeiro programa e o caminho até virar .exe.",
        minutos: 12,
      },
      {
        slug: "variaveis-printf-e-scanf",
        arquivo: "02-variaveis-printf-e-scanf",
        titulo: "Variáveis, printf e scanf",
        resumo: "Guardar, mostrar e ler valores do teclado.",
        minutos: 15,
      },
      {
        slug: "tipos-e-memoria",
        arquivo: "03-tipos-e-memoria",
        titulo: "Tipos e memória",
        resumo: "Quantos bytes cabem em cada caixinha (e o que acontece quando não cabem).",
        minutos: 12,
      },
      {
        slug: "decisoes-e-repeticoes",
        arquivo: "04-decisoes-e-repeticoes",
        titulo: "Decisões e repetições",
        resumo: "if, else, switch, while e o for passo a passo.",
        minutos: 15,
      },
      {
        slug: "vetores-e-strings",
        arquivo: "05-vetores-e-strings",
        titulo: "Vetores e strings",
        resumo: "Gavetas lado a lado e o misterioso \\0.",
        minutos: 15,
      },
      {
        slug: "funcoes",
        arquivo: "06-funcoes",
        titulo: "Funções",
        resumo: "Dividir o programa em pedaços e a passagem por cópia.",
        minutos: 12,
      },
      {
        slug: "ponteiros",
        arquivo: "07-ponteiros",
        titulo: "Ponteiros",
        resumo: "Endereços, & e *, sem bicho-papão.",
        minutos: 18,
      },
      {
        slug: "structs",
        arquivo: "08-structs",
        titulo: "Structs",
        resumo: "Agrupando dados: o avô das classes.",
        minutos: 12,
      },
    ],
  },
  {
    id: "python",
    nome: "Python",
    pasta: "linguagens/python",
    grupo: "linguagens",
    bebida: "Chá gelado",
    emoji: "🧋",
    frase: "Leve, refrescante e fácil de começar.",
    linguagem: "python",
    documentacao: [
      {
        titulo: "Documentação oficial do Python",
        url: "https://docs.python.org/pt-br/3/",
        texto: "Tem versão em português! Referência completa da linguagem e da biblioteca padrão.",
      },
      {
        titulo: "Tutorial oficial do Python",
        url: "https://docs.python.org/pt-br/3/tutorial/",
        texto: "O tutorial escrito por quem mantém o Python, também em português.",
      },
    ],
    sobre:
      "Python lê quase como português (em inglês 😅). Sem ponto e vírgula, sem chaves: a indentação organiza o código. É usada em automação, dados, IA, back-end e onde mais você imaginar.",
    aprender: [
      "print, input e f-strings",
      "if, for e while com indentação",
      "Listas, dicionários e strings",
      "Funções, classes e módulos",
    ],
    aulas: [
      {
        slug: "primeiros-passos",
        arquivo: "01-primeiros-passos",
        titulo: "Primeiros passos",
        resumo: "print, input, variáveis e f-strings.",
        minutos: 12,
      },
      {
        slug: "decisoes-e-repeticoes",
        arquivo: "02-decisoes-e-repeticoes",
        titulo: "Decisões e repetições",
        resumo: "if, elif, while, for e range.",
        minutos: 15,
      },
      {
        slug: "listas-e-dicionarios",
        arquivo: "03-listas-e-dicionarios",
        titulo: "Listas e dicionários",
        resumo: "Guardar muitos valores do jeito Python.",
        minutos: 15,
      },
      {
        slug: "strings",
        arquivo: "04-strings",
        titulo: "Strings",
        resumo: "Fatiar, juntar e transformar textos.",
        minutos: 12,
      },
      {
        slug: "funcoes",
        arquivo: "05-funcoes",
        titulo: "Funções",
        resumo: "def, return e parâmetros com valor padrão.",
        minutos: 12,
      },
      {
        slug: "classes-e-objetos",
        arquivo: "06-classes-e-objetos",
        titulo: "Classes e objetos",
        resumo: "Moldes, objetos, self e herança.",
        minutos: 18,
      },
      {
        slug: "modulos-e-bibliotecas",
        arquivo: "07-modulos-e-bibliotecas",
        titulo: "Módulos e bibliotecas",
        resumo: "import, pip e não reinventar a roda.",
        minutos: 10,
      },
    ],
  },
  {
    id: "java",
    nome: "Java",
    pasta: "linguagens/java",
    grupo: "linguagens",
    bebida: "Cappuccino",
    emoji: "☕",
    frase: "Encorpado e organizado. Java é literalmente café.",
    linguagem: "java",
    documentacao: [
      {
        titulo: "Dev.java",
        url: "https://dev.java/learn/",
        texto: "O site oficial de aprendizado do Java, com trilhas do básico ao avançado.",
      },
      {
        titulo: "Documentação da API do Java 21",
        url: "https://docs.oracle.com/en/java/javase/21/docs/api/index.html",
        texto:
          "Todas as classes do Java (String, Scanner, ArrayList...) com cada método explicado.",
      },
    ],
    sobre:
      "Java organiza tudo em classes e roda em qualquer lugar que tenha a JVM. É muito usada em bancos, empresas grandes e no Android. Começa mais formal, mas ensina a organizar programas grandes.",
    aprender: [
      "A estrutura de um programa Java (e por que class Main)",
      "Tipos, Scanner, if e for",
      "Arrays, Strings e métodos",
      "Classes, objetos, herança e ArrayList",
    ],
    aulas: [
      {
        slug: "primeiro-programa",
        arquivo: "01-primeiro-programa",
        titulo: "Primeiro programa",
        resumo: "class, main, println e o caminho até a JVM.",
        minutos: 12,
      },
      {
        slug: "tipos-variaveis-e-scanner",
        arquivo: "02-tipos-variaveis-e-scanner",
        titulo: "Tipos, variáveis e Scanner",
        resumo: "Guardar valores e ler do teclado.",
        minutos: 15,
      },
      {
        slug: "decisoes-e-repeticoes",
        arquivo: "03-decisoes-e-repeticoes",
        titulo: "Decisões e repetições",
        resumo: "if, switch, while e for.",
        minutos: 12,
      },
      {
        slug: "arrays-e-strings",
        arquivo: "04-arrays-e-strings",
        titulo: "Arrays e Strings",
        resumo: "Listas de tamanho fixo e textos imutáveis.",
        minutos: 15,
      },
      {
        slug: "metodos",
        arquivo: "05-metodos",
        titulo: "Métodos",
        resumo: "Funções que moram dentro das classes.",
        minutos: 12,
      },
      {
        slug: "classes-e-objetos",
        arquivo: "06-classes-e-objetos",
        titulo: "Classes e objetos",
        resumo: "Moldes, construtores e encapsulamento.",
        minutos: 18,
      },
      {
        slug: "heranca-e-colecoes",
        arquivo: "07-heranca-e-colecoes",
        titulo: "Herança e coleções",
        resumo: "extends, @Override e ArrayList.",
        minutos: 15,
      },
    ],
  },
  {
    id: "javascript",
    nome: "JavaScript",
    pasta: "linguagens/javascript",
    grupo: "linguagens",
    bebida: "Refrigerante de cola",
    emoji: "🥤",
    frase: "Está em todo lugar, todo mundo já tomou e, de vez em quando, dá um susto.",
    linguagem: "javascript",
    documentacao: [
      {
        titulo: "Guia de JavaScript da MDN",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide",
        texto: "A referência mais usada da web, com boa parte em português.",
      },
      {
        titulo: "Introdução ao DOM (MDN)",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/API/Document_Object_Model/Introduction",
        texto: "Como o JavaScript lê e muda a página, com exemplos.",
      },
    ],
    sobre:
      "A linguagem da web: todo site que você abre roda JavaScript. Também roda em servidores (Node.js) e apps. É fácil começar, mas tem seus sustos, e conhecê-los é metade do caminho.",
    aprender: [
      "let, const, tipos e template strings",
      "Arrays, objetos, JSON e map/filter/reduce",
      "Funções, arrow functions e callbacks",
      "DOM, eventos, Promises, async/await e fetch",
    ],
    aulas: [
      {
        slug: "primeiros-passos",
        arquivo: "01-primeiros-passos",
        titulo: "Primeiros passos",
        resumo: "console.log, let e const, tipos e o primeiro susto.",
        minutos: 12,
      },
      {
        slug: "decisoes-e-repeticoes",
        arquivo: "02-decisoes-e-repeticoes",
        titulo: "Decisões e repetições",
        resumo: "if, === (nunca ==), ternário, for e for...of.",
        minutos: 12,
      },
      {
        slug: "arrays-e-objetos",
        arquivo: "03-arrays-e-objetos",
        titulo: "Arrays e objetos",
        resumo: "map, filter, reduce e o JSON das APIs.",
        minutos: 18,
      },
      {
        slug: "strings",
        arquivo: "04-strings",
        titulo: "Strings",
        resumo: "Limpar, procurar, cortar, quebrar e juntar textos.",
        minutos: 12,
      },
      {
        slug: "funcoes",
        arquivo: "05-funcoes",
        titulo: "Funções",
        resumo: "function, arrow functions, valores padrão e callbacks.",
        minutos: 15,
      },
      {
        slug: "o-navegador-e-o-dom",
        arquivo: "06-o-navegador-e-o-dom",
        titulo: "O navegador e o DOM",
        resumo: "querySelector, eventos e formulários.",
        minutos: 18,
      },
      {
        slug: "assincrono-e-fetch",
        arquivo: "07-assincrono-e-fetch",
        titulo: "Assíncrono e fetch",
        resumo: "Promises, async/await e buscar dados de uma API.",
        minutos: 18,
      },
    ],
  },
  {
    id: "typescript",
    nome: "TypeScript",
    pasta: "linguagens/typescript",
    grupo: "linguagens",
    bebida: "Cola zero",
    emoji: "🥤",
    frase: "A mesma cola, agora com a tabela nutricional no rótulo.",
    linguagem: "typescript",
    documentacao: [
      {
        titulo: "The TypeScript Handbook",
        url: "https://www.typescriptlang.org/docs/handbook/intro.html",
        texto: "O guia oficial, do básico aos tipos avançados.",
      },
      {
        titulo: "TypeScript Playground",
        url: "https://www.typescriptlang.org/play",
        texto: "Teste tipos no navegador e veja o JavaScript gerado ao lado.",
      },
    ],
    sobre:
      "TypeScript é JavaScript com tipos, conferidos antes de rodar. Pega na hora erros como somar texto com número e transforma o editor num copiloto. É o padrão nos projetos profissionais de front-end e Node.js. Faça a trilha de JavaScript antes.",
    aprender: [
      "Anotações de tipo e inferência",
      "Funções tipadas, unions e type",
      "Interfaces, generics e narrowing",
      "tsconfig, strict e por que fugir do any",
    ],
    aulas: [
      {
        slug: "por-que-typescript",
        arquivo: "01-por-que-typescript",
        titulo: "Por que TypeScript?",
        resumo: "O rótulo, o fiscal e o primeiro erro pego antes de rodar.",
        minutos: 10,
      },
      {
        slug: "tipos-basicos-e-funcoes",
        arquivo: "02-tipos-basicos-e-funcoes",
        titulo: "Tipos básicos e funções",
        resumo: "Arrays, parâmetros, opcionais e unions.",
        minutos: 15,
      },
      {
        slug: "interfaces-e-types",
        arquivo: "03-interfaces-e-types",
        titulo: "Interfaces e types",
        resumo: "Descrevendo objetos, extends, readonly e classes.",
        minutos: 18,
      },
      {
        slug: "generics-e-narrowing",
        arquivo: "04-generics-e-narrowing",
        titulo: "Generics e narrowing",
        resumo: "O pote com etiqueta e o nulo sob controle.",
        minutos: 18,
      },
      {
        slug: "typescript-no-projeto",
        arquivo: "05-typescript-no-projeto",
        titulo: "TypeScript no projeto",
        resumo: "tsconfig, strict, any × unknown e utility types.",
        minutos: 15,
      },
    ],
  },
  {
    id: "dart",
    nome: "Dart",
    pasta: "linguagens/dart",
    grupo: "linguagens",
    bebida: "Smoothie",
    emoji: "🥤",
    frase: "Tudo batido num copo só: um código, apps para várias telas.",
    linguagem: "dart",
    documentacao: [
      {
        titulo: "A linguagem Dart (dart.dev)",
        url: "https://dart.dev/language",
        texto: "O tour oficial pela linguagem, com exemplos que rodam no DartPad.",
      },
      {
        titulo: "Documentação do Flutter",
        url: "https://docs.flutter.dev/",
        texto: "Instalação, widgets e o codelab 'Your first Flutter app'.",
      },
    ],
    sobre:
      "Dart é a linguagem do Flutter, o kit do Google para criar apps de Android, iPhone, web e computador com um código só. É tipada, com null safety, e tem a cara de Java e JavaScript juntos. A trilha termina com o seu primeiro app rodando.",
    aprender: [
      "final, tipos, interpolação e null safety",
      "Listas, mapas, switch moderno e strings",
      "Parâmetros nomeados e classes no estilo Flutter",
      "Future, async/await e o primeiro widget",
    ],
    aulas: [
      {
        slug: "primeiros-passos",
        arquivo: "01-primeiros-passos",
        titulo: "Primeiros passos",
        resumo: "main, var, final, const, tipos e null safety.",
        minutos: 15,
      },
      {
        slug: "decisoes-e-repeticoes",
        arquivo: "02-decisoes-e-repeticoes",
        titulo: "Decisões e repetições",
        resumo: "if, switch moderno, for e for-in.",
        minutos: 12,
      },
      {
        slug: "listas-e-mapas",
        arquivo: "03-listas-e-mapas",
        titulo: "Listas e mapas",
        resumo: "List, Map, Set, where, fold e coleções com if e for.",
        minutos: 15,
      },
      {
        slug: "strings",
        arquivo: "04-strings",
        titulo: "Strings",
        resumo: "Limpar, cortar, converter com tryParse e textos de várias linhas.",
        minutos: 10,
      },
      {
        slug: "funcoes",
        arquivo: "05-funcoes",
        titulo: "Funções",
        resumo: "=>, parâmetros nomeados, required e callbacks.",
        minutos: 12,
      },
      {
        slug: "classes-e-objetos",
        arquivo: "06-classes-e-objetos",
        titulo: "Classes e objetos",
        resumo: "Construtores enxutos, _, getters e herança.",
        minutos: 18,
      },
      {
        slug: "assincrono-e-flutter",
        arquivo: "07-assincrono-e-flutter",
        titulo: "Assíncrono e Flutter",
        resumo: "Future, async/await e o seu primeiro app.",
        minutos: 20,
      },
    ],
  },
  {
    id: "go",
    nome: "Go",
    pasta: "linguagens/go",
    grupo: "linguagens",
    bebida: "Energético",
    emoji: "⚡",
    frase: "Leve, rápido e feito para aguentar muita coisa ao mesmo tempo.",
    linguagem: "go",
    documentacao: [
      {
        titulo: "A Tour of Go",
        url: "https://go.dev/tour/",
        texto: "O tutorial interativo oficial, com exercícios no navegador.",
      },
      {
        titulo: "Effective Go",
        url: "https://go.dev/doc/effective_go",
        texto: "Como escrever Go do jeito Go: o guia de estilo e boas práticas.",
      },
    ],
    sobre:
      "Go é simples, compilado e muito rápido, e deixa fazer milhares de coisas ao mesmo tempo com facilidade. Por isso é a linguagem de ferramentas como Docker e Kubernetes e de muitos back-ends. Pouca sintaxe, muita energia.",
    aprender: [
      ":=, tipos, Printf e o único laço: for",
      "Slices, maps e strings (com runes)",
      "Vários retornos e erros como valores",
      "Structs, interfaces, goroutines e channels",
    ],
    aulas: [
      {
        slug: "primeiros-passos",
        arquivo: "01-primeiros-passos",
        titulo: "Primeiros passos",
        resumo: "package main, :=, tipos, valor zero e Printf.",
        minutos: 15,
      },
      {
        slug: "decisoes-e-repeticoes",
        arquivo: "02-decisoes-e-repeticoes",
        titulo: "Decisões e repetições",
        resumo: "if, switch sem break e o único laço do Go.",
        minutos: 12,
      },
      {
        slug: "slices-e-maps",
        arquivo: "03-slices-e-maps",
        titulo: "Slices e maps",
        resumo: "append, fatiar, comma ok e a ordem aleatória dos maps.",
        minutos: 15,
      },
      {
        slug: "strings",
        arquivo: "04-strings",
        titulo: "Strings",
        resumo: "O pacote strings, bytes × runes e strconv.",
        minutos: 12,
      },
      {
        slug: "funcoes-e-erros",
        arquivo: "05-funcoes-e-erros",
        titulo: "Funções e erros",
        resumo: "Vários retornos, if err != nil e defer.",
        minutos: 18,
      },
      {
        slug: "structs-e-interfaces",
        arquivo: "06-structs-e-interfaces",
        titulo: "Structs e interfaces",
        resumo: "Métodos, ponteiros no receptor e interfaces implícitas.",
        minutos: 18,
      },
      {
        slug: "goroutines-e-channels",
        arquivo: "07-goroutines-e-channels",
        titulo: "Goroutines e channels",
        resumo: "A energia de verdade: muita coisa ao mesmo tempo.",
        minutos: 20,
      },
    ],
  },
  {
    id: "poo",
    nome: "Orientação a Objetos",
    pasta: "paradigmas/orientacao-a-objetos",
    grupo: "paradigmas",
    bebida: "Cubos de açúcar",
    emoji: "🧊",
    frase: "Vai em qualquer bebida. Organiza o programa em peças que conversam.",
    pratica: {
      titulo: "Hora de modelar",
      texto:
        "Use o que aprendeu nas missões da comunidade: a do castelo pede classes, estado e comportamento de verdade.",
      url: `${ONBOARDING_URL}/missoes`,
      rotulo: "Ver as missões",
    },
    documentacao: [
      {
        titulo: "Python: Classes (tutorial oficial)",
        url: "https://docs.python.org/pt-br/3/tutorial/classes.html",
        texto: "O capítulo de classes do tutorial oficial do Python, em português.",
      },
      {
        titulo: "Dev.java: Classes e objetos",
        url: "https://dev.java/learn/classes-objects/",
        texto: "O guia oficial do Java sobre classes, objetos, herança e interfaces.",
      },
    ],
    sobre:
      "Orientação a objetos é um jeito de organizar programas: em vez de variáveis soltas e funções espalhadas, você junta dados e comportamento em objetos que representam coisas do mundo, como um pedido, uma conta ou um personagem. É o paradigma de Java, aparece muito em Python, Kotlin, C#, Dart e Swift, e é o que você vai encontrar na maioria das empresas.",
    aprender: [
      "Por que organizar o código em objetos (e quando não precisa)",
      "Classes, objetos, atributos, métodos e construtores",
      "Encapsulamento, herança e polimorfismo sem decoreba",
      "Composição e como modelar um sistema de verdade",
    ],
    aulas: [
      {
        slug: "por-que-objetos",
        arquivo: "01-por-que-objetos",
        titulo: "Por que orientar a objetos?",
        resumo: "Do código espalhado à forma de bolo: o problema que a POO resolve.",
        minutos: 20,
      },
      {
        slug: "classes-e-objetos",
        arquivo: "02-classes-e-objetos",
        titulo: "Classes e objetos, de verdade",
        resumo: "Atributos, métodos, construtor, self e this, passo a passo.",
        minutos: 25,
      },
      {
        slug: "encapsulamento",
        arquivo: "03-encapsulamento",
        titulo: "Encapsulamento",
        resumo: "Proteger o que importa: o saldo não muda sozinho.",
        minutos: 22,
      },
      {
        slug: "heranca",
        arquivo: "04-heranca",
        titulo: "Herança",
        resumo: "É um: reaproveitar sem copiar e colar (e quando não usar).",
        minutos: 22,
      },
      {
        slug: "polimorfismo-e-abstracao",
        arquivo: "05-polimorfismo-e-abstracao",
        titulo: "Polimorfismo e abstração",
        resumo: "O mesmo pedido, respostas diferentes: Pix, cartão e dinheiro.",
        minutos: 25,
      },
      {
        slug: "composicao-e-modelagem",
        arquivo: "06-composicao-e-modelagem",
        titulo: "Composição e modelagem",
        resumo: "Tem um: montando o sistema de pedidos da cafeteria.",
        minutos: 30,
      },
    ],
  },
  {
    id: "funcional",
    nome: "Programação funcional",
    pasta: "paradigmas/programacao-funcional",
    grupo: "paradigmas",
    bebida: "Mel",
    emoji: "🍯",
    frase: "Puro e sempre igual: mesma entrada, mesmo resultado.",
    sobre:
      "O outro jeito de organizar código, e o que mais cresceu nos últimos anos: em vez de objetos que guardam estado e mudam, funções que recebem valores e devolvem valores novos, sem mexer em nada por fora. Você já usa funcional sem saber toda vez que escreve um map ou um filter. Esta trilha mostra o paradigma inteiro, com exemplos nas linguagens do cardápio, e termina no uso realista: misturado com orientação a objetos, no código de todo dia.",
    aprender: [
      "Função pura, efeito colateral e por que isso facilita testar",
      "Imutabilidade: copiar em vez de alterar, e quando isso custa caro",
      "map, filter e reduce substituindo a maior parte dos laços",
      "Funções de ordem superior, closure e composição",
      "Erro como valor: opcional, resultado e o fim do null solto",
      "Como aplicar funcional no código que você já escreve hoje",
    ],
    documentacao: [
      {
        titulo: "MDN: métodos de array",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array",
        texto: "A referência de map, filter, reduce e companhia, com exemplos.",
      },
      {
        titulo: "Python: functools e itertools",
        url: "https://docs.python.org/pt-br/3/library/functools.html",
        texto: "As ferramentas funcionais que já vêm com o Python.",
      },
      {
        titulo: "Java: pacote java.util.function",
        url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/function/package-summary.html",
        texto: "As interfaces funcionais que sustentam lambdas e streams no Java.",
      },
    ],
    aulas: [
      {
        slug: "funcao-pura-e-efeito",
        arquivo: "01-funcao-pura-e-efeito",
        titulo: "Função pura e efeito colateral",
        resumo: "A receita que não suja a cozinha: mesma entrada, mesma saída, nada por fora.",
        minutos: 22,
      },
      {
        slug: "imutabilidade",
        arquivo: "02-imutabilidade",
        titulo: "Imutabilidade",
        resumo: "Em vez de mexer no pote, servir um novo. E o que isso evita de bug.",
        minutos: 22,
      },
      {
        slug: "map-filter-reduce",
        arquivo: "03-map-filter-reduce",
        titulo: "map, filter e reduce",
        resumo: "Os três que substituem quase todo laço, nas quatro linguagens.",
        minutos: 28,
      },
      {
        slug: "ordem-superior-e-composicao",
        arquivo: "04-ordem-superior-e-composicao",
        titulo: "Ordem superior e composição",
        resumo: "Função que recebe função, closure e montar receita juntando receitas.",
        minutos: 25,
      },
      {
        slug: "erro-como-valor",
        arquivo: "05-erro-como-valor",
        titulo: "Erro como valor",
        resumo: "Opcional, resultado e o fim do nulo solto no meio do código.",
        minutos: 25,
      },
      {
        slug: "funcional-no-dia-a-dia",
        arquivo: "06-funcional-no-dia-a-dia",
        titulo: "Funcional no dia a dia",
        resumo: "Misturado com objetos: o núcleo puro e a borda suja, no código real.",
        minutos: 25,
      },
    ],
  },
  {
    id: "git",
    nome: "Git e GitHub",
    pasta: "ferramentas/git-e-github",
    grupo: "ferramentas",
    bebida: "Prato e talheres",
    emoji: "🍽️",
    frase: "Antes de servir qualquer receita, a mesa precisa estar posta.",
    pratica: {
      titulo: "Seu primeiro PR de verdade",
      texto:
        "O Desafio 1 da comunidade é exatamente isso: fork, branch, commit e Pull Request para entrar no mural.",
      url: `${ONBOARDING_URL}/desafio-pr`,
      rotulo: "Fazer o Desafio do PR",
    },
    documentacao: [
      {
        titulo: "Pro Git (livro oficial, em português)",
        url: "https://git-scm.com/book/pt-br/v2",
        texto: "O livro completo e gratuito do Git, do básico ao avançado.",
      },
      {
        titulo: "GitHub Docs: Introdução",
        url: "https://docs.github.com/pt/get-started",
        texto: "A documentação oficial do GitHub, com guias de repositório, PR e colaboração.",
      },
      {
        titulo: "Learn Git Branching",
        url: "https://learngitbranching.js.org/?locale=pt_BR",
        texto: "Um joguinho visual para treinar branches, merge e rebase.",
      },
    ],
    sobre:
      "Git guarda a história do seu código: cada versão, quem mudou o quê e por quê. GitHub é onde esse histórico mora na nuvem e onde as equipes trabalham juntas com Pull Requests. Toda vaga de tecnologia espera que você saiba o básico, e toda profissão do cardápio usa os dois todos os dias.",
    aprender: [
      "Por que controle de versão existe e a diferença entre Git e GitHub",
      "Commit, as três áreas do Git e mensagens que fazem sentido",
      "Voltar no tempo sem medo: log, diff, restore e revert",
      "Branches, merge e conflitos",
      "Push, pull, clone, fork e Pull Request em equipe",
    ],
    aulas: [
      {
        slug: "por-que-git",
        arquivo: "01-por-que-git",
        titulo: "Por que o Git existe?",
        resumo: "Do trabalho_final_v3_AGORA_VAI ao histórico organizado.",
        minutos: 18,
      },
      {
        slug: "primeiro-commit",
        arquivo: "02-primeiro-commit",
        titulo: "Seu primeiro repositório e commit",
        resumo: "init, status, add e commit: bancada, bandeja e livro de receitas.",
        minutos: 25,
      },
      {
        slug: "voltando-no-tempo",
        arquivo: "03-voltando-no-tempo",
        titulo: "Voltando no tempo sem medo",
        resumo: "log, diff, restore, revert e o .gitignore.",
        minutos: 22,
      },
      {
        slug: "branches-e-merge",
        arquivo: "04-branches-e-merge",
        titulo: "Branches, merge e conflitos",
        resumo: "Testar uma receita nova sem estragar o prato principal.",
        minutos: 28,
      },
      {
        slug: "github-e-remoto",
        arquivo: "05-github-e-remoto",
        titulo: "GitHub: seu código na nuvem",
        resumo: "remote, push, pull e clone, com conta e autenticação.",
        minutos: 25,
      },
      {
        slug: "pull-request-em-equipe",
        arquivo: "06-pull-request-em-equipe",
        titulo: "Pull Request e trabalho em equipe",
        resumo: "fork, PR, revisão de código e manter tudo em dia.",
        minutos: 28,
      },
    ],
  },
  {
    id: "ia",
    nome: "Programando com IA",
    pasta: "ferramentas/programando-com-ia",
    grupo: "ferramentas",
    bebida: "Máquina de espresso automática",
    emoji: "🤖",
    frase: "Ajuda muito, mas quem precisa saber de café é o barista.",
    pratica: {
      titulo: "O ciclo completo numa missão",
      texto:
        "Escolha uma missão da comunidade e aplique tudo: mini PRD, plano revisado, testes primeiro e commits pequenos.",
      url: `${ONBOARDING_URL}/missoes`,
      rotulo: "Ver as missões",
    },
    documentacao: [
      {
        titulo: "OWASP: Top 10 para aplicações com LLM",
        url: "https://genai.owasp.org/initiatives/top-10-for-llm-and-genai/",
        texto: "Os principais riscos de segurança de sistemas que usam IA generativa.",
      },
      {
        titulo: "Anthropic: guia de engenharia de prompts",
        url: "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview",
        texto: "Técnicas oficiais para escrever pedidos claros, com exemplos e contexto.",
      },
      {
        titulo: "GitHub Docs: boas práticas com o Copilot",
        url: "https://docs.github.com/en/copilot/get-started/best-practices",
        texto: "Como usar o assistente de código com cuidado: revisar, testar e dar contexto.",
      },
    ],
    sobre:
      "A IA escreve código rápido, mas não prova o que faz. Esta trilha ensina a usar a IA como os profissionais usam hoje: pedir com clareza, revisar e testar o que ela gera, reconhecer alucinações e código inseguro, e organizar o trabalho com SDD, o fluxo em que a especificação vem antes do código. As três últimas aulas são o nível avançado: engenharia de contexto, agentes com MCP e uma tarefa completa, do pedido ao Pull Request.",
    aprender: [
      "Como uma IA de texto funciona e por que ela erra com confiança",
      "Pedir bem: o pedido como especificação, com exemplos de entrada e saída",
      "Revisar o código gerado e achar os erros que o exemplo não mostra",
      "Alucinações, pacotes inventados, código inseguro e quando não usar IA",
      "SDD: PRD, Tech Spec, Tasks e execução com evidência",
      "O ciclo de trabalho com IA nas empresas",
      "Engenharia de contexto: escolher o que a IA vê, e o que deixar de fora",
      "Agentes, ferramentas e MCP, com os limites que você precisa impor",
      "Uma tarefa de verdade do começo ao fim, com revisão e Pull Request",
      "Do vibe coding à produção: o checklist e o teste das duas contas",
      "A IA em 2027: o que muda, o paradoxo de Jevons e o alerta da criptografia",
    ],
    aulas: [
      {
        slug: "como-a-ia-funciona",
        arquivo: "01-como-a-ia-funciona",
        titulo: "Como a IA funciona (e onde ela erra)",
        resumo: "A máquina de espresso automática: rápida, mas não prova o café.",
        minutos: 18,
      },
      {
        slug: "pedir-bem",
        arquivo: "02-pedir-bem",
        titulo: "Pedir bem: o pedido é uma especificação",
        resumo: "Contexto, exemplos de entrada e saída, regras e formato.",
        minutos: 22,
      },
      {
        slug: "revisar-o-codigo-da-ia",
        arquivo: "03-revisar-o-codigo-da-ia",
        titulo: "Revisar o código da IA",
        resumo: "Ache os 3 erros: casos de borda, limites e testes com assert.",
        minutos: 25,
      },
      {
        slug: "riscos-e-quando-nao-usar",
        arquivo: "04-riscos-e-quando-nao-usar",
        titulo: "Riscos e quando não usar",
        resumo: "Alucinações, pacotes falsos, código inseguro e dados que não são seus.",
        minutos: 22,
      },
      {
        slug: "sdd-primeiro-a-spec",
        arquivo: "05-sdd-primeiro-a-spec",
        titulo: "SDD: primeiro a spec, depois o código",
        resumo: "PRD, Tech Spec, Tasks e execução, como as equipes trabalham com IA.",
        minutos: 30,
      },
      {
        slug: "ia-no-dia-a-dia-profissional",
        arquivo: "06-ia-no-dia-a-dia-profissional",
        titulo: "IA no dia a dia profissional",
        resumo: "Chat, autocompletar, agentes e o ciclo de trabalho de verdade.",
        minutos: 22,
      },
      {
        slug: "engenharia-de-contexto",
        arquivo: "07-engenharia-de-contexto",
        titulo: "Engenharia de contexto: o que a IA vê",
        resumo: "A bancada tem tamanho: escolher o que sobe nela é o trabalho avançado.",
        minutos: 25,
      },
      {
        slug: "agentes-ferramentas-e-mcp",
        arquivo: "08-agentes-ferramentas-e-mcp",
        titulo: "Agentes, ferramentas e MCP",
        resumo: "O ciclo do agente, as ferramentas que ele pede e os limites que você impõe.",
        minutos: 25,
      },
      {
        slug: "do-pedido-ao-pull-request",
        arquivo: "09-do-pedido-ao-pull-request",
        titulo: "Uma tarefa de verdade, do pedido ao Pull Request",
        resumo: "Tudo junto num exemplo completo: spec, contexto, execução, revisão e PR.",
        minutos: 30,
      },
      {
        slug: "do-vibe-coding-a-producao",
        arquivo: "10-do-vibe-coding-a-producao",
        titulo: "Do vibe coding à produção",
        resumo: "Por que tantos apps feitos com IA vazaram dados, e o checklist antes de publicar.",
        minutos: 24,
      },
      {
        slug: "a-ia-em-2027",
        arquivo: "11-a-ia-em-2027",
        titulo: "A IA em 2027: o que muda para quem programa",
        resumo:
          "Agentes, Jevons, a criptografia 'pós-IA' e o que continua sendo trabalho de gente.",
        minutos: 22,
      },
    ],
  },
  {
    id: "terminal",
    nome: "Terminal e Linux",
    pasta: "ferramentas/terminal-e-linux",
    grupo: "ferramentas",
    bebida: "A faca do chef",
    emoji: "🔪",
    frase: "Quem domina a faca trabalha mais rápido que a cozinha inteira.",
    sobre:
      "A tela preta assusta e depois vicia. Quase todo servidor do mundo roda Linux, e é no terminal que você instala, investiga, corrige e automatiza. Esta trilha começa do zero (o que é aquele cursor piscando) e vai até o que se cobra no trabalho: ligar comandos com canos, permissões, processos e portas, ler log de produção e escrever um script que faz o trabalho chato por você. Com os comandos equivalentes no Windows, para você não ficar de fora.",
    aprender: [
      "O que o terminal é, e por que ele é mais rápido que a janelinha",
      "Navegar, criar, copiar, mover e apagar sem medo",
      "Ler, filtrar e ligar comandos: grep, find, canos e redirecionamento",
      "Permissões, usuários, sudo e por que o chmod 777 é um problema",
      "Processos, portas, uso de disco e como ler log de verdade",
      "Variáveis de ambiente, scripts e acesso a um servidor com SSH",
    ],
    documentacao: [
      {
        titulo: "Linux Journey",
        url: "https://linuxjourney.com/",
        texto: "Curso gratuito e direto ao ponto, do terminal à rede, em capítulos curtos.",
      },
      {
        titulo: "OverTheWire: Bandit",
        url: "https://overthewire.org/wargames/bandit/",
        texto: "O terminal em formato de jogo: cada nível dá a senha do próximo.",
      },
      {
        titulo: "ExplainShell",
        url: "https://explainshell.com/",
        texto: "Cole um comando e ele explica cada pedaço, incluindo as flags.",
      },
    ],
    aulas: [
      {
        slug: "por-que-o-terminal",
        arquivo: "01-por-que-o-terminal",
        titulo: "Por que o terminal",
        resumo: "A faca contra o processador de alimentos, e como ter um terminal no seu sistema.",
        minutos: 20,
      },
      {
        slug: "navegar-e-mexer-em-arquivos",
        arquivo: "02-navegar-e-mexer-em-arquivos",
        titulo: "Navegar e mexer em arquivos",
        resumo: "cd, ls, mkdir, cp, mv, rm e os caminhos que confundem todo mundo.",
        minutos: 25,
      },
      {
        slug: "ler-filtrar-e-ligar-comandos",
        arquivo: "03-ler-filtrar-e-ligar-comandos",
        titulo: "Ler, filtrar e ligar comandos",
        resumo: "cat, grep, find, canos e redirecionamento: a parte que vicia.",
        minutos: 28,
      },
      {
        slug: "permissoes-e-usuarios",
        arquivo: "04-permissoes-e-usuarios",
        titulo: "Permissões e usuários",
        resumo: "rwx, chmod, dono e grupo, sudo e por que 777 é bandeira vermelha.",
        minutos: 25,
      },
      {
        slug: "processos-portas-e-logs",
        arquivo: "05-processos-portas-e-logs",
        titulo: "Processos, portas e logs",
        resumo: "Quem está rodando, quem segurou a porta 3000 e como ler log de verdade.",
        minutos: 25,
      },
      {
        slug: "scripts-e-ssh",
        arquivo: "06-scripts-e-ssh",
        titulo: "Variáveis, scripts e SSH",
        resumo: "Automatizar o chato e entrar no servidor sem decorar senha.",
        minutos: 28,
      },
    ],
  },
  {
    id: "testes",
    nome: "Testes e depuração",
    pasta: "ferramentas/testes-e-depuracao",
    grupo: "ferramentas",
    bebida: "A colher de prova",
    emoji: "🥄",
    frase: "Prove antes de servir. Todo prato, toda vez.",
    sobre:
      "Duas habilidades que aparecem em toda vaga e quase nenhum curso ensina direito: provar que o seu código funciona e descobrir por que ele parou de funcionar. Aqui você escreve o primeiro teste automatizado na sua linguagem, aprende o que vale testar (e o que é perda de tempo), conhece dublês e teste de integração, e troca o chute pela depuração científica: hipótese, experimento, prova. No fim, TDD, cobertura e o robô que roda tudo no seu Pull Request.",
    aprender: [
      "Por que testar, e o que não vale a pena testar",
      "O primeiro teste automatizado em Python, Java, JavaScript e Go",
      "Preparar, executar, verificar: a anatomia de um bom teste",
      "Casos de borda, dados de teste e nomes que explicam a falha",
      "Dublês (mock, stub, fake) e teste de integração",
      "Depuração científica: hipótese, depurador, log e git bisect",
      "TDD, cobertura honesta e testes rodando no CI",
    ],
    documentacao: [
      {
        titulo: "Python: unittest e pytest",
        url: "https://docs.python.org/pt-br/3/library/unittest.html",
        texto: "A biblioteca de testes que já vem com o Python.",
      },
      {
        titulo: "Vitest",
        url: "https://vitest.dev/guide/",
        texto: "O framework de teste usado em projetos modernos de JavaScript e TypeScript.",
      },
      {
        titulo: "JUnit 5: guia do usuário",
        url: "https://junit.org/junit5/docs/current/user-guide/",
        texto: "O padrão de testes no mundo Java, com exemplos de cada anotação.",
      },
    ],
    aulas: [
      {
        slug: "por-que-testar",
        arquivo: "01-por-que-testar",
        titulo: "Por que testar",
        resumo: "A colher de prova: o custo do bug cresce, e o teste é a rede embaixo.",
        minutos: 22,
      },
      {
        slug: "o-primeiro-teste",
        arquivo: "02-o-primeiro-teste",
        titulo: "O primeiro teste automatizado",
        resumo: "Do assert na mão ao framework, nas quatro linguagens do cardápio.",
        minutos: 28,
      },
      {
        slug: "o-que-vale-testar",
        arquivo: "03-o-que-vale-testar",
        titulo: "O que vale testar",
        resumo: "Preparar, executar, verificar; casos de borda e nomes que explicam a falha.",
        minutos: 28,
      },
      {
        slug: "dubles-e-integracao",
        arquivo: "04-dubles-e-integracao",
        titulo: "Dublês e teste de integração",
        resumo: "Mock, stub e fake: quando fingir, e quando testar de verdade.",
        minutos: 28,
      },
      {
        slug: "depuracao-cientifica",
        arquivo: "05-depuracao-cientifica",
        titulo: "Depuração científica",
        resumo: "Trocar o chute por hipótese: depurador, log, bissecção e caso mínimo.",
        minutos: 30,
      },
      {
        slug: "tdd-cobertura-e-ci",
        arquivo: "06-tdd-cobertura-e-ci",
        titulo: "TDD, cobertura e CI",
        resumo: "Teste antes, a mentira dos 100% e o robô que confere no seu PR.",
        minutos: 28,
      },
    ],
  },
  {
    id: "sql",
    nome: "Banco de dados e SQL",
    pasta: "bastidores/banco-de-dados-e-sql",
    grupo: "cozinha",
    bebida: "A despensa",
    emoji: "🫙",
    frase: "Tudo guardado, etiquetado e fácil de achar.",
    pratica: {
      titulo: "Treine no navegador",
      texto:
        "Cole o script da cafeteria no SQLite Online e invente as suas perguntas: quem mais comprou, o que mais vendeu, qual dia foi melhor.",
      url: "https://sqliteonline.com/",
      rotulo: "Abrir o SQLite Online",
    },
    documentacao: [
      {
        titulo: "SQLBolt",
        url: "https://sqlbolt.com/",
        texto: "Exercícios interativos de SQL, do SELECT ao JOIN, direto no navegador.",
      },
      {
        titulo: "PostgreSQL: tutorial oficial",
        url: "https://www.postgresql.org/docs/current/tutorial.html",
        texto: "O tutorial do banco mais usado em startups, incluindo o Supabase.",
      },
      {
        titulo: "SQLite: documentação da linguagem",
        url: "https://www.sqlite.org/lang.html",
        texto: "Todos os comandos SQL que o SQLite entende, com exemplos.",
      },
    ],
    sobre:
      "Todo sistema guarda dados em algum lugar, e quase sempre é num banco de dados relacional. Nesta trilha você monta o banco da cafeteria e aprende a consultar, alterar com segurança, juntar tabelas, resumir números para relatórios, modelar, acelerar com índices e usar SQL de dentro do código sem abrir brecha para injeção. Também aprende a conferir o SQL que a IA escreve.",
    aprender: [
      "Tabelas, linhas, colunas, chaves primárias e estrangeiras",
      "SELECT com WHERE, ORDER BY, LIMIT e o cuidado com NULL",
      "INSERT, UPDATE, DELETE e transações, sem apagar o que não devia",
      "JOIN entre várias tabelas",
      "COUNT, SUM, AVG, GROUP BY e HAVING",
      "Modelagem, índices e consultas com parâmetros no código",
      "ACID, níveis de isolamento e como evitar a atualização perdida",
    ],
    aulas: [
      {
        slug: "por-que-banco-de-dados",
        arquivo: "01-por-que-banco-de-dados",
        titulo: "Por que um banco de dados?",
        resumo: "A despensa organizada: tabelas, chaves e o SQL.",
        minutos: 18,
      },
      {
        slug: "consultando-com-select",
        arquivo: "02-consultando-com-select",
        titulo: "Consultando com SELECT",
        resumo: "WHERE, ORDER BY, LIMIT, LIKE e a pegadinha do NULL.",
        minutos: 25,
      },
      {
        slug: "criando-e-mudando-dados",
        arquivo: "03-criando-e-mudando-dados",
        titulo: "Criando e mudando dados",
        resumo: "CREATE, INSERT, UPDATE, DELETE e transações.",
        minutos: 25,
      },
      {
        slug: "relacionamentos-e-join",
        arquivo: "04-relacionamentos-e-join",
        titulo: "Relacionamentos e JOIN",
        resumo: "Chaves estrangeiras, INNER e LEFT JOIN.",
        minutos: 25,
      },
      {
        slug: "resumindo-dados",
        arquivo: "05-resumindo-dados",
        titulo: "Resumindo dados",
        resumo: "COUNT, SUM, GROUP BY, HAVING e a contagem dobrada.",
        minutos: 25,
      },
      {
        slug: "modelagem-indices-e-codigo",
        arquivo: "06-modelagem-indices-e-codigo",
        titulo: "Modelagem, índices e SQL no código",
        resumo: "Cada coisa na sua prateleira, o sumário do livro e parâmetros.",
        minutos: 25,
      },
      {
        slug: "acid-e-isolamento",
        arquivo: "07-acid-e-isolamento",
        titulo: "ACID e níveis de isolamento",
        resumo: "As quatro garantias, as anomalias e a atualização perdida.",
        minutos: 26,
      },
    ],
  },
  {
    id: "seguranca",
    nome: "Segurança para devs",
    pasta: "bastidores/seguranca-para-devs",
    grupo: "cozinha",
    bebida: "A vigilância sanitária",
    emoji: "🧾",
    frase: "Ninguém vê, mas sem ela o restaurante fecha.",
    pratica: {
      titulo: "Pratique do jeito certo",
      texto:
        "O OWASP Juice Shop é uma loja feita para ser atacada, de propósito e legalmente. Rode no seu computador e tente achar as falhas que você estudou.",
      url: "https://owasp.org/www-project-juice-shop/",
      rotulo: "Conhecer o Juice Shop",
    },
    documentacao: [
      {
        titulo: "OWASP Top 10:2025",
        url: "https://owasp.org/Top10/2025/",
        texto: "A lista oficial das dez categorias de risco mais importantes em aplicações web.",
      },
      {
        titulo: "OWASP Cheat Sheet Series",
        url: "https://cheatsheetseries.owasp.org/",
        texto: "Guias curtos e práticos: senhas, sessões, injeção, XSS, segredos e muito mais.",
      },
      {
        titulo: "Cartilha de Segurança para Internet (CERT.br)",
        url: "https://cartilha.cert.br/",
        texto: "Material brasileiro e gratuito sobre golpes, senhas, privacidade e proteção.",
      },
    ],
    sobre:
      "Segurança não é só trabalho da equipe de segurança: a maioria das falhas nasce em código comum. Esta trilha mostra o que todo dev precisa saber para não deixar portas abertas: pensar como quem ataca, guardar senhas do jeito certo, manter segredos fora do código, desconfiar da entrada do usuário, proteger o navegador, usar o OWASP Top 10 como checklist, cuidar dos pacotes que você instala e se preparar para a troca da criptografia que começa em 2027. Sem ensinar a invadir: ensinando a fechar as portas.",
    aprender: [
      "Os três pilares e a modelagem de ameaças",
      "Senhas com hash e sal, 2FA e um login bem feito",
      "Segredos fora do código e o que fazer quando vazam",
      "Injeção de SQL, validação de entrada e lista de permitidos",
      "XSS, cookies de sessão e HTTPS",
      "OWASP Top 10, controle de acesso e engenharia social",
      "Cadeia de suprimentos: pacotes sequestrados, worms no npm e como se proteger",
      "Criptografia e a virada pós-quântica (e pós-IA) que começa em 2027",
    ],
    aulas: [
      {
        slug: "pensar-em-seguranca",
        arquivo: "01-pensar-em-seguranca",
        titulo: "Pensar em segurança",
        resumo: "A vigilância sanitária, os três pilares e a modelagem de ameaças.",
        minutos: 18,
      },
      {
        slug: "senhas-e-autenticacao",
        arquivo: "02-senhas-e-autenticacao",
        titulo: "Senhas e autenticação",
        resumo: "Hash, sal, frases-senha e 2FA.",
        minutos: 25,
      },
      {
        slug: "segredos-no-codigo",
        arquivo: "03-segredos-no-codigo",
        titulo: "Segredos fora do código",
        resumo: ".env, chaves públicas e secretas, e o que fazer quando vaza.",
        minutos: 20,
      },
      {
        slug: "injecao-e-validacao",
        arquivo: "04-injecao-e-validacao",
        titulo: "Injeção e validação de entrada",
        resumo: "O texto que vira comando e a porta da cozinha.",
        minutos: 25,
      },
      {
        slug: "o-navegador-e-o-xss",
        arquivo: "05-o-navegador-e-o-xss",
        titulo: "O navegador e o XSS",
        resumo: "Escapar a saída, cookies protegidos e HTTPS.",
        minutos: 22,
      },
      {
        slug: "owasp-e-engenharia-social",
        arquivo: "06-owasp-e-engenharia-social",
        titulo: "OWASP Top 10 e engenharia social",
        resumo: "O checklist do mercado e o ataque às pessoas.",
        minutos: 22,
      },
      {
        slug: "cadeia-de-suprimentos",
        arquivo: "07-cadeia-de-suprimentos",
        titulo: "Dependências: a cadeia de suprimentos",
        resumo: "O fornecedor de farinha contaminado: worms no npm, nomes falsos e lockfile.",
        minutos: 24,
      },
      {
        slug: "criptografia-e-o-futuro",
        arquivo: "08-criptografia-e-o-futuro",
        titulo: "Criptografia e a virada pós-quântica",
        resumo:
          "RSA e curvas elípticas de saída: o alerta de dezembro de 2026 e o que fazer em 2027.",
        minutos: 26,
      },
    ],
  },
  {
    id: "arquitetura",
    nome: "Arquitetura de software",
    pasta: "bastidores/arquitetura-de-software",
    grupo: "cozinha",
    bebida: "A brigada de cozinha",
    emoji: "🧑‍🍳",
    frase: "Cada um no seu posto: é isso que faz o prato sair no horário.",
    sobre:
      "Arquitetura é o conjunto de decisões difíceis de mudar depois. Não é diagrama bonito nem nome de padrão: é escolher onde cada coisa mora, quem pode falar com quem e o que você aceita perder em troca do que ganha. Esta trilha mostra acoplamento e coesão de verdade, as camadas e as fronteiras (incluindo Clean e Hexagonal sem misticismo), monolito contra serviços com os números reais, cache e consistência, e como registrar uma decisão para o time de daqui a dois anos entender.",
    aprender: [
      "O que é arquitetura: decisões caras de mudar e trade-offs explícitos",
      "Acoplamento, coesão e a direção das dependências",
      "Camadas e fronteiras: MVC, Repository, Clean e Hexagonal no concreto",
      "Monolito, módulos e serviços: o que cada um custa de verdade",
      "Dados, cache, fila e consistência eventual",
      "ADR: registrar a decisão, o contexto e a consequência",
    ],
    pratica: {
      titulo: "Desenhe e defenda",
      texto:
        "Os desafios do repositório são de projeto e revisão: você desenha a arquitetura de um sistema real, escreve o ADR e defende as suas escolhas para a galera.",
      url: `${ESTUDOS_REPO_URL}/tree/main/bastidores/arquitetura-de-software`,
      rotulo: "Ver os desafios de arquitetura",
    },
    documentacao: [
      {
        titulo: "Martin Fowler: catálogo de arquitetura",
        url: "https://martinfowler.com/architecture/",
        texto: "Artigos de referência sobre microsserviços, monolito, camadas e evolução.",
      },
      {
        titulo: "Architectural Decision Records",
        url: "https://adr.github.io/",
        texto: "O formato aberto para registrar decisões de arquitetura, com modelos prontos.",
      },
      {
        titulo: "The Twelve-Factor App",
        url: "https://12factor.net/pt_br/",
        texto: "Doze práticas para aplicações que sobem na nuvem sem dor, em português.",
      },
    ],
    aulas: [
      {
        slug: "o-que-e-arquitetura",
        arquivo: "01-o-que-e-arquitetura",
        titulo: "O que é arquitetura",
        resumo:
          "Decisões caras de mudar, trade-off explícito e requisitos que não aparecem na tela.",
        minutos: 25,
      },
      {
        slug: "acoplamento-e-coesao",
        arquivo: "02-acoplamento-e-coesao",
        titulo: "Acoplamento e coesão",
        resumo: "A bancada bagunçada: quem depende de quem, e para que lado a seta aponta.",
        minutos: 28,
      },
      {
        slug: "camadas-e-fronteiras",
        arquivo: "03-camadas-e-fronteiras",
        titulo: "Camadas e fronteiras",
        resumo: "MVC, Repository, Clean e Hexagonal explicados com a cozinha, e sem misticismo.",
        minutos: 30,
      },
      {
        slug: "monolito-e-servicos",
        arquivo: "04-monolito-e-servicos",
        titulo: "Monolito, módulos e serviços",
        resumo:
          "O que microsserviço cobra em troca, e por que começar monolito é quase sempre certo.",
        minutos: 28,
      },
      {
        slug: "dados-cache-e-consistencia",
        arquivo: "05-dados-cache-e-consistencia",
        titulo: "Dados, cache e consistência",
        resumo: "Onde o dado mora, o que o cache quebra e o que é consistência eventual.",
        minutos: 28,
      },
      {
        slug: "decidir-e-documentar",
        arquivo: "06-decidir-e-documentar",
        titulo: "Decidir, documentar e evoluir",
        resumo:
          "ADR, dívida técnica escolhida de propósito e como trocar o motor com o carro andando.",
        minutos: 25,
      },
    ],
  },
  {
    id: "design-system",
    nome: "Design System",
    pasta: "bastidores/design-system",
    grupo: "cozinha",
    bebida: "A louça e o uniforme",
    emoji: "🍽️",
    frase: "A mesma louça em toda mesa: é assim que a casa tem cara própria.",
    sobre:
      "Por que o botão da tela de login é diferente do botão do checkout? Porque alguém decidiu na hora. Design system é o conjunto de decisões de interface guardadas em um lugar só: cor, tipografia, espaço, componentes, estados e regras de uso, com o mesmo nome no Figma e no código. Esta trilha serve tanto para quem desenha quanto para quem implementa, e trata a acessibilidade como parte do sistema, não como enfeite no fim.",
    aprender: [
      "O que é (e o que não é) um design system",
      "Tokens: cor, tipografia, espaçamento, raio e sombra com nome e escala",
      "Componentes, variantes e todos os estados que ninguém desenha",
      "Acessibilidade na prática: contraste, foco, alvo de toque e teclado",
      "Do Figma ao código sem telefone sem fio",
      "Documentar, versionar e manter o sistema vivo",
    ],
    pratica: {
      titulo: "Monte o seu mini sistema",
      texto:
        "Os desafios do repositório montam um design system pequeno de ponta a ponta: tokens, três componentes com todos os estados, teste de acessibilidade e a página de documentação.",
      url: `${ESTUDOS_REPO_URL}/tree/main/bastidores/design-system`,
      rotulo: "Ver os desafios de design system",
    },
    documentacao: [
      {
        titulo: "WCAG 2.2 (W3C)",
        url: "https://www.w3.org/WAI/standards-guidelines/wcag/",
        texto: "As diretrizes oficiais de acessibilidade, com os critérios de cada nível.",
      },
      {
        titulo: "MDN: propriedades personalizadas do CSS",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/CSS/Using_CSS_custom_properties",
        texto: "As variáveis do CSS, que é como os tokens viram código na web.",
      },
      {
        titulo: "Material Design",
        url: "https://m3.material.io/",
        texto: "Um design system público e completo, bom para ver estrutura e documentação.",
      },
    ],
    aulas: [
      {
        slug: "o-que-e-design-system",
        arquivo: "01-o-que-e-design-system",
        titulo: "O que é um design system",
        resumo: "A louça da casa: biblioteca de componentes, guia de estilo e o que os separa.",
        minutos: 22,
      },
      {
        slug: "tokens",
        arquivo: "02-tokens",
        titulo: "Tokens: cor, tipo e espaço",
        resumo: "Dar nome à decisão: escalas, camadas de token e o fim do #3B82F6 solto.",
        minutos: 28,
      },
      {
        slug: "componentes-e-estados",
        arquivo: "03-componentes-e-estados",
        titulo: "Componentes, variantes e estados",
        resumo: "Os oito estados que ninguém desenha, e a anatomia de um botão de verdade.",
        minutos: 28,
      },
      {
        slug: "acessibilidade",
        arquivo: "04-acessibilidade",
        titulo: "Acessibilidade na prática",
        resumo: "Contraste, foco visível, alvo de toque, teclado e o que o leitor de tela anuncia.",
        minutos: 30,
      },
      {
        slug: "do-figma-ao-codigo",
        arquivo: "05-do-figma-ao-codigo",
        titulo: "Do Figma ao código",
        resumo: "Mesmo nome dos dois lados, handoff sem telefone sem fio e o que automatizar.",
        minutos: 25,
      },
      {
        slug: "documentar-e-manter",
        arquivo: "06-documentar-e-manter",
        titulo: "Documentar e manter vivo",
        resumo: "Versão, depreciação, governança e por que a maioria dos sistemas morre.",
        minutos: 25,
      },
    ],
  },
  {
    id: "legado",
    nome: "Código legado e manutenção",
    pasta: "bastidores/codigo-legado",
    grupo: "cozinha",
    bebida: "A receita da vó",
    emoji: "📜",
    frase: "Ninguém sabe por que leva aquela pitada, mas se tirar, desanda.",
    sobre:
      "A maior parte do trabalho de quem programa não é começar projeto novo: é entrar num sistema que já está no ar, que alguém escreveu com pressa e que paga as contas da empresa. Depois de 2025 e 2026, com muito código feito às pressas (por gente e por IA), esse trabalho só cresce. Esta trilha ensina a ler código que você não escreveu, prender o comportamento com testes antes de mexer, refatorar em passos pequenos, pagar a dívida técnica, atualizar dependências velhas e migrar sem parar a operação.",
    aprender: [
      "O que é código legado e por que ele vale dinheiro",
      "Ler um sistema desconhecido sem se perder (e usar a IA como guia, não como oráculo)",
      "Testes de caracterização: prender o que o código faz hoje",
      "Refatorar em passos pequenos, sem misturar com funcionalidade nova",
      "Dívida técnica e dependências velhas: medir, priorizar e pagar",
      "Migrar aos poucos com o padrão figueira-estranguladora, flags e volta rápida",
    ],
    pratica: {
      titulo: "Pratique com a Gilded Rose",
      texto:
        "A Gilded Rose é um código legado de propósito: confuso, sem testes e com uma regra nova para colocar. Escreva os testes de caracterização primeiro, refatore em passos pequenos e só depois adicione a regra.",
      url: "https://github.com/emilybache/GildedRose-Refactoring-Kata",
      rotulo: "Abrir a Gilded Rose",
    },
    documentacao: [
      {
        titulo: "Catálogo de refatorações (Martin Fowler)",
        url: "https://refactoring.com/catalog/",
        texto:
          "Cada refatoração com nome, motivo e passo a passo: extrair função, renomear, mover.",
      },
      {
        titulo: "Strangler Fig Application",
        url: "https://martinfowler.com/bliki/StranglerFigApplication.html",
        texto:
          "O artigo original sobre trocar um sistema velho aos poucos, sem a reescrita gigante.",
      },
      {
        titulo: "Dependabot (GitHub)",
        url: "https://docs.github.com/pt/code-security/dependabot",
        texto:
          "Pull requests automáticos para atualizar dependências e corrigir falhas conhecidas.",
      },
    ],
    aulas: [
      {
        slug: "o-que-e-legado",
        arquivo: "01-o-que-e-legado",
        titulo: "O que é código legado",
        resumo: "A receita da vó: o código que funciona, ninguém entende e paga as contas.",
        minutos: 18,
      },
      {
        slug: "ler-codigo-dos-outros",
        arquivo: "02-ler-codigo-dos-outros",
        titulo: "Ler código que você não escreveu",
        resumo: "Rodar, achar a porta de entrada, seguir um pedido e anotar o mapa.",
        minutos: 24,
      },
      {
        slug: "testes-de-caracterizacao",
        arquivo: "03-testes-de-caracterizacao",
        titulo: "Prender o comportamento antes de mexer",
        resumo: "Testes de caracterização: anotar o gosto da receita antes de mudar o tempero.",
        minutos: 24,
      },
      {
        slug: "refatorar-sem-quebrar",
        arquivo: "04-refatorar-sem-quebrar",
        titulo: "Refatorar sem quebrar",
        resumo: "Passos pequenos, um commit por passo e nunca refatorar junto com funcionalidade.",
        minutos: 26,
      },
      {
        slug: "divida-e-dependencias",
        arquivo: "05-divida-e-dependencias",
        titulo: "Dívida técnica e dependência velha",
        resumo: "Que dívida vale pagar, quando, e como atualizar pacotes sem medo.",
        minutos: 24,
      },
      {
        slug: "migrar-sem-parar",
        arquivo: "06-migrar-sem-parar",
        titulo: "Migrar sem fechar a cafeteria",
        resumo: "Figueira-estranguladora, feature flag, rodar em paralelo e voltar rápido.",
        minutos: 26,
      },
    ],
  },
  {
    id: "design-de-sistemas",
    nome: "Design de sistemas",
    pasta: "bastidores/design-de-sistemas",
    grupo: "cozinha",
    bebida: "A hora do rush",
    emoji: "⏰",
    frase: "Um café para dez é fácil. Para dez mil, ao mesmo tempo, é outra receita.",
    sobre:
      "Arquitetura diz como organizar o código. Design de sistemas diz como o sistema inteiro aguenta gente de verdade: muitos usuários, muitos dados, peças que caem. É também a etapa que mais pesa nas entrevistas para vagas sênior e para fora do país. Esta trilha ensina a levantar requisitos, fazer as contas de cabeça, escalar servidor e banco, entender o balanceador e a elasticidade, usar cache e fila, sobreviver a falhas, manter a consistência entre serviços, migrar um monolito e, no fim, desenhar o chat da Unidunedev do zero, como numa entrevista.",
    aprender: [
      "Requisitos funcionais e não funcionais: o que o sistema faz e o quanto aguenta",
      "Estimativas de cabeça: usuários, pedidos por segundo e armazenamento",
      "Escalar: vertical e horizontal, servidor sem estado, réplicas e partições",
      "Balanceador por dentro, health checks e elasticidade (escala automática)",
      "Cache e fila: a vitrine e a comanda",
      "Falhas: timeout, nova tentativa, idempotência e degradar com elegância",
      "Transações distribuídas: 2PC, saga, outbox e inbox",
      "Do monolito aos microsserviços: quando, onde cortar e como migrar os dados",
      "Uma entrevista de design de sistemas completa, do zero ao desenho",
    ],
    pratica: {
      titulo: "Treine como na entrevista",
      texto:
        "O System Design Primer reúne exercícios clássicos (encurtador de links, feed, chat) com soluções comentadas. Faça um por semana: requisitos, contas, desenho e gargalos, nessa ordem.",
      url: "https://github.com/donnemartin/system-design-primer",
      rotulo: "Abrir o System Design Primer",
    },
    documentacao: [
      {
        titulo: "System Design Primer",
        url: "https://github.com/donnemartin/system-design-primer",
        texto: "O guia aberto mais usado para estudar design de sistemas, com exercícios.",
      },
      {
        titulo: "AWS Well-Architected",
        url: "https://aws.amazon.com/architecture/well-architected/",
        texto:
          "Os pilares de um sistema bem desenhado: confiabilidade, segurança, custo e desempenho.",
      },
      {
        titulo: "Designing Data-Intensive Applications",
        url: "https://dataintensive.net/",
        texto: "O livro de referência sobre dados, réplicas, partições e consistência.",
      },
    ],
    aulas: [
      {
        slug: "do-app-ao-sistema",
        arquivo: "01-do-app-ao-sistema",
        titulo: "Do app ao sistema",
        resumo: "O que muda quando a cafeteria enche, e como é a entrevista de design.",
        minutos: 20,
      },
      {
        slug: "fazer-as-contas",
        arquivo: "02-fazer-as-contas",
        titulo: "Fazer as contas de cabeça",
        resumo: "Usuários, pedidos por segundo e bytes: estimar antes de desenhar.",
        minutos: 24,
      },
      {
        slug: "escalar-servidor-e-banco",
        arquivo: "03-escalar-servidor-e-banco",
        titulo: "Mais caixas, mais baristas",
        resumo: "Servidor sem estado, balanceador, réplicas de leitura e partições.",
        minutos: 28,
      },
      {
        slug: "balanceador-e-elasticidade",
        arquivo: "04-balanceador-e-elasticidade",
        titulo: "Balanceador e elasticidade",
        resumo: "A recepcionista na porta e a equipe que cresce e encolhe com o movimento.",
        minutos: 26,
      },
      {
        slug: "cache-e-filas",
        arquivo: "05-cache-e-filas",
        titulo: "Cache e filas",
        resumo: "A vitrine de pão pronto e a comanda na parede.",
        minutos: 28,
      },
      {
        slug: "quando-algo-cai",
        arquivo: "06-quando-algo-cai",
        titulo: "Quando algo cai",
        resumo: "Timeout, nova tentativa com espera, idempotência e degradar com elegância.",
        minutos: 26,
      },
      {
        slug: "transacoes-distribuidas",
        arquivo: "07-transacoes-distribuidas",
        titulo: "Transações distribuídas",
        resumo: "2PC, saga orquestrada e coreografada, outbox e inbox.",
        minutos: 30,
      },
      {
        slug: "do-monolito-aos-servicos",
        arquivo: "08-do-monolito-aos-servicos",
        titulo: "Do monolito aos serviços",
        resumo: "Por que migrar, onde cortar e como separar os dados sem parar a empresa.",
        minutos: 30,
      },
      {
        slug: "desenhando-o-chat",
        arquivo: "09-desenhando-o-chat",
        titulo: "Na prática: desenhar o chat da Unidunedev",
        resumo: "Uma entrevista inteira, do requisito ao desenho final.",
        minutos: 32,
      },
    ],
  },
  {
    id: "producao",
    nome: "Produção sem desastre",
    pasta: "bastidores/producao-sem-desastre",
    grupo: "cozinha",
    bebida: "O alarme de fumaça",
    emoji: "🚨",
    frase: "Ninguém lembra dele, até o dia em que ele salva a cozinha.",
    sobre:
      "Em abril de 2026, um agente de IA apagou o banco de produção de uma empresa e todos os backups em 9 segundos. A IA errou, mas o desastre só foi possível porque a produção estava aberta demais. Esta trilha é sobre o que separa um projeto de faculdade de um sistema em que as pessoas confiam: ambientes separados, permissão mínima para gente e para agente, backup que já foi restaurado, logs e alertas, deploy com volta e o que fazer (e não fazer) quando dá ruim.",
    aprender: [
      "Desenvolvimento, homologação e produção: por que separar",
      "Permissão mínima para pessoas, chaves e agentes de IA",
      "Backup de verdade: 3-2-1, isolado e testado com restauração",
      "Logs, métricas e alertas que ajudam (e não só fazem barulho)",
      "Deploy aos poucos, migração de banco segura e botão de voltar",
      "Incidente, comunicação e postmortem sem culpados",
    ],
    pratica: {
      titulo: "Faça um simulado de incêndio",
      texto:
        "Escolha um projeto seu com banco de dados. Faça um backup, apague uma cópia de teste do banco e restaure a partir do backup, cronometrando. Depois escreva um postmortem de uma página: o que aconteceu, quanto tempo levou e o que você mudaria. O capítulo do Google sobre postmortem é o modelo.",
      url: "https://sre.google/sre-book/postmortem-culture/",
      rotulo: "Ler sobre postmortem no livro de SRE",
    },
    documentacao: [
      {
        titulo: "Livros de SRE do Google",
        url: "https://sre.google/books/",
        texto:
          "Os livros gratuitos sobre manter sistemas no ar: alertas, incidentes e confiabilidade.",
      },
      {
        titulo: "OpenTelemetry",
        url: "https://opentelemetry.io/docs/",
        texto: "O padrão aberto para logs, métricas e rastros, em várias linguagens.",
      },
      {
        titulo: "The Twelve-Factor App",
        url: "https://12factor.net/pt_br/",
        texto: "Configuração, logs, ambientes e deploy do jeito que a nuvem espera.",
      },
    ],
    aulas: [
      {
        slug: "producao-nao-e-o-seu-computador",
        arquivo: "01-producao-nao-e-o-seu-computador",
        titulo: "Produção não é o seu computador",
        resumo: "Ambientes separados e o caso dos 9 segundos.",
        minutos: 20,
      },
      {
        slug: "permissao-minima",
        arquivo: "02-permissao-minima",
        titulo: "Permissão mínima, para gente e para agente",
        resumo: "Cada um com a chave só da porta que precisa abrir.",
        minutos: 24,
      },
      {
        slug: "backup-de-verdade",
        arquivo: "03-backup-de-verdade",
        titulo: "Backup que você já restaurou",
        resumo: "A regra 3-2-1, backup isolado e o simulado de restauração.",
        minutos: 22,
      },
      {
        slug: "logs-metricas-e-alertas",
        arquivo: "04-logs-metricas-e-alertas",
        titulo: "Logs, métricas e alertas",
        resumo: "O alarme de fumaça que toca na hora certa e não a cada torrada.",
        minutos: 24,
      },
      {
        slug: "deploy-sem-medo",
        arquivo: "05-deploy-sem-medo",
        titulo: "Deploy sem medo",
        resumo: "Aos poucos, com migração segura, flag e botão de voltar.",
        minutos: 24,
      },
      {
        slug: "incidente-e-postmortem",
        arquivo: "06-incidente-e-postmortem",
        titulo: "Deu ruim: incidente e postmortem",
        resumo: "Apagar o fogo, avisar quem precisa e aprender sem caçar culpados.",
        minutos: 22,
      },
    ],
  },
  {
    id: "produto",
    nome: "Como um software funciona",
    pasta: "profissoes/produto",
    grupo: "profissoes",
    bebida: "Pão francês",
    emoji: "🥖",
    frase: "O pão de cada dia: comece por aqui antes de escolher uma área.",
    sobre:
      "Antes de escolher uma profissão, vale entender o produto inteiro: o que acontece entre o seu clique e a resposta na tela, quem cuida de cada parte e como todas as áreas trabalham juntas. É o mapa que você vai usar no projeto do chat.",
    aprender: [
      "Cliente, servidor, requisição e resposta",
      "HTTP, rotas e JSON sem mistério",
      "Quem cuida de cada camada do produto",
      "O chat da Unidunedev desmontado peça por peça",
    ],
    peso: 1,
    linguagens: ["javascript", "python", "java", "sql"],
    noChat: "Esta trilha é o mapa do chat inteiro: cada aula mostra uma parte dele.",
    aulas: [
      {
        slug: "do-clique-a-resposta",
        arquivo: "01-do-clique-a-resposta",
        titulo: "Do clique à resposta",
        resumo: "Cliente, servidor, HTTP e JSON: a viagem de uma requisição.",
        minutos: 15,
      },
      {
        slug: "quem-cuida-de-cada-parte",
        arquivo: "02-quem-cuida-de-cada-parte",
        titulo: "Quem cuida de cada parte",
        resumo: "As profissões no mapa e como uma funcionalidade nasce.",
        minutos: 12,
      },
      {
        slug: "o-chat-por-dentro",
        arquivo: "03-o-chat-por-dentro",
        titulo: "O chat da Unidunedev por dentro",
        resumo: "Nosso próximo projeto, desmontado camada por camada.",
        minutos: 15,
      },
    ],
  },
  {
    id: "qa",
    nome: "QA e testes",
    pasta: "profissoes/qa",
    grupo: "profissoes",
    bebida: "Pão de queijo",
    emoji: "🧀",
    frase: "Leve e viciante: experimenta tudo antes de ir para a mesa.",
    sobre:
      "QA (Quality Assurance, garantia de qualidade) é quem garante que o produto funciona antes de chegar no usuário: planeja testes, caça bugs, automatiza verificações e defende a experiência de quem vai usar.",
    aprender: [
      "Testes manuais e automatizados",
      "A pirâmide de testes",
      "Como escrever um bom relato de bug",
      "Ferramentas como Playwright, Cypress e pytest",
    ],
    peso: 1,
    linguagens: ["python", "javascript", "java"],
    noChat:
      "No chat, QA testa o fluxo inteiro: entrar, criar sala, mandar mensagem, e o que acontece se a internet cair no meio.",
    aulas: [
      {
        slug: "o-que-faz",
        arquivo: "01-o-que-faz",
        titulo: "O que faz e onde fica",
        resumo: "A função de quem trabalha com QA e o lugar dela no produto.",
        minutos: 12,
      },
      {
        slug: "ferramentas",
        arquivo: "02-ferramentas",
        titulo: "Linguagens e ferramentas",
        resumo: "O que se usa no dia a dia (e por onde começar).",
        minutos: 12,
      },
      {
        slug: "conceitos",
        arquivo: "03-conceitos",
        titulo: "Conceitos e arquitetura",
        resumo: "As ideias que aparecem em qualquer empresa.",
        minutos: 15,
      },
      {
        slug: "roadmap",
        arquivo: "04-roadmap",
        titulo: "Roadmap do nosso jeito",
        resumo: "Como chegar lá aos poucos, etapa por etapa.",
        minutos: 10,
      },
    ],
  },
  {
    id: "ui-ux",
    nome: "UI/UX Design",
    pasta: "profissoes/ui-ux",
    grupo: "profissoes",
    bebida: "Macaron",
    emoji: "🌈",
    frase: "Delicado, colorido e pensado nos mínimos detalhes.",
    sobre:
      "UX (experiência do usuário) é pensar como a pessoa vai usar o produto: o caminho, as dificuldades, o que ela sente. UI (interface) é o visual: cores, tipografia, botões e telas. Quem trabalha com design desenha o produto antes de existir código.",
    aprender: [
      "A diferença entre UI e UX",
      "Pesquisa, wireframe e protótipo",
      "Cores, tipografia, hierarquia e acessibilidade",
      "Figma e design systems",
    ],
    peso: 1,
    linguagens: ["html-css"],
    noChat:
      "No chat, UI/UX desenha as telas, define as cores e decide como deve ser criar uma sala ou responder uma mensagem.",
    aulas: [
      {
        slug: "o-que-faz",
        arquivo: "01-o-que-faz",
        titulo: "O que faz e onde fica",
        resumo: "A função de quem trabalha com UI/UX e o lugar dela no produto.",
        minutos: 12,
      },
      {
        slug: "ferramentas",
        arquivo: "02-ferramentas",
        titulo: "Linguagens e ferramentas",
        resumo: "O que se usa no dia a dia (e por onde começar).",
        minutos: 12,
      },
      {
        slug: "conceitos",
        arquivo: "03-conceitos",
        titulo: "Conceitos e arquitetura",
        resumo: "As ideias que aparecem em qualquer empresa.",
        minutos: 15,
      },
      {
        slug: "roadmap",
        arquivo: "04-roadmap",
        titulo: "Roadmap do nosso jeito",
        resumo: "Como chegar lá aos poucos, etapa por etapa.",
        minutos: 10,
      },
    ],
  },
  {
    id: "front-end",
    nome: "Front-end",
    pasta: "profissoes/front-end",
    grupo: "profissoes",
    bebida: "Cupcake",
    emoji: "🧁",
    frase: "A parte que todo mundo vê (e quer pegar primeiro).",
    sobre:
      "Front-end é quem constrói o que roda no navegador: as telas, os botões, as animações e a conversa com o back-end. Transforma o design em código e cuida para o site funcionar em qualquer tela.",
    aprender: [
      "HTML, CSS e JavaScript: quem faz o quê",
      "Componentes, estado e rotas",
      "Como o front conversa com a API",
      "Frameworks como React, Angular e Vue",
    ],
    peso: 2,
    linguagens: ["html-css", "javascript", "typescript"],
    noChat:
      "No chat, o front-end constrói a versão web: lista de salas, a conversa e o campo de mensagem que fala com a API.",
    aulas: [
      {
        slug: "o-que-faz",
        arquivo: "01-o-que-faz",
        titulo: "O que faz e onde fica",
        resumo: "A função de quem trabalha com front-end e o lugar dela no produto.",
        minutos: 12,
      },
      {
        slug: "ferramentas",
        arquivo: "02-ferramentas",
        titulo: "Linguagens e ferramentas",
        resumo: "O que se usa no dia a dia (e por onde começar).",
        minutos: 12,
      },
      {
        slug: "conceitos",
        arquivo: "03-conceitos",
        titulo: "Conceitos e arquitetura",
        resumo: "As ideias que aparecem em qualquer empresa.",
        minutos: 15,
      },
      {
        slug: "roadmap",
        arquivo: "04-roadmap",
        titulo: "Roadmap do nosso jeito",
        resumo: "Como chegar lá aos poucos, etapa por etapa.",
        minutos: 10,
      },
    ],
  },
  {
    id: "mobile",
    nome: "Mobile",
    pasta: "profissoes/mobile",
    grupo: "profissoes",
    bebida: "Croissant",
    emoji: "🥐",
    frase: "Várias camadas de massa, cabe na palma da mão.",
    sobre:
      "Mobile é quem cria os apps que a gente instala no celular. Usa recursos que o site não tem (câmera, notificações, GPS), precisa funcionar com internet ruim e passa pela aprovação das lojas.",
    aprender: [
      "Nativo × multiplataforma",
      "Flutter, Kotlin, Swift e React Native",
      "Arquitetura, estado e navegação no app",
      "Do código até a loja de aplicativos",
    ],
    peso: 2,
    linguagens: ["dart", "kotlin", "swift", "javascript"],
    noChat:
      "No chat, o mobile faz o app para Android e iOS, com notificação quando chega mensagem nova.",
    aulas: [
      {
        slug: "o-que-faz",
        arquivo: "01-o-que-faz",
        titulo: "O que faz e onde fica",
        resumo: "A função de quem trabalha com mobile e o lugar dela no produto.",
        minutos: 12,
      },
      {
        slug: "ferramentas",
        arquivo: "02-ferramentas",
        titulo: "Linguagens e ferramentas",
        resumo: "O que se usa no dia a dia (e por onde começar).",
        minutos: 12,
      },
      {
        slug: "conceitos",
        arquivo: "03-conceitos",
        titulo: "Conceitos e arquitetura",
        resumo: "As ideias que aparecem em qualquer empresa.",
        minutos: 15,
      },
      {
        slug: "roadmap",
        arquivo: "04-roadmap",
        titulo: "Roadmap do nosso jeito",
        resumo: "Como chegar lá aos poucos, etapa por etapa.",
        minutos: 10,
      },
    ],
  },
  {
    id: "back-end",
    nome: "Back-end",
    pasta: "profissoes/back-end",
    grupo: "profissoes",
    bebida: "Bolo de chocolate",
    emoji: "🎂",
    frase: "Três camadas, recheio denso: pesado, mas é ele que sustenta a festa.",
    sobre:
      "Back-end é o que roda no servidor: recebe as requisições, aplica as regras de negócio, conversa com o banco de dados e devolve as respostas. O usuário não vê, mas sem ele nada funciona.",
    aprender: [
      "APIs REST: rotas, métodos e status",
      "Regras de negócio e arquitetura em camadas",
      "Bancos de dados SQL e NoSQL",
      "Autenticação e segurança",
    ],
    peso: 3,
    linguagens: ["java", "python", "javascript", "csharp", "go", "sql"],
    noChat:
      "No chat, o back-end cria a API (login, salas, mensagens), guarda tudo no banco e entrega as mensagens em tempo real.",
    aulas: [
      {
        slug: "o-que-faz",
        arquivo: "01-o-que-faz",
        titulo: "O que faz e onde fica",
        resumo: "A função de quem trabalha com back-end e o lugar dela no produto.",
        minutos: 12,
      },
      {
        slug: "ferramentas",
        arquivo: "02-ferramentas",
        titulo: "Linguagens e ferramentas",
        resumo: "O que se usa no dia a dia (e por onde começar).",
        minutos: 12,
      },
      {
        slug: "conceitos",
        arquivo: "03-conceitos",
        titulo: "Conceitos e arquitetura",
        resumo: "As ideias que aparecem em qualquer empresa.",
        minutos: 15,
      },
      {
        slug: "roadmap",
        arquivo: "04-roadmap",
        titulo: "Roadmap do nosso jeito",
        resumo: "Como chegar lá aos poucos, etapa por etapa.",
        minutos: 10,
      },
    ],
  },
  {
    id: "devops",
    nome: "DevOps",
    pasta: "profissoes/devops",
    grupo: "profissoes",
    bebida: "Pão de fermentação natural",
    emoji: "🍞",
    frase: "Exige paciência e cuidado todo dia. Pesado, mas vale cada fatia.",
    sobre:
      "DevOps cuida do caminho entre o código e o usuário: servidores, nuvem, deploy automático, monitoramento e tudo que faz o sistema ficar no ar. Junta desenvolvimento (Dev) e operação (Ops).",
    aprender: [
      "Linux, terminal e redes",
      "CI/CD: testar e publicar sozinho",
      "Containers, Docker e nuvem",
      "Monitoramento e infraestrutura como código",
    ],
    peso: 3,
    linguagens: ["bash", "python", "go"],
    noChat:
      "No chat, DevOps publica cada versão automaticamente, cuida do servidor e avisa se o sistema cair.",
    aulas: [
      {
        slug: "o-que-faz",
        arquivo: "01-o-que-faz",
        titulo: "O que faz e onde fica",
        resumo: "A função de quem trabalha com DevOps e o lugar dela no produto.",
        minutos: 12,
      },
      {
        slug: "ferramentas",
        arquivo: "02-ferramentas",
        titulo: "Linguagens e ferramentas",
        resumo: "O que se usa no dia a dia (e por onde começar).",
        minutos: 12,
      },
      {
        slug: "conceitos",
        arquivo: "03-conceitos",
        titulo: "Conceitos e arquitetura",
        resumo: "As ideias que aparecem em qualquer empresa.",
        minutos: 15,
      },
      {
        slug: "roadmap",
        arquivo: "04-roadmap",
        titulo: "Roadmap do nosso jeito",
        resumo: "Como chegar lá aos poucos, etapa por etapa.",
        minutos: 10,
      },
    ],
  },
  {
    id: "ciberseguranca",
    nome: "Cibersegurança",
    pasta: "profissoes/ciberseguranca",
    grupo: "profissoes",
    bebida: "Bolo de rolo",
    emoji: "🌀",
    frase: "Defesa em camadas: uma fina por cima da outra.",
    sobre:
      "Cibersegurança protege sistemas, dados e pessoas: previne, detecta, responde e aprende com ataques. Tem espaço para quem gosta de investigar, de programar, de testar sistemas com autorização ou de organizar regras e riscos.",
    aprender: [
      "As áreas: defesa, resposta a incidentes, pentest, AppSec, nuvem e governança",
      "Ferramentas como Wireshark, SIEM, Burp Suite e o terminal Linux",
      "Vulnerabilidade, ameaça, risco, CVE e resposta a incidentes",
      "Como começar com CTFs, sempre de forma ética e legal",
    ],
    peso: 3,
    linguagens: ["python", "bash", "sql", "javascript"],
    noChat:
      "No chat, segurança revisa quem pode ler cada sala no banco, protege o login, procura segredos no repositório e fica de olho em tentativas de abuso.",
    documentacao: [
      {
        titulo: "OverTheWire: Bandit",
        url: "https://overthewire.org/wargames/bandit/",
        texto: "O terminal Linux em formato de jogo: cada nível dá a senha do próximo.",
      },
      {
        titulo: "picoCTF",
        url: "https://picoctf.org/",
        texto: "Desafios de segurança gratuitos, feitos para quem está começando.",
      },
    ],
    aulas: [
      {
        slug: "o-que-faz",
        arquivo: "01-o-que-faz",
        titulo: "O que faz quem trabalha com cibersegurança",
        resumo: "As áreas, o dia a dia e a ética da profissão.",
        minutos: 10,
      },
      {
        slug: "ferramentas",
        arquivo: "02-ferramentas",
        titulo: "Ferramentas e linguagens",
        resumo: "Terminal, redes, SIEM, Burp e companhia.",
        minutos: 10,
      },
      {
        slug: "conceitos",
        arquivo: "03-conceitos",
        titulo: "Conceitos da área",
        resumo: "Risco, CVE, etapas de um ataque, backup e resposta a incidentes.",
        minutos: 15,
      },
      {
        slug: "roadmap",
        arquivo: "04-roadmap",
        titulo: "Roadmap do nosso jeito",
        resumo: "Da base aos CTFs, sem pressa.",
        minutos: 10,
      },
    ],
  },
  {
    id: "ia-engenharia",
    nome: "Engenharia de IA",
    pasta: "profissoes/engenharia-de-ia",
    grupo: "profissoes",
    bebida: "Bolo de pote",
    emoji: "🍰",
    frase: "Camada sobre camada: o modelo é só a última colherada.",
    sobre:
      "A profissão mais nova da padaria. Engenharia de IA não é treinar modelos do zero: é construir produtos em cima de modelos que já existem, cuidando do que vai no contexto, das ferramentas que a IA pode usar, dos testes que provam que a resposta está boa e da conta no fim do mês. É engenharia de software comum com três ingredientes a mais: contexto, avaliação e um sistema que às vezes erra.",
    aprender: [
      "O que a área faz de verdade, sem o hype dos títulos",
      "RAG, contexto, ferramentas, agentes e MCP em palavras simples",
      "Avaliação (evals): como provar que a resposta melhorou",
      "Um roadmap que começa em Python, API e banco de dados",
    ],
    peso: 3,
    linguagens: ["python", "typescript", "sql"],
    noChat:
      "No chat da Unidunedev, é a área que decide o que o modelo vê de cada sala, quais ferramentas ele pode chamar e como medir se a resposta ajudou a pessoa.",
    documentacao: [
      {
        titulo: "Model Context Protocol",
        url: "https://modelcontextprotocol.io/",
        texto: "O protocolo aberto que conecta uma IA a ferramentas e dados, com exemplos.",
      },
      {
        titulo: "Hugging Face: cursos",
        url: "https://huggingface.co/learn",
        texto: "Cursos gratuitos de LLM, agentes e aprendizado de máquina, com código.",
      },
      {
        titulo: "Google: Machine Learning Crash Course",
        url: "https://developers.google.com/machine-learning/crash-course",
        texto: "A base de aprendizado de máquina explicada do zero, de graça.",
      },
    ],
    aulas: [
      {
        slug: "o-que-faz",
        arquivo: "01-o-que-faz",
        titulo: "O que faz quem trabalha com engenharia de IA",
        resumo: "A profissão por trás dos títulos novos, e o que ela não é.",
        minutos: 15,
      },
      {
        slug: "ferramentas",
        arquivo: "02-ferramentas",
        titulo: "Ferramentas e linguagens",
        resumo: "Python, APIs de modelo, banco vetorial, fila e painel de custo.",
        minutos: 15,
      },
      {
        slug: "conceitos",
        arquivo: "03-conceitos",
        titulo: "Conceitos da área",
        resumo: "Token, contexto, RAG, ferramentas, agente, eval e alucinação.",
        minutos: 20,
      },
      {
        slug: "roadmap",
        arquivo: "04-roadmap",
        titulo: "Roadmap do nosso jeito",
        resumo: "Dos fundamentos ao primeiro produto com IA, sem pular etapa.",
        minutos: 15,
      },
    ],
  },
  {
    id: "carreira",
    nome: "Carreira e graduação",
    pasta: "carreira/carreira-e-graduacao",
    grupo: "viagem",
    bebida: "Virar chef",
    emoji: "👨‍🍳",
    frase: "Quem só segue receita é mão de obra. Quem entende a receita é engenheiro.",
    sobre:
      "O mercado mudou de verdade nos últimos anos, e quem está começando sente primeiro. Esta trilha conta o que mudou com números, responde de frente se vale fazer graduação, mostra por que entender o problema vale mais do que digitar código, apresenta as profissões que a IA criou e termina com um plano para o primeiro emprego e o processo seletivo de hoje. Sem promessa de seis meses até a vaga dos sonhos, e sem o drama de que acabou.",
    aprender: [
      "O que mudou no mercado de 2022 para cá, com dados",
      "Graduação, tecnólogo, curso livre e autodidata: o que cada um resolve",
      "Por que fundamentos valem mais quando a IA escreve o código",
      "As profissões novas que apareceram com a IA",
      "Um plano de seis meses para o primeiro emprego",
      "Como são as entrevistas hoje, incluindo o uso de IA nelas",
      "O mercado de 2027: o que 2026 ensinou e para onde a régua subiu",
      "O roteiro de entrevista para júnior, pleno e sênior",
    ],
    pratica: {
      titulo: "Monte o seu plano",
      texto:
        "No repositório estudos tem o roteiro do plano de seis meses e o mapa de carreira para preencher e discutir com a galera da comunidade.",
      url: `${ESTUDOS_REPO_URL}/tree/main/carreira/carreira-e-graduacao`,
      rotulo: "Montar o plano",
    },
    documentacao: [
      {
        titulo: "Brasscom: dados do mercado de TIC",
        url: "https://brasscom.org.br/",
        texto: "A associação que publica os números de vagas e formação de tecnologia no Brasil.",
      },
      {
        titulo: "Stack Overflow Developer Survey",
        url: "https://survey.stackoverflow.co/",
        texto: "A pesquisa anual com dezenas de milhares de devs: ferramentas, salários e IA.",
      },
      {
        titulo: "WEF: Future of Jobs Report",
        url: "https://www.weforum.org/publications/the-future-of-jobs-report-2025/",
        texto: "O relatório do Fórum Econômico Mundial sobre quais habilidades somem e aparecem.",
      },
    ],
    aulas: [
      {
        slug: "o-que-mudou-no-mercado",
        arquivo: "01-o-que-mudou-no-mercado",
        titulo: "O que mudou no mercado",
        resumo: "Os números de verdade: menos porta de entrada, mais exigência e mais demanda.",
        minutos: 22,
      },
      {
        slug: "graduacao-vale-a-pena",
        arquivo: "02-graduacao-vale-a-pena",
        titulo: "Graduação vale a pena?",
        resumo: "Bacharelado, tecnólogo, curso livre e autodidata: o que cada caminho resolve.",
        minutos: 25,
      },
      {
        slug: "ser-engenheiro-de-software",
        arquivo: "03-ser-engenheiro-de-software",
        titulo: "Ser engenheiro, não digitador de código",
        resumo: "A IA é a mão de obra. Quem entende o problema continua sendo você.",
        minutos: 25,
      },
      {
        slug: "as-profissoes-que-a-ia-criou",
        arquivo: "04-as-profissoes-que-a-ia-criou",
        titulo: "As profissões que a IA criou",
        resumo: "AI engineer, context engineer, evals, MLOps: o que é real e o que é nome novo.",
        minutos: 22,
      },
      {
        slug: "do-zero-ao-primeiro-emprego",
        arquivo: "05-do-zero-ao-primeiro-emprego",
        titulo: "Do zero ao primeiro emprego",
        resumo: "Um plano de seis meses, as portas de entrada e o que conta como experiência.",
        minutos: 25,
      },
      {
        slug: "o-processo-seletivo-hoje",
        arquivo: "06-o-processo-seletivo-hoje",
        titulo: "O processo seletivo hoje",
        resumo: "Triagem, teste técnico, pareado, comportamental e IA nas entrevistas.",
        minutos: 25,
      },
      {
        slug: "o-mercado-de-2027",
        arquivo: "07-o-mercado-de-2027",
        titulo: "O mercado de 2027",
        resumo: "Os números de 2026, as previsões e as metas de 2027 da Unidunedev.",
        minutos: 20,
      },
      {
        slug: "roteiro-por-senioridade",
        arquivo: "08-roteiro-por-senioridade",
        titulo: "Roteiro de entrevista por senioridade",
        resumo: "O que cai para júnior, pleno e sênior, com a aula do Café de cada tema.",
        minutos: 18,
      },
    ],
  },
  {
    id: "linkedin",
    nome: "LinkedIn e portfólio",
    pasta: "carreira/linkedin-e-portfolio",
    grupo: "viagem",
    bebida: "A vitrine da fachada",
    emoji: "🪟",
    frase: "Ninguém entra no restaurante que não dá para ver da rua.",
    sobre:
      "Você pode ser ótimo e ser invisível. Recrutador não navega: ele busca por palavra-chave e decide em segundos. Esta trilha monta a sua vitrine da fachada: o título que aparece na busca, o Sobre que dá vontade de continuar lendo, as competências que o filtro usa, o GitHub que prova o que você diz, o currículo de uma página e a primeira mensagem que não parece copiada.",
    aprender: [
      "Como a busca do recrutador funciona e quais campos pesam mais",
      "Título, Sobre, experiência e competências, com exemplos de antes e depois",
      "Destaques, recomendações, certificados e URL limpa",
      "O GitHub como portfólio: README, projetos e commits que contam história",
      "Currículo de uma página que passa pela triagem",
      "A mensagem de abordagem e o que nunca enviar",
    ],
    pratica: {
      titulo: "Peça uma revisão da sua vitrine",
      texto:
        "O repositório estudos tem o checklist de 15 itens e o roteiro para pedir review do seu perfil para a galera da comunidade, sem IA e sem vergonha.",
      url: `${ESTUDOS_REPO_URL}/tree/main/carreira/linkedin-e-portfolio`,
      rotulo: "Abrir o checklist",
    },
    documentacao: [
      {
        titulo: "Central de ajuda do LinkedIn",
        url: "https://www.linkedin.com/help/linkedin",
        texto: "A documentação oficial: perfil, Open to Work, competências e privacidade.",
      },
      {
        titulo: "GitHub: perfil e README",
        url: "https://docs.github.com/pt/account-and-profile",
        texto: "Como personalizar o seu perfil do GitHub, incluindo o README que aparece no topo.",
      },
      {
        titulo: "GitHub Pages",
        url: "https://pages.github.com/",
        texto: "Publique o seu portfólio de graça, com o seu endereço no github.io.",
      },
    ],
    aulas: [
      {
        slug: "como-um-recrutador-te-acha",
        arquivo: "01-como-um-recrutador-te-acha",
        titulo: "Como um recrutador te acha",
        resumo:
          "A busca por palavra-chave, os seis segundos e por que perfil completo aparece mais.",
        minutos: 20,
      },
      {
        slug: "o-titulo-da-vitrine",
        arquivo: "02-o-titulo-da-vitrine",
        titulo: "O título da vitrine",
        resumo: "O campo que pesa mais, com a fórmula e exemplos de antes e depois.",
        minutos: 22,
      },
      {
        slug: "o-sobre-e-a-experiencia",
        arquivo: "03-o-sobre-e-a-experiencia",
        titulo: "O Sobre e a experiência",
        resumo: "Primeiras linhas, prova no lugar de adjetivo e o que escrever sem ter emprego.",
        minutos: 25,
      },
      {
        slug: "competencias-destaques-e-prova",
        arquivo: "04-competencias-destaques-e-prova",
        titulo: "Competências, destaques e prova",
        resumo: "As cinco do topo, recomendações, certificados, URL limpa e Open to Work.",
        minutos: 22,
      },
      {
        slug: "o-github-como-portfolio",
        arquivo: "05-o-github-como-portfolio",
        titulo: "O GitHub como portfólio",
        resumo: "README que explica, três projetos que provam e o perfil que recebe a visita.",
        minutos: 25,
      },
      {
        slug: "curriculo-e-a-primeira-mensagem",
        arquivo: "06-curriculo-e-a-primeira-mensagem",
        titulo: "Currículo e a primeira mensagem",
        resumo: "Uma página, verbo e número, e a abordagem que não parece copiada.",
        minutos: 25,
      },
    ],
  },
  {
    id: "ingles",
    nome: "Inglês para devs",
    pasta: "carreira/ingles-para-devs",
    grupo: "viagem",
    bebida: "O cardápio bilíngue",
    emoji: "🇺🇸",
    frase: "Metade do trabalho está em inglês. E dá para começar sabendo pouco.",
    sobre:
      "Esta trilha não é curso de idioma: é inglês de sobrevivência para quem programa. O objetivo é você conseguir ler a documentação oficial, entender a mensagem de erro, escrever um commit e um pull request, participar de uma reunião e não travar numa entrevista. Começa pelo vocabulário que o seu próprio código já te ensinou, e termina com um plano de 15 minutos por dia.",
    aprender: [
      "Por que o inglês é o atalho que destrava o resto da carreira",
      "As palavras que você já sabe sem perceber, porque estão no código",
      "Ler documentação em inglês sem traduzir a página inteira",
      "Entender uma mensagem de erro e procurar a solução em inglês",
      "Escrever commit, pull request, issue e code review",
      "Reunião, daily e entrevista: frases prontas para não travar",
    ],
    pratica: {
      titulo: "Treine com o que já é seu",
      texto:
        "Os desafios de inglês do repositório usam documentação de verdade e o seu próprio código: ler, resumir, escrever o PR em inglês e revisar o de outra pessoa.",
      url: `${ESTUDOS_REPO_URL}/tree/main/carreira/ingles-para-devs`,
      rotulo: "Ver os desafios de inglês",
    },
    documentacao: [
      {
        titulo: "MDN Web Docs (em inglês)",
        url: "https://developer.mozilla.org/en-US/",
        texto: "A documentação da web: a melhor para treinar leitura técnica de verdade.",
      },
      {
        titulo: "Cambridge Dictionary",
        url: "https://dictionary.cambridge.org/",
        texto: "Dicionário com pronúncia e exemplos, melhor do que tradutor para palavra solta.",
      },
      {
        titulo: "BBC Learning English",
        url: "https://www.bbc.co.uk/learningenglish",
        texto: "Material gratuito de escuta e gramática, com episódios curtos.",
      },
    ],
    aulas: [
      {
        slug: "por-que-o-ingles-destrava-tudo",
        arquivo: "01-por-que-o-ingles-destrava-tudo",
        titulo: "Por que o inglês destrava tudo",
        resumo: "O que você deixa de ver sem inglês, e o nível que já resolve a maior parte.",
        minutos: 18,
      },
      {
        slug: "as-palavras-que-o-codigo-ensinou",
        arquivo: "02-as-palavras-que-o-codigo-ensinou",
        titulo: "As palavras que o código te ensinou",
        resumo: "return, length, push, commit: você já tem um vocabulário técnico.",
        minutos: 22,
      },
      {
        slug: "ler-documentacao-sem-traduzir",
        arquivo: "03-ler-documentacao-sem-traduzir",
        titulo: "Ler documentação sem traduzir",
        resumo: "A estrutura de toda doc, leitura por varredura e as 30 palavras-cola.",
        minutos: 25,
      },
      {
        slug: "entender-o-erro-em-ingles",
        arquivo: "04-entender-o-erro-em-ingles",
        titulo: "Entender o erro em inglês",
        resumo: "A anatomia da mensagem de erro e como procurar a solução certa.",
        minutos: 22,
      },
      {
        slug: "escrever-commit-pr-e-issue",
        arquivo: "05-escrever-commit-pr-e-issue",
        titulo: "Escrever commit, PR e issue",
        resumo: "Imperativo, frases prontas de code review e o inglês simples que basta.",
        minutos: 25,
      },
      {
        slug: "reuniao-e-entrevista",
        arquivo: "06-reuniao-e-entrevista",
        titulo: "Reunião e entrevista em inglês",
        resumo: "Daily, pedir para repetir sem vergonha e contar um projeto em dois minutos.",
        minutos: 25,
      },
    ],
  },
];

export function buscarTrilha(id: string): Trilha | undefined {
  return TRILHAS.find((t) => t.id === id);
}

export function buscarAula(trilha: Trilha, slug: string) {
  const indice = trilha.aulas.findIndex((a) => a.slug === slug);
  if (indice < 0) return undefined;
  return {
    aula: trilha.aulas[indice]!,
    indice,
    anterior: trilha.aulas[indice - 1],
    proxima: trilha.aulas[indice + 1],
  };
}

export function minutosDaTrilha(trilha: Trilha) {
  return trilha.aulas.reduce((total, a) => total + a.minutos, 0);
}

export function duracao(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h}h${m ? String(m).padStart(2, "0") : ""}` : `${m} min`;
}

export function desafiosUrl(trilha: Trilha) {
  return `${ESTUDOS_REPO_URL}/tree/main/${trilha.pasta}/desafios`;
}

/** Os arquivos .mdx são carregados só quando a aula é aberta (cada um vira um pedacinho do build). */
const ARQUIVOS = import.meta.glob<{ default: ComponentType<{ components?: object }> }>(
  "../conteudo/**/*.mdx",
);

export function carregarAula(trilha: Trilha, aula: Aula) {
  const caminho = `../conteudo/${trilha.pasta}/${aula.arquivo}.mdx`;
  return ARQUIVOS[caminho];
}

export const CAMINHOS_DOS_ARQUIVOS = Object.keys(ARQUIVOS);
