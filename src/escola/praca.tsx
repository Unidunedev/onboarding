import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";

import patio from "@/assets/escola/patio-da-praca.jpg";
import { ESTUDOS_URL } from "@/config";
import { cliente } from "@/lib/conta/conta";
import type { EscolaCasa, EscolaFicha } from "@/lib/database.types";
import { useConversa, usePlacar, useTurma, type Turma } from "./api";
import { Avatarzinho } from "./avatarzinhos";
import { Brasao } from "./brasao";
import { CASAS, ORDEM_DAS_CASAS, ehCasa } from "./casas";
import { PassaroDePapel } from "./cenario";
import { nomeDe, rostoDe } from "./comum";
import { Conversa } from "./conversa";
import { Fala, useBaloesSemSobrepor, useFalas } from "./falas";
import { useEhCelular, usePassos, type Piso } from "./movimento";
import { CENA, LADO, centroDoPiso, elipseNoChao, pisoNaTela, retanguloNoChao } from "./patio";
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
type NoPatio = Presente & { online: boolean };

const ALTURA_NA_FRENTE = 176; // altura do aluno mais perto de quem olha, em px da arte

/** O tapete de cada casa no chão (de c0, r0 até c1, r1, em pisos). */
const TAPETES: Record<
  EscolaCasa,
  { c0: number; r0: number; c1: number; r1: number; cor: string; borda: string }
> = {
  deploy: { c0: 1, r0: 1, c1: 4, r1: 3, cor: "#673b49", borda: "#d99a77" },
  pair: { c0: 8, r0: 1, c1: 11, r1: 3, cor: "#5b4d2f", borda: "#d8b872" },
  recursao: { c0: 2, r0: 7, c1: 5, r1: 9, cor: "#304b6a", borda: "#9ab6dc" },
  forca: { c0: 7, r0: 7, c1: 10, r1: 9, cor: "#3e553c", borda: "#b6cb81" },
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

/** Onde cada um chega: o meio do tapete da própria casa. */
function chegada(casa: EscolaCasa): Piso {
  const t = TAPETES[casa];
  return [Math.floor((t.c0 + t.c1) / 2), Math.floor((t.r0 + t.r1) / 2)];
}

/** Lugar fixo de quem é da turma e não está na Praça agora: em volta do tapete da casa. */
function lugarDeQuemSaiu(casa: EscolaCasa, ordem: number): Piso {
  const t = TAPETES[casa];
  const pisos: Piso[] = [];
  for (let r = t.r0; r < t.r1; r++) for (let c = t.c0; c < t.c1; c++) pisos.push([c, r]);
  const meio = chegada(casa);
  const livres = pisos.filter(([c, r]) => !(c === meio[0] && r === meio[1]) && !OCUPADO(c, r));
  return livres[ordem % livres.length] ?? meio;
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
  const [acenos, setAcenos] = useState<Record<string, string>>({});
  const [aba, setAba] = useState<"gente" | "conversa">("gente");
  const canal = useRef<RealtimeChannel | null>(null);
  const celular = useEhCelular();
  const rolagem = useRef<HTMLDivElement>(null);
  const [cena, largura] = useLargura();
  // A conversa da Praça fica aberta aqui: cada mensagem nova vira um balão em cima da cabeça.
  const conversa = useConversa("praca", true);
  const falas = useFalas(conversa.mensagens, conversa.carregou);
  useBaloesSemSobrepor(cena, Object.keys(falas).length > 0);
  const fator = largura / CENA.largura;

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
    let vivo = true;
    void cliente().then((c) => {
      if (!vivo) return;
      const ch = c.channel("escola:praca", { config: { presence: { key: ficha.github } } });
      ch.on("presence", { event: "sync" }, () => {
        const estado = ch.presenceState<Presente>();
        setPresentes(
          Object.values(estado)
            .map((lista) => lista[0])
            .filter((p): p is Presente & { presence_ref: string } => !!p && ehCasa(p.casa)),
        );
      });
      ch.on("broadcast", { event: "recado" }, ({ payload }) => {
        const { de, para, tipo } = payload as { de: string; para: string; tipo: "aceno" | "bora" };
        if (para !== ficha.github && para !== "*") return;
        setAcenos((a) => ({
          ...a,
          [de]: tipo === "aceno" ? "acenou para você!" : "quer estudar junto!",
        }));
        setAviso(
          `${nomeDe(de)} ${tipo === "aceno" ? "acenou para você" : "te chamou para estudar junto no Café"}.`,
        );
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
  }, [ficha.github]);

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

  const mandar = (para: string, tipo: "aceno" | "bora") => {
    void canal.current?.send({
      type: "broadcast",
      event: "recado",
      payload: { de: ficha.github, para, tipo },
    });
    setAviso(
      tipo === "aceno"
        ? `Você acenou para ${nomeDe(para)}.`
        : `Convite enviado para ${nomeDe(para)}.`,
    );
  };

  const online = useMemo<NoPatio[]>(() => {
    const outros = presentes.filter((p) => p.github !== ficha.github && !p.discreto);
    return [
      { ...meuEstado.current, c: eu[0], r: eu[1], discreto, online: true },
      ...outros.map((p) => ({ ...p, online: true })),
    ];
  }, [presentes, ficha.github, eu, discreto]);

  // Quem já entrou no castelo e não está aqui agora fica no tapete da própria casa.
  const foraDoAr = useMemo<NoPatio[]>(() => {
    const aqui = new Set(presentes.map((p) => p.github).concat(ficha.github));
    const porCasa: Record<string, number> = {};
    return (turma ?? [])
      .filter((a): a is Turma[number] & { casa: EscolaCasa } => !!a.casa && !aqui.has(a.github))
      .map((a) => {
        const ordem = (porCasa[a.casa] = (porCasa[a.casa] ?? -1) + 1);
        const [c, r] = lugarDeQuemSaiu(a.casa, ordem);
        return {
          github: a.github,
          aparencia: aparenciaDe(a),
          casa: a.casa,
          c,
          r,
          discreto: false,
          online: false,
        };
      });
  }, [turma, presentes, ficha.github]);

  const todos = [...foraDoAr, ...online];
  const dados = (github: string) => turma?.find((a) => a.github === github);
  const sel = selecionado ? todos.find((p) => p.github === selecionado) : null;
  const selTurma = selecionado ? dados(selecionado) : null;
  const maxMembros = Math.max(1, ...ORDEM_DAS_CASAS.map((id) => placar?.casas[id] ?? 0));
  const laFora = turma ? turma.filter((a) => !a.casa).length : null;
  const base = elipseNoChao(0.5, 0.5, 0.11, 0.1);
  const xicara = centroDoPiso(5.5, 5.5);

  return (
    <div className="praca">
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
            <defs>
              <linearGradient id="praca-luz-da-porta" x1="0" y1="0" x2="0" y2="1">
                <stop stopColor="#2a1810" />
                <stop offset=".38" stopColor="#7a3f1d" />
                <stop offset=".78" stopColor="#e8963f" />
                <stop offset="1" stopColor="#ffe0a0" />
              </linearGradient>
              <radialGradient id="praca-brilho-no-chao">
                <stop stopColor="#f6bb72" stopOpacity=".35" />
                <stop offset="1" stopColor="#f6bb72" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g pointerEvents="none" aria-hidden="true">
              <ellipse cx={711} cy={430} rx={210} ry={46} fill="url(#praca-brilho-no-chao)" />
              {ORDEM_DAS_CASAS.map((casa) => {
                const t = TAPETES[casa];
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
                d="M644 398 V274 C644 240 676 220 711 208 C746 220 778 240 778 274 V398 Z"
                fill="url(#praca-luz-da-porta)"
                stroke="#b99866"
                strokeWidth={5}
              />
              {/* o corredor iluminado lá dentro */}
              <path
                d="M684 398 V300 C684 284 696 274 711 268 C726 274 738 284 738 300 V398 Z"
                className="praca-cafe-luz"
                fill="#ffe1a8"
              />

              <rect x={631} y={176} width={160} height={28} rx={7} fill="#9b2d2a" />
              <text
                x={711}
                y={195}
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
            style={{ ...pos(1122, 412, 132), zIndex: 420 }}
            onClick={() => setMural(true)}
            aria-label="Abrir o Mural: a carta de 2027 e o placar"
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
              style={pos(x, 348, 80)}
              aria-hidden="true"
            >
              <Brasao casa={id} largura={60} />
              <span className="praca-bandeira-nome" style={{ color: CASAS[id].texto }}>
                {CASAS[id].curto}
              </span>
            </div>
          ))}

          <div
            className="praca-objeto praca-xicara"
            style={{
              ...pos(xicara.x, base.cy + base.ry * 0.25, 250 * xicara.escala),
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

          {todos.map((p) => (
            <AlunoNaPraca
              key={p.github}
              presente={p}
              fator={fator}
              souEu={p.github === ficha.github}
              apagado={!!filtro && filtro !== p.casa}
              discreto={p.github === ficha.github && discreto}
              recado={acenos[p.github]}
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
                  {selTurma?.trilha ? ` · ${selTurma.trilha}` : ""} ·{" "}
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
                        <button type="button" onClick={() => mandar(sel.github, "aceno")}>
                          Acenar
                        </button>
                        <button type="button" onClick={() => mandar(sel.github, "bora")}>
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
              </div>
            </article>
          )}

          {!sel && (
            <p className="praca-dica">
              Toque no chão para andar · toque num aluno para ver o perfil · o mural tem a carta de
              2027
            </p>
          )}
          {aviso && (
            <p className="praca-aviso escola-surge" role="status">
              {aviso}
            </p>
          )}

          {mural && (
            <div className="praca-modal">
              <article
                className="praca-mural-carta escola-surge"
                role="dialog"
                aria-label="Mural da Praça"
              >
                <p className="praca-mural-kicker">FIXADO NO MURAL PELA DIRETORIA DO CAFÉ</p>
                <h2>A carta de 2027 chegou para todos.</h2>
                <p>
                  Já são <b>{placar?.juramentos ?? "…"} juramentos</b> feitos e{" "}
                  {placar?.com_casa ?? "…"} alunos com casa escolhida pela xícara. Quem ainda não
                  abriu a carta está esperando do lado de fora do castelo.
                </p>
                <div className="praca-mural-casas">
                  {ORDEM_DAS_CASAS.map((id) => (
                    <span key={id}>
                      <Brasao casa={id} largura={30} />
                      <b>{CASAS[id].curto}</b> {placar?.casas[id] ?? 0}
                    </span>
                  ))}
                </div>
                <div className="praca-mural-acoes">
                  <button type="button" onClick={() => setMural(false)}>
                    Fechar
                  </button>
                </div>
              </article>
            </div>
          )}
        </section>
      </div>

      <aside className="praca-lado">
        <p className="escola-kicker">A PRAÇA DO CASTELO</p>
        <h2 className="escola-titulo">Quem está por aqui</h2>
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
        {celular || aba === "gente" ? (
          <>
            <div className="praca-filtros">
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
            </div>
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
          />
        )}
      </aside>
      {celular && (
        <Conversa
          sala="praca"
          titulo="Conversa da Praça"
          subtitulo="Só quem já está no castelo."
          meuGithub={ficha.github}
          conversa={conversa}
          minimizavel
        />
      )}
    </div>
  );
}

/** Um aluno no pátio: anda piso por piso e fica menor quanto mais ao fundo. */
function AlunoNaPraca({
  presente: p,
  fator,
  souEu,
  apagado,
  discreto,
  recado,
  fala,
  onAbrir,
  onPosicao,
}: {
  presente: NoPatio;
  fator: number;
  souEu: boolean;
  apagado: boolean;
  discreto: boolean;
  recado: string | undefined;
  fala: string | undefined;
  onAbrir: () => void;
  onPosicao: ((xPorcento: number) => void) | undefined;
}) {
  const { agora, lado, andando } = usePassos([p.c, p.r], OCUPADO);
  const { x, y, escala } = centroDoPiso(agora[0], agora[1]);
  const casa = CASAS[p.casa];
  useEffect(() => {
    onPosicao?.(x / CENA.largura);
  }, [x, onPosicao]);
  const altura = Math.max(40, Math.round(ALTURA_NA_FRENTE * escala * fator));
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

/** Posição de um objeto da cena: centro-base em px da arte (1400 × 840). */
function pos(x: number, yBase: number, largura: number) {
  return {
    left: `${((x - largura / 2) / CENA.largura) * 100}%`,
    bottom: `${(1 - yBase / CENA.altura) * 100}%`,
    width: `${(largura / CENA.largura) * 100}%`,
  };
}
