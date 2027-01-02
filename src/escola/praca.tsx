import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { Link } from "@tanstack/react-router";
import { ClipboardList, Hand, X } from "lucide-react";

import patio from "@/assets/escola/patio-ortografico.jpg";
import { ESTUDOS_URL } from "@/config";
import { cliente } from "@/lib/conta/conta";
import type { EscolaCasa, EscolaFicha } from "@/lib/database.types";
import { useConversa, usePlacar, useTurma, type Turma } from "./api";
import { Avatarzinho } from "./avatarzinhos";
import { Brasao, MedalhaoDaCasa } from "./brasao";
import { CASAS, ORDEM_DAS_CASAS, ehCasa } from "./casas";
import { PassaroDePapel } from "./cenario";
import { nomeDe, rostoDe } from "./comum";
import { Conversa } from "./conversa";
import { useEstudoEmDupla } from "./estudo-em-dupla";
import { Fala, useBaloesSemSobrepor, useFalas } from "./falas";
import { GrupoDaCasa } from "./grupo-da-casa";
import { useEhCelular, usePassos, type Piso } from "./movimento";
import { metaDe } from "./metas";
import { MuralDaPraca } from "./mural-da-praca";
import {
  CENA,
  LADO,
  centroDoPiso,
  elipseNoChao,
  noPatio,
  pisoNaTela,
  retanguloNoChao,
} from "./patio";
import { DURACAO_DO_RECADO, useRecadosDaPraca, type RecadoDaPraca } from "./recados-da-praca";
import { ConviteDeEstudo, SalaDeEstudo } from "./sala-de-estudo";
import { aparenciaDe, type Aparencia } from "./vestuario";

/** O que cada aluno conta para a Praça enquanto está nela (Supabase Realtime Presence). */
type Presente = {
  github: string;
  aparencia: Aparencia | null;
  casa: EscolaCasa;
  c: number;
  r: number;
  discreto: boolean;
};

/** Um aluno desenhado no pátio: quem está aqui agora ou quem é da turma e saiu. */
type NoPatio = Presente & { online: boolean; noTapete?: boolean };

const ALTURA_DO_AVATAR = 124; // em px da arte, igual para todas as fileiras

type Tapete = { c0: number; r0: number; c1: number; r1: number };

/** As cores do tapete de cada casa. */
const CORES_DO_TAPETE: Record<EscolaCasa, { cor: string; borda: string }> = {
  deploy: { cor: "#673b49", borda: "#d99a77" },
  pair: { cor: "#5b4d2f", borda: "#d8b872" },
  recursao: { cor: "#304b6a", borda: "#9ab6dc" },
  forca: { cor: "#3e553c", borda: "#b6cb81" },
};

/**
 * Os tamanhos do tapete de cada casa no chão (de c0, r0 até c1, r1, em pisos), do menor
 * para o maior. Ele cresce conforme a turma da casa cresce, sempre para o lado da parede
 * e para longe da xícara, sem encostar no tapete das outras casas.
 */
const TAMANHOS_DO_TAPETE: Record<EscolaCasa, [Tapete, ...Tapete[]]> = {
  deploy: [
    { c0: 1, r0: 1, c1: 4, r1: 3 },
    { c0: 0, r0: 1, c1: 4, r1: 3 },
    { c0: 0, r0: 1, c1: 4, r1: 4 },
    { c0: 0, r0: 1, c1: 5, r1: 4 },
    { c0: 0, r0: 1, c1: 5, r1: 5 },
  ],
  pair: [
    { c0: 8, r0: 1, c1: 11, r1: 3 },
    { c0: 8, r0: 1, c1: 12, r1: 3 },
    { c0: 8, r0: 1, c1: 12, r1: 4 },
    { c0: 7, r0: 1, c1: 12, r1: 4 },
    { c0: 7, r0: 1, c1: 12, r1: 5 },
  ],
  recursao: [
    { c0: 2, r0: 7, c1: 5, r1: 9 },
    { c0: 1, r0: 7, c1: 5, r1: 9 },
    { c0: 1, r0: 7, c1: 5, r1: 10 },
    { c0: 0, r0: 7, c1: 5, r1: 10 },
    { c0: 0, r0: 7, c1: 5, r1: 11 },
  ],
  forca: [
    { c0: 7, r0: 7, c1: 10, r1: 9 },
    { c0: 7, r0: 7, c1: 11, r1: 9 },
    { c0: 7, r0: 7, c1: 11, r1: 10 },
    { c0: 7, r0: 7, c1: 12, r1: 10 },
    { c0: 7, r0: 7, c1: 12, r1: 11 },
  ],
};
/** Os estandartes nos pilares da arcada, acima de cada lado do pátio. */
const ESTANDARTES: [EscolaCasa, number][] = [
  ["recursao", 212],
  ["deploy", 401],
  ["pair", 1011],
  ["forca", 1222],
];
const XICARA = (c: number, r: number) => c >= 5 && c <= 6 && r >= 5 && r <= 6;
// No fundo, junto da parede: o placar e o mural.
const ENCOSTADO = (c: number, r: number) => r === 0 && (c <= 1 || c >= 10);
const OCUPADO = (c: number, r: number) => !pisoNaTela(c, r) || XICARA(c, r) || ENCOSTADO(c, r);

/** Onde cada um chega: o meio do tapete da própria casa (no tamanho menor, que não muda). */
function chegada(casa: EscolaCasa): Piso {
  const t = TAMANHOS_DO_TAPETE[casa][0];
  return [Math.floor((t.c0 + t.c1) / 2), Math.floor((t.r0 + t.r1) / 2)];
}

/**
 * Os lugares de quem é da turma e não está na Praça agora, em cima do tapete da casa:
 * fileiras mais juntas que os pisos (a turma em pé, lado a lado), deixando livre o piso
 * onde chega quem entra. Todo mundo tem o mesmo tamanho; quem precisa de espaço é o tapete.
 */
function lugaresNoTapete(t: Tapete, [mc, mr]: Piso): [number, number][] {
  const largura = t.c1 - t.c0;
  const colunas = Math.floor(largura / 0.75 + 0.01);
  const fileiras = Math.floor((t.r1 - t.r0) * 1.5 + 0.01);
  const lugares: [number, number][] = [];
  for (let i = 0; i < fileiras; i++) {
    // As fileiras de trás primeiro: quem está na frente fica por cima. Uma sim, outra não
    // fica desencontrada, para cada rosto aparecer entre os dois da frente.
    const r = t.r0 + ((i + 0.5) * (t.r1 - t.r0)) / fileiras - 0.5;
    const desencontrada = i % 2 === 1;
    const nessa = desencontrada ? colunas - 1 : colunas;
    for (let j = 0; j < nessa; j++) {
      const c = t.c0 + ((j + (desencontrada ? 1 : 0.5)) * largura) / colunas - 0.5;
      const pertoDaChegada = Math.abs(c - mc) < 0.6 && Math.abs(r - mr) < 0.45;
      if (!pertoDaChegada) lugares.push([c, r]);
    }
  }
  // Quem chega primeiro fica no meio do tapete; a turma vai crescendo para as bordas.
  const meioC = (t.c0 + t.c1) / 2 - 0.5;
  const meioR = (t.r0 + t.r1) / 2 - 0.5;
  const distancia = ([c, r]: [number, number]) => Math.hypot(c - meioC, (r - meioR) * 1.6);
  return lugares.sort((a, b) => distancia(a) - distancia(b));
}

/** Para cada casa e cada tamanho do tapete, os lugares que ele tem (contados uma vez só). */
const LUGARES: Record<EscolaCasa, [number, number][][]> = Object.fromEntries(
  ORDEM_DAS_CASAS.map((casa) => [
    casa,
    TAMANHOS_DO_TAPETE[casa].map((t) => lugaresNoTapete(t, chegada(casa))),
  ]),
) as Record<EscolaCasa, [number, number][][]>;

/** O menor tapete em que cabe a turma da casa (ou o maior, se nem nele couber). */
function tamanhoPara(casa: EscolaCasa, quantos: number): number {
  const i = LUGARES[casa].findIndex((l) => l.length >= quantos);
  return i === -1 ? LUGARES[casa].length - 1 : i;
}

/** A largura da cena na tela, para o tamanho dos alunos acompanhar. */
function useLargura() {
  const ref = useRef<HTMLElement>(null);
  const [largura, setLargura] = useState(900);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const medir = () => setLargura(el.clientWidth || 900);
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return [ref, largura] as const;
}

const TECLAS: Record<string, Piso> = {
  ArrowUp: [0, -1],
  w: [0, -1],
  ArrowDown: [0, 1],
  s: [0, 1],
  ArrowLeft: [-1, 0],
  a: [-1, 0],
  ArrowRight: [1, 0],
  d: [1, 0],
};

/** A Praça do Castelo: o pátio, quem está aqui, a turma e a conversa. */
export function PracaDaEscola({ ficha }: { ficha: EscolaFicha & { casa: EscolaCasa } }) {
  const turma = useTurma();
  const placar = usePlacar();
  const [eu, setEu] = useState<Piso>(() => chegada(ficha.casa));
  const [discreto, setDiscreto] = useState(false);
  const [presentes, setPresentes] = useState<Presente[]>([]);
  const [selecionado, setSelecionado] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<EscolaCasa | null>(null);
  const [mural, setMural] = useState(false);
  const [aviso, setAviso] = useState("");
  const { recados, ativos, registrar, encerrarResposta } = useRecadosDaPraca(ficha.github);
  const estudo = useEstudoEmDupla(ficha.usuario);
  const dupla = estudo.dupla;
  const naSala = !!dupla?.iniciada_em;
  const [aba, setAba] = useState<"gente" | "conversa">("gente");
  const canal = useRef<RealtimeChannel | null>(null);
  const celular = useEhCelular();
  const mostrarAlunos = celular || aba === "gente";
  const rolagem = useRef<HTMLDivElement>(null);
  const [cena, largura] = useLargura();
  const esteveNaSala = useRef(false);
  useEffect(() => {
    if (esteveNaSala.current && !naSala) cena.current?.focus();
    esteveNaSala.current = naSala;
  }, [naSala, cena]);
  // A conversa da Praça fica aberta aqui: cada mensagem nova vira um balão em cima da cabeça.
  const conversa = useConversa("praca", true);
  const falas = useFalas(conversa.mensagens, conversa.carregou);
  useBaloesSemSobrepor(cena, Object.keys(falas).length > 0);
  const alturaDoAvatar = Math.max(40, Math.round((ALTURA_DO_AVATAR * largura) / CENA.largura));

  // No celular a cena é maior que a tela: ela rola de lado e acompanha você.
  const jaCentralizou = useRef(false);
  const centralizar = useCallback((xPorcento: number) => {
    window.requestAnimationFrame(() => {
      const el = rolagem.current;
      if (!el || el.scrollWidth <= el.clientWidth) return;
      el.scrollTo({
        left: xPorcento * el.scrollWidth - el.clientWidth / 2,
        behavior: jaCentralizou.current ? "smooth" : "auto",
      });
      jaCentralizou.current = true;
    });
  }, []);

  // As setas (ou WASD) andam um piso de cada vez, com o pátio em foco.
  const andarComTeclas = (e: KeyboardEvent<HTMLElement>) => {
    const passo = TECLAS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (!passo) return;
    e.preventDefault();
    setEu(([c, r]) => {
      const nc = c + passo[0];
      const nr = r + passo[1];
      return OCUPADO(nc, nr) ? [c, r] : [nc, nr];
    });
  };

  const meuEstado = useRef<Presente>({
    github: ficha.github,
    aparencia: aparenciaDe(ficha),
    casa: ficha.casa,
    c: eu[0],
    r: eu[1],
    discreto,
  });

  // Entra no canal da Praça: presença (quem está aqui) + recados (acenos e convites).
  useEffect(() => {
    if (naSala) return;
    let vivo = true;
    void cliente().then((c) => {
      if (!vivo) return;
      const ch = c.channel("escola:praca", {
        config: { presence: { key: ficha.github }, broadcast: { ack: true } },
      });
      ch.on("presence", { event: "sync" }, () => {
        const estado = ch.presenceState<Presente>();
        setPresentes(
          Object.values(estado)
            .map((lista) => lista[0])
            .filter((p): p is Presente & { presence_ref: string } => !!p && ehCasa(p.casa)),
        );
      });
      ch.on("broadcast", { event: "recado" }, ({ payload }) => {
        const { de, para, tipo, resposta } = (payload ?? {}) as Partial<RecadoDaPraca>;
        if (typeof de !== "string" || !de || de === ficha.github) return;
        if (para !== ficha.github && para !== "*") return;
        if (tipo !== "aceno" && tipo !== "bora") return;
        registrar({ de, para, tipo, resposta: resposta === true });
      });
      ch.subscribe((status) => {
        if (status === "SUBSCRIBED") void ch.track(meuEstado.current);
      });
      canal.current = ch;
    });
    return () => {
      vivo = false;
      const ch = canal.current;
      canal.current = null;
      if (ch) void cliente().then((c) => c.removeChannel(ch));
    };
  }, [ficha.github, naSala, registrar]);

  // Cada passo ou mudança do modo discreto vai para a presença.
  useEffect(() => {
    meuEstado.current = { ...meuEstado.current, c: eu[0], r: eu[1], discreto };
    void canal.current?.track(meuEstado.current);
  }, [eu, discreto]);

  useEffect(() => {
    if (!aviso) return;
    const t = window.setTimeout(() => setAviso(""), 4200);
    return () => window.clearTimeout(t);
  }, [aviso]);

  const mandar = async (para: string, tipo: RecadoDaPraca["tipo"], resposta = false) => {
    const conexao = canal.current;
    const recado = { de: ficha.github, para, tipo, resposta };
    const resultado = await conexao?.send({ type: "broadcast", event: "recado", payload: recado });
    if (canal.current !== conexao) return;
    if (resultado !== "ok") {
      setAviso("O recado não saiu. Tente de novo.");
      return;
    }
    setAviso(registrar(recado).texto);
  };

  const online = useMemo<NoPatio[]>(() => {
    const outros = presentes.filter((p) => p.github !== ficha.github && !p.discreto);
    return [
      { ...meuEstado.current, c: eu[0], r: eu[1], discreto, online: true },
      ...outros.map((p) => ({ ...p, online: true })),
    ];
  }, [presentes, ficha.github, eu, discreto]);

  // Quem já entrou no castelo e não está aqui agora fica no tapete da própria casa.
  // Cada tapete tem lugares contados; quem não cabe entra no "+N" (e continua na lista).
  // O tapete cresce até caber todo mundo; quem nem no maior couber entra no "+N".
  const { foraDoAr, naoCouberam, tapetes } = useMemo(() => {
    const aqui = new Set(presentes.map((p) => p.github).concat(ficha.github));
    const fora = (turma ?? []).filter(
      (a): a is Turma[number] & { casa: EscolaCasa } => !!a.casa && !aqui.has(a.github),
    );
    const quantos: Record<string, number> = {};
    for (const a of fora) quantos[a.casa] = (quantos[a.casa] ?? 0) + 1;
    const tamanho = Object.fromEntries(
      ORDEM_DAS_CASAS.map((casa) => [casa, tamanhoPara(casa, quantos[casa] ?? 0)]),
    ) as Record<EscolaCasa, number>;

    const porCasa: Record<string, number> = {};
    const sobra: Partial<Record<EscolaCasa, number>> = {};
    const lista: NoPatio[] = [];
    for (const a of fora) {
      const ordem = (porCasa[a.casa] = (porCasa[a.casa] ?? -1) + 1);
      const lugar = LUGARES[a.casa][tamanho[a.casa]]?.[ordem];
      const base = {
        github: a.github,
        aparencia: aparenciaDe(a),
        casa: a.casa,
        discreto: false,
        online: false,
      };
      if (lugar) lista.push({ ...base, c: lugar[0], r: lugar[1], noTapete: true });
      else {
        sobra[a.casa] = (sobra[a.casa] ?? 0) + 1;
        lista.push({ ...base, c: -1, r: -1, noTapete: false });
      }
    }
    const tapetes = Object.fromEntries(
      ORDEM_DAS_CASAS.map((casa) => [
        casa,
        {
          ...(TAMANHOS_DO_TAPETE[casa][tamanho[casa]] ?? TAMANHOS_DO_TAPETE[casa][0]),
          ...CORES_DO_TAPETE[casa],
        },
      ]),
    ) as Record<EscolaCasa, Tapete & { cor: string; borda: string }>;
    return { foraDoAr: lista, naoCouberam: sobra, tapetes };
  }, [turma, presentes, ficha.github]);

  const todos = [...foraDoAr, ...online];
  const dados = (github: string) => turma?.find((a) => a.github === github);
  const sel = selecionado ? todos.find((p) => p.github === selecionado) : null;
  const selTurma = selecionado ? dados(selecionado) : null;
  const maxMembros = Math.max(1, ...ORDEM_DAS_CASAS.map((id) => placar?.casas[id] ?? 0));
  const laFora = turma ? turma.filter((a) => !a.casa).length : null;
  const base = elipseNoChao(0.5, 0.5, 0.11, 0.1);
  const voltarDaSala = async (sala: number) => {
    setSelecionado(null);
    await estudo.responder(sala, "sair");
  };

  return (
    <div className={`praca${naSala ? " praca--em-dupla" : ""}`}>
      {naSala && dupla && (
        <SalaDeEstudo
          key={dupla.id}
          dupla={dupla}
          ficha={ficha}
          turma={turma}
          estudo={estudo}
          onVoltar={() => void voltarDaSala(dupla.id)}
        />
      )}
      <div className="praca-rolagem" ref={rolagem}>
        <section
          ref={cena}
          className="praca-cena"
          aria-label="A Praça do Castelo. Use as setas para andar."
          tabIndex={0}
          onKeyDown={andarComTeclas}
        >
          <img className="praca-patio" src={patio} alt="" draggable={false} />
          <svg
            className="praca-chao"
            viewBox={`0 0 ${CENA.largura} ${CENA.altura}`}
            role="group"
            aria-label="Chão da Praça: toque num piso para andar"
          >
            <g pointerEvents="none" aria-hidden="true">
              {ORDEM_DAS_CASAS.map((casa) => {
                const t = tapetes[casa];
                return (
                  <g key={casa}>
                    <polygon
                      points={retanguloNoChao(t.c0, t.r0, t.c1, t.r1)}
                      fill={t.cor}
                      fillOpacity=".84"
                      stroke="#111822"
                      strokeOpacity=".7"
                      strokeWidth="3"
                    />
                    <polygon
                      points={retanguloNoChao(t.c0 + 0.18, t.r0 + 0.18, t.c1 - 0.18, t.r1 - 0.18)}
                      fill="none"
                      stroke={t.borda}
                      strokeOpacity=".7"
                      strokeWidth="2"
                    />
                  </g>
                );
              })}
              <ellipse
                {...base}
                fill="#1d2633"
                fillOpacity=".55"
                stroke="#c1ab82"
                strokeOpacity=".7"
                strokeWidth="2.5"
              />
              <ellipse
                cx={base.cx}
                cy={base.cy}
                rx={base.rx * 0.9}
                ry={base.ry * 0.86}
                fill="none"
                stroke="#d6bd90"
                strokeOpacity=".45"
                strokeDasharray="7 6"
              />
            </g>
            {Array.from({ length: LADO * LADO }, (_, i) => {
              const c = i % LADO;
              const r = Math.floor(i / LADO);
              if (!pisoNaTela(c, r)) return null;
              return (
                <polygon
                  key={i}
                  className="praca-piso"
                  points={retanguloNoChao(c, r, c + 1, r + 1)}
                  fill="transparent"
                  onClick={() => {
                    cena.current?.focus({ preventScroll: true });
                    if (XICARA(c, r)) setAviso("Ali é a Xícara Seletora. Dá a volta nela.");
                    else if (!OCUPADO(c, r)) setEu([c, r]);
                  }}
                />
              );
            })}
            <a
              className="praca-cafe"
              href={ESTUDOS_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="Entrar no Café de Estudos"
            >
              <path
                className="praca-cafe-entrada"
                d="M620 261 V200 Q631 162 700 151 Q769 162 780 200 V261 Z"
                fill="transparent"
              />
              <rect x={620} y={135} width={160} height={28} rx={7} fill="#78302a" />
              <text
                x={700}
                y={154}
                textAnchor="middle"
                fontSize={15}
                fontWeight={700}
                fill="#f3e6c8"
              >
                CAFÉ DE ESTUDOS
              </text>
            </a>
          </svg>

          <span className="praca-passaro praca-passaro--1" aria-hidden="true">
            <PassaroDePapel comLanterna largura={46} />
          </span>
          <span className="praca-passaro praca-passaro--2" aria-hidden="true">
            <PassaroDePapel comLanterna largura={40} />
          </span>
          <span className="praca-passaro praca-passaro--3" aria-hidden="true">
            <PassaroDePapel comLanterna largura={44} />
          </span>

          <button
            type="button"
            className="praca-objeto praca-mural"
            style={{ ...pos(1100, 320, 132), zIndex: 320 }}
            onClick={() => setMural(true)}
            aria-label="Abrir o mural de missões e avisos"
            aria-haspopup="dialog"
          >
            <svg viewBox="0 0 112 112" aria-hidden="true">
              <rect x={14} y={70} width={6} height={42} fill="#5a4630" />
              <rect x={92} y={70} width={6} height={42} fill="#5a4630" />
              <rect x={4} y={4} width={104} height={74} rx={6} fill="#6b4f33" />
              <rect x={10} y={10} width={92} height={62} rx={3} fill="#8a6a45" />
              <rect
                x={18}
                y={16}
                width={46}
                height={50}
                fill="#f3e6c8"
                transform="rotate(-4 41 41)"
              />
              <circle cx={41} cy={50} r={7} fill="#9b2d2a" />
              <rect
                x={68}
                y={18}
                width={28}
                height={22}
                fill="#e8c26a"
                transform="rotate(5 82 29)"
              />
              <rect
                x={68}
                y={44}
                width={28}
                height={20}
                fill="#c8d3f5"
                transform="rotate(-3 82 54)"
              />
            </svg>
            <span>MURAL</span>
          </button>

          {ESTANDARTES.map(([id, x]) => (
            <div
              key={id}
              className="praca-objeto praca-estandarte"
              style={pos(x, 222, 80)}
              aria-hidden="true"
            >
              <MedalhaoDaCasa casa={id} largura={60} />
              <span className="praca-bandeira-nome" style={{ color: CASAS[id].texto }}>
                {CASAS[id].curto}
              </span>
            </div>
          ))}

          <div
            className="praca-objeto praca-xicara"
            style={{
              ...pos(base.cx, base.cy + base.ry * 0.25, 160),
              zIndex: Math.round(base.cy),
            }}
            aria-hidden="true"
          >
            <svg viewBox="0 0 140 136">
              <g fill="none" stroke="#f3e6c8" strokeWidth={3} strokeLinecap="round" opacity={0.7}>
                <path className="escola-vapor" d="M52 40 C44 28 60 22 52 8" />
                <path
                  className="escola-vapor"
                  d="M72 36 C64 24 80 18 72 4"
                  style={{ animationDelay: "1s" }}
                />
                <path
                  className="escola-vapor"
                  d="M92 40 C84 28 100 22 92 8"
                  style={{ animationDelay: "2s" }}
                />
              </g>
              <ellipse cx={70} cy={114} rx={66} ry={20} fill="#d9c8a3" />
              <path
                d="M114 66 C138 64 138 96 108 96"
                fill="none"
                stroke="#e6d5b0"
                strokeWidth={9}
              />
              <path d="M22 60 C24 92 42 112 70 112 C98 112 116 92 118 60 Z" fill="#f3e6c8" />
              <ellipse cx={70} cy={60} rx={48} ry={17} fill="#fbf3e2" />
              <ellipse cx={70} cy={61} rx={42} ry={13} fill="#3a2416" />
            </svg>
          </div>

          {ORDEM_DAS_CASAS.map((id) => {
            const quantos = naoCouberam[id];
            if (!quantos) return null;
            const t = tapetes[id];
            const { x, y } = noPatio((t.c0 + t.c1) / 2 / LADO, t.r1 / LADO);
            return (
              <button
                key={`mais-${id}`}
                type="button"
                className="praca-mais"
                style={{
                  left: `${(x / CENA.largura) * 100}%`,
                  top: `${(y / CENA.altura) * 100}%`,
                  borderColor: CASAS[id].cor,
                  zIndex: Math.round(y) + 2,
                }}
                onClick={() => {
                  setFiltro(id);
                  setAba("gente");
                }}
                aria-label={`Mais ${quantos} da ${CASAS[id].nome} no castelo. Ver na lista de alunos.`}
              >
                +{quantos} da {CASAS[id].curto}
              </button>
            );
          })}

          {todos
            .filter((p) => p.online || p.noTapete)
            .map((p) => (
              <AlunoNaPraca
                key={p.github}
                presente={p}
                altura={alturaDoAvatar}
                souEu={p.github === ficha.github}
                apagado={!!filtro && filtro !== p.casa}
                discreto={p.github === ficha.github && discreto}
                recado={ativos.get(p.github)?.bolha}
                fala={falas[p.github]}
                onAbrir={() => setSelecionado(p.github)}
                onPosicao={p.github === ficha.github ? centralizar : undefined}
              />
            ))}

          {sel && (
            <article
              className="praca-perfil escola-surge"
              aria-label={`Perfil de ${nomeDe(sel.github)}`}
              style={{ borderColor: CASAS[sel.casa].cor }}
            >
              <Brasao casa={sel.casa} largura={58} />
              <div className="praca-perfil-texto">
                <div className="praca-perfil-topo">
                  <h2>{nomeDe(sel.github)}</h2>
                  <button
                    type="button"
                    className="praca-fechar"
                    onClick={() => setSelecionado(null)}
                    aria-label="Fechar perfil"
                  >
                    <X size={16} />
                  </button>
                </div>
                <p className="praca-perfil-linha">
                  <b style={{ color: CASAS[sel.casa].texto }}>{CASAS[sel.casa].nome}</b>
                  {metaDe(selTurma?.trilha) ? ` · ${metaDe(selTurma?.trilha)!.nome}` : ""} ·{" "}
                  <span className="praca-turma">
                    {sel.online ? "Turma de 2027" : "Fora da Praça agora"}
                  </span>
                </p>
                <p
                  className={`praca-juramento ${selTurma?.juramento ? "" : "praca-juramento--guardado"}`}
                >
                  {sel.github === ficha.github
                    ? `“${ficha.juramento}”`
                    : selTurma?.juramento
                      ? `“${selTurma.juramento}”`
                      : "Guardou o juramento só para si."}
                </p>
                {sel.github !== ficha.github && (
                  <div className="praca-perfil-acoes">
                    {sel.online && (
                      <>
                        <button type="button" onClick={() => void mandar(sel.github, "aceno")}>
                          Acenar
                        </button>
                        <button
                          type="button"
                          disabled={estudo.enviando || !!dupla}
                          onClick={() => void estudo.convidar(sel.github)}
                        >
                          Bora junto
                        </button>
                      </>
                    )}
                    <a
                      href={`https://github.com/${encodeURIComponent(sel.github)}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Ver GitHub
                    </a>
                  </div>
                )}
                {!dupla && estudo.erro && (
                  <p className="portao-erro" role="alert">
                    {estudo.erro}
                  </p>
                )}
              </div>
            </article>
          )}

          {!sel && (
            <p className="praca-dica">
              Toque no chão para andar · toque num aluno para ver o perfil · o mural reúne missões e
              avisos
            </p>
          )}
          {aviso && (
            <p className="praca-aviso escola-surge" role="status">
              {aviso}
            </p>
          )}
        </section>
      </div>

      <div className="praca-recados" aria-live="polite">
        {dupla && !naSala && (
          <ConviteDeEstudo dupla={dupla} usuario={ficha.usuario} estudo={estudo} />
        )}
        {[...ativos.values()].slice(-2).map((recado) => (
          <div className="praca-recado" key={recado.id}>
            <span>{recado.texto}</span>
            {recado.podeRetribuir && (
              <button
                type="button"
                onClick={() => {
                  if (Date.now() >= recado.instante + DURACAO_DO_RECADO) return;
                  encerrarResposta(recado.id);
                  void mandar(recado.colega, "aceno", true);
                }}
              >
                <Hand size={15} aria-hidden="true" />
                Acenar de volta
              </button>
            )}
          </div>
        ))}
      </div>

      <aside className="praca-lado">
        <p className="escola-kicker">A PRAÇA DO CASTELO</p>
        <div className="praca-lado-cabecalho">
          <h2 className="escola-titulo">Quem está por aqui</h2>
          <button
            type="button"
            className="praca-abrir-quadro"
            aria-haspopup="dialog"
            onClick={() => setMural(true)}
          >
            <ClipboardList size={17} aria-hidden="true" />
            Quadro das Casas
          </button>
        </div>
        <div
          className="praca-placar-lado"
          role="img"
          aria-label={`Placar das casas: ${ORDEM_DAS_CASAS.map((id) => `${CASAS[id].curto} ${placar?.casas[id] ?? 0} alunos`).join(", ")}`}
        >
          {ORDEM_DAS_CASAS.map((id) => (
            <span key={id}>
              <Brasao casa={id} largura={20} />
              <b>{CASAS[id].curto}</b>
              {placar?.casas[id] ?? 0}
              <i>
                <i
                  style={{
                    width: `${((placar?.casas[id] ?? 0) / maxMembros) * 100}%`,
                    background: CASAS[id].cor,
                  }}
                />
              </i>
            </span>
          ))}
        </div>
        <p className="praca-contagem">
          <b>{online.length} na Praça agora</b>
          {foraDoAr.length > 0 && ` · ${foraDoAr.length} da turma no castelo`}
          {laFora !== null && ` · ${laFora} ainda lá fora`}
        </p>
        {!celular && (
          <div className="praca-abas" role="tablist" aria-label="Lado da Praça">
            <button
              type="button"
              role="tab"
              aria-selected={aba === "gente"}
              onClick={() => setAba("gente")}
            >
              Alunos
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={aba === "conversa"}
              onClick={() => setAba("conversa")}
            >
              Conversa
            </button>
          </div>
        )}
        <div className="praca-filtros">
          {mostrarAlunos && (
            <>
              <button type="button" aria-pressed={filtro === null} onClick={() => setFiltro(null)}>
                Todas
              </button>
              {ORDEM_DAS_CASAS.map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={filtro === id}
                  onClick={() => setFiltro(id)}
                >
                  <span style={{ background: CASAS[id].cor }} aria-hidden="true" />{" "}
                  {CASAS[id].curto}
                </button>
              ))}
            </>
          )}
          <GrupoDaCasa casa={ficha.casa} />
        </div>
        {mostrarAlunos ? (
          <>
            <ul className="praca-lista">
              {todos
                .filter((p) => !filtro || p.casa === filtro)
                .sort((a, b) => Number(b.online) - Number(a.online))
                .map((p) => (
                  <li key={p.github}>
                    <button
                      type="button"
                      aria-pressed={selecionado === p.github}
                      onClick={() => setSelecionado(p.github)}
                    >
                      <span
                        className={`praca-online ${p.online ? "" : "praca-online--fora"}`}
                        aria-label={p.online ? "na Praça agora" : "fora da Praça agora"}
                      />
                      <b>
                        {p.github === ficha.github
                          ? `${nomeDe(p.github)} (você)`
                          : nomeDe(p.github)}
                      </b>
                      <span
                        className="praca-lista-casa"
                        style={{ background: CASAS[p.casa].cor }}
                        aria-label={CASAS[p.casa].nome}
                      />
                      <span className="praca-lista-github">@{p.github}</span>
                    </button>
                  </li>
                ))}
            </ul>
            {online.length === 1 && (
              <p className="praca-sozinho">
                {foraDoAr.length
                  ? "Ninguém mais na Praça agora, mas a turma deixou o lugar marcado. Chame no grupo!"
                  : "Só você por aqui agora. Chame a turma no grupo!"}
              </p>
            )}
            <button
              type="button"
              className="juramento-chave"
              aria-pressed={discreto}
              onClick={() => setDiscreto((d) => !d)}
            >
              <span
                className={`juramento-chave-trilho ${discreto ? "juramento-chave-trilho--on" : ""}`}
                aria-hidden="true"
              >
                <span />
              </span>
              <span>
                Modo discreto
                <br />
                <small>
                  {discreto
                    ? "Você está na Praça, mas os outros não te veem."
                    : "Os outros veem você na Praça."}
                </small>
              </span>
            </button>
            <Link to="/avatarzinho" className="praca-trocar-avatar">
              Trocar o meu avatarzinho
            </Link>
          </>
        ) : (
          <Conversa
            sala="praca"
            titulo="Conversa da Praça"
            subtitulo="Só quem já está no castelo."
            meuGithub={ficha.github}
            conversa={conversa}
            recados={recados}
          />
        )}
      </aside>
      {mural && !naSala && (
        <MuralDaPraca minhaCasa={ficha.casa} placar={placar} onFechar={() => setMural(false)} />
      )}
      {celular && !naSala && (
        <Conversa
          sala="praca"
          titulo="Conversa da Praça"
          subtitulo="Só quem já está no castelo."
          meuGithub={ficha.github}
          conversa={conversa}
          recados={recados}
          minimizavel
        />
      )}
    </div>
  );
}

/** Um aluno no pátio que anda piso por piso. */
function AlunoNaPraca({
  presente: p,
  altura,
  souEu,
  apagado,
  discreto,
  recado,
  fala,
  onAbrir,
  onPosicao,
}: {
  presente: NoPatio;
  altura: number;
  souEu: boolean;
  apagado: boolean;
  discreto: boolean;
  recado: string | undefined;
  fala: string | undefined;
  onAbrir: () => void;
  onPosicao: ((xPorcento: number) => void) | undefined;
}) {
  // Quem está fora da Praça fica parado no lugar do tapete (que pode ser entre dois pisos).
  const parado = !p.online;
  const { agora, lado, andando } = usePassos(
    parado ? [Math.round(p.c), Math.round(p.r)] : [p.c, p.r],
    OCUPADO,
  );
  const { x, y } = parado ? centroDoPiso(p.c, p.r) : centroDoPiso(agora[0], agora[1]);
  const casa = CASAS[p.casa];
  useEffect(() => {
    onPosicao?.(x / CENA.largura);
  }, [x, onPosicao]);
  return (
    <button
      type="button"
      className={`praca-aluno ${souEu ? "praca-aluno--eu" : ""} ${p.online ? "" : "praca-aluno--fora"}`}
      style={{
        left: `${(x / CENA.largura) * 100}%`,
        top: `${(y / CENA.altura) * 100}%`,
        // quem está falando fica por cima, para o balão não ficar atrás de ninguém
        zIndex: Math.round(y) + (souEu ? 1 : 0) + (fala ? 1000 : 0),
        opacity: apagado ? 0.22 : discreto ? 0.45 : undefined,
      }}
      onClick={onAbrir}
      aria-label={`${nomeDe(p.github)}, ${casa.nome}${p.online ? "" : ", fora da Praça agora"}`}
    >
      {fala ? (
        <Fala texto={fala} github={p.github} />
      ) : (
        recado && <span className="praca-bolha">{recado}</span>
      )}
      <span
        className={`praca-nome ${p.online ? "" : "praca-nome--oculto"}`}
        style={{ borderColor: casa.cor }}
      >
        <span className={`praca-online ${p.online ? "" : "praca-online--fora"}`} />
        {souEu ? `${nomeDe(p.github)} (você)` : nomeDe(p.github)}
      </span>
      <Avatarzinho
        aparencia={p.aparencia}
        rosto={rostoDe(p.github)}
        altura={altura}
        casa={p.casa}
        {...(p.online ? { movimento: { lado, andando } } : {})}
      />
    </button>
  );
}

/** Posição de um objeto da cena: centro-base em px da arte. */
function pos(x: number, yBase: number, largura: number) {
  return {
    left: `${((x - largura / 2) / CENA.largura) * 100}%`,
    bottom: `${(1 - yBase / CENA.altura) * 100}%`,
    width: `${(largura / CENA.largura) * 100}%`,
  };
}
