import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { X } from "lucide-react";

import { CAMINHO_DO_PASSO, proximoPasso, useFicha, usePlacar, useTurma } from "@/escola/api";
import { Avatarzinho } from "@/escola/avatarzinhos";
import { Brasao } from "@/escola/brasao";
import { CASAS, ORDEM_DAS_CASAS, ehCasa } from "@/escola/casas";
import { PassaroDePapel } from "@/escola/cenario";
import { useEhCelular, usePassos } from "@/escola/movimento";
import { aparenciaDe, type Aparencia } from "@/escola/vestuario";
import { AvisoDeErro, Carregando, Palco, PrecisaEntrar, nomeDe, rostoDe } from "@/escola/comum";
import { Conversa } from "@/escola/conversa";
import { ESTUDOS_URL } from "@/config";
import { cliente } from "@/lib/conta/conta";
import { pageHead } from "@/lib/community";
import type { EscolaCasa, EscolaFicha } from "@/lib/database.types";

export const Route = createFileRoute("/praca")({
  head: () =>
    pageHead(
      "A Praça do Castelo",
      "Quem está na Escola UniduneDev agora, o mural e o placar das casas.",
    ),
  component: PaginaPraca,
});

/** O que cada aluno conta para a Praça enquanto está nela (Supabase Realtime Presence). */
type Presente = {
  github: string;
  aparencia: Aparencia | null;
  casa: EscolaCasa;
  c: number;
  r: number;
  discreto: boolean;
};

// Grade isométrica 12 × 12: cada piso tem 64 × 32 px (coordenadas da cena de 900 × 640).
const OX = 450;
const OY = 150;
const P = (c: number, r: number): [number, number] => [OX + (c - r) * 32, OY + (c + r) * 16];
const ZONA = (c: number, r: number): EscolaCasa | null => {
  if (c >= 2 && c <= 4 && r >= 1 && r <= 2) return "deploy";
  if (c >= 8 && c <= 10 && r >= 1 && r <= 2) return "pair";
  if (r >= 2 && r <= 4 && c >= 1 && c <= 2) return "recursao";
  if (r >= 8 && r <= 10 && c >= 1 && c <= 2) return "forca";
  return null;
};
const TAPETE: Record<EscolaCasa, string> = {
  deploy: "#4a2d36",
  pair: "#4a4330",
  forca: "#33452f",
  recursao: "#26365f",
};
const OCUPADO = (c: number, r: number) => c >= 5 && c <= 6 && r >= 5 && r <= 6;
const BANDEIRAS: [EscolaCasa, number, number][] = [
  ["deploy", 2.5, 0],
  ["pair", 9.5, 0],
  ["recursao", 0, 2.5],
  ["forca", 0, 9.5],
];
/** Lugar de chegada: perto do tapete da própria casa. */
const CHEGADA: Record<EscolaCasa, [number, number]> = {
  deploy: [3, 3],
  pair: [9, 3],
  recursao: [3, 3],
  forca: [3, 9],
};

function PaginaPraca() {
  const estado = useFicha();
  if (estado.fase === "fora" || estado.fase === "indisponivel")
    return (
      <Palco className="escola-palco--centro">
        <PrecisaEntrar
          titulo="A Praça é dos alunos"
          texto="Entre com o GitHub para ver quem está no castelo agora."
        />
      </Palco>
    );
  if (estado.fase === "erro")
    return (
      <Palco className="escola-palco--centro">
        <AvisoDeErro mensagem={estado.mensagem} />
      </Palco>
    );
  if (estado.fase === "carregando")
    return (
      <Palco className="escola-palco--centro">
        <Carregando texto="Atravessando o pátio…" />
      </Palco>
    );
  if (!estado.ficha.casa || !estado.ficha.juramento) {
    const passo = proximoPasso(estado.ficha, true);
    return (
      <Palco className="escola-palco--centro">
        <div className="escola-aviso escola-aviso--cartao">
          <h1>A Praça fica dentro do castelo</h1>
          <p>Primeiro a carta, a xícara e o juramento. Depois a porta abre.</p>
          <Link className="portao-botao" to={CAMINHO_DO_PASSO[passo]}>
            <span className="portao-botao-titulo">Continuar de onde parei</span>
          </Link>
        </div>
      </Palco>
    );
  }
  return <Praca ficha={estado.ficha as EscolaFicha & { casa: EscolaCasa }} />;
}

function Praca({ ficha }: { ficha: EscolaFicha & { casa: EscolaCasa } }) {
  const turma = useTurma();
  const placar = usePlacar();
  const [eu, setEu] = useState<[number, number]>(CHEGADA[ficha.casa]);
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

  // No computador, as setas (ou WASD) andam um piso de cada vez.
  useEffect(() => {
    const teclas: Record<string, [number, number]> = {
      ArrowUp: [0, -1],
      w: [0, -1],
      ArrowDown: [0, 1],
      s: [0, 1],
      ArrowLeft: [-1, 0],
      a: [-1, 0],
      ArrowRight: [1, 0],
      d: [1, 0],
    };
    const andar = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement | null;
      if (alvo && /^(INPUT|TEXTAREA|SELECT)$/.test(alvo.tagName)) return;
      const passo = teclas[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (!passo) return;
      e.preventDefault();
      setEu(([c, r]) => {
        const nc = Math.min(11, Math.max(0, c + passo[0]));
        const nr = Math.min(11, Math.max(0, r + passo[1]));
        return OCUPADO(nc, nr) ? [c, r] : [nc, nr];
      });
    };
    window.addEventListener("keydown", andar);
    return () => window.removeEventListener("keydown", andar);
  }, []);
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

  const todos = useMemo(() => {
    const outros = presentes.filter((p) => p.github !== ficha.github && !p.discreto);
    return [{ ...meuEstado.current, c: eu[0], r: eu[1], discreto }, ...outros];
  }, [presentes, ficha.github, eu, discreto]);

  const pisos = useMemo(() => {
    const lista: { c: number; r: number; pontos: string; cor: string }[] = [];
    for (let r = 0; r < 12; r++)
      for (let c = 0; c < 12; c++) {
        const z = ZONA(c, r);
        lista.push({
          c,
          r,
          pontos: [P(c, r), P(c + 1, r), P(c + 1, r + 1), P(c, r + 1)]
            .map((p) => p.join(","))
            .join(" "),
          cor: z ? TAPETE[z] : (c + r) % 2 ? "#262b4e" : "#2b3157",
        });
      }
    return lista;
  }, []);

  const dados = (github: string) => turma?.find((a) => a.github === github);
  const sel = selecionado ? todos.find((p) => p.github === selecionado) : null;
  const selTurma = selecionado ? dados(selecionado) : null;
  const maxMembros = Math.max(1, ...ORDEM_DAS_CASAS.map((id) => placar?.casas[id] ?? 0));

  return (
    <Palco className="escola-palco--praca" rotulo="A Praça do Castelo">
      <div className="praca">
        <div className="praca-rolagem" ref={rolagem}>
          <section className="praca-cena" aria-label="A Praça, vista de cima">
            <svg
              className="praca-chao"
              viewBox="0 0 900 640"
              aria-hidden="false"
              role="group"
              aria-label="Chão da Praça: toque num piso para andar"
            >
              <polygon points={`66,342 450,534 450,578 66,386`} fill="#1a1f3e" />
              <polygon points={`450,534 834,342 834,386 450,578`} fill="#151935" />
              {pisos.map((t) => (
                <polygon
                  key={`${t.c}-${t.r}`}
                  className="praca-piso"
                  points={t.pontos}
                  fill={t.cor}
                  stroke="#1b2044"
                  strokeWidth={1}
                  onClick={() => {
                    if (OCUPADO(t.c, t.r)) setAviso("Ali é a Xícara Seletora. Dá a volta nela.");
                    else setEu([t.c, t.r]);
                  }}
                />
              ))}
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

            <a
              className="praca-objeto praca-cafe"
              href={ESTUDOS_URL}
              target="_blank"
              rel="noreferrer"
              style={pos(450, 165, 140, 166)}
              aria-label="Entrar no Café de Estudos"
            >
              <svg viewBox="0 0 140 166" aria-hidden="true">
                <path d="M8 166 V62 C8 22 132 22 132 62 V166 Z" fill="#2a2f55" />
                <path d="M28 166 V70 C28 40 112 40 112 70 V166 Z" fill="#e8a54b" />
                <path
                  className="escola-chama"
                  d="M28 166 V70 C28 40 112 40 112 70 V166 Z"
                  fill="#f6dc9a"
                  opacity={0.5}
                />
                <rect x={22} y={6} width={96} height={22} rx={6} fill="#9b2d2a" />
                <text
                  x={70}
                  y={21.5}
                  textAnchor="middle"
                  fontSize={11.5}
                  fontWeight={700}
                  fill="#f3e6c8"
                >
                  CAFÉ DE ESTUDOS
                </text>
              </svg>
            </a>

            <button
              type="button"
              className="praca-objeto praca-mural"
              style={pos(642, 252, 112, 112)}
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

            <div
              className="praca-objeto praca-placar"
              style={pos(258, 250, 116, 104)}
              role="img"
              aria-label={`Placar das casas: ${ORDEM_DAS_CASAS.map((id) => `${CASAS[id].curto} ${placar?.casas[id] ?? 0} alunos`).join(", ")}`}
            >
              <p>PLACAR DAS CASAS</p>
              {ORDEM_DAS_CASAS.map((id) => (
                <span
                  key={id}
                  style={{
                    width: `${((placar?.casas[id] ?? 0) / maxMembros) * 100}%`,
                    background: CASAS[id].cor,
                  }}
                />
              ))}
            </div>

            {BANDEIRAS.map(([id, c, r]) => {
              const [x, y] = P(c, r);
              return (
                <div
                  key={id}
                  className="praca-objeto praca-bandeira"
                  style={pos(x, y - 2, 70, 124)}
                  aria-hidden="true"
                >
                  <Brasao casa={id} largura={52} />
                  <span className="praca-bandeira-nome" style={{ color: CASAS[id].texto }}>
                    {CASAS[id].curto}
                  </span>
                  <span className="praca-bandeira-mastro" />
                </div>
              );
            })}

            <div
              className="praca-objeto praca-xicara"
              style={{ ...pos(450, 382, 140, 136), zIndex: 130 }}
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
                souEu={p.github === ficha.github}
                apagado={!!filtro && filtro !== p.casa}
                discreto={p.github === ficha.github && discreto}
                recado={acenos[p.github]}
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
                    <span className="praca-turma">Turma de 2027</span>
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
                      <button type="button" onClick={() => mandar(sel.github, "aceno")}>
                        Acenar
                      </button>
                      <button type="button" onClick={() => mandar(sel.github, "bora")}>
                        Bora junto
                      </button>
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
                Toque no chão para andar · toque num aluno para ver o perfil · o mural tem a carta
                de 2027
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
                    <Link to="/la-fora" className="carta-aceitar">
                      Ver quem está lá fora
                    </Link>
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
          <h1 className="escola-titulo">Quem está por aqui</h1>
          <p className="praca-contagem">
            <b>{todos.length} na Praça</b> · {turma ? turma.filter((a) => !a.casa).length : "…"}{" "}
            ainda lá fora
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
                <button
                  type="button"
                  aria-pressed={filtro === null}
                  onClick={() => setFiltro(null)}
                >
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
                  .map((p) => (
                    <li key={p.github}>
                      <button
                        type="button"
                        aria-pressed={selecionado === p.github}
                        onClick={() => setSelecionado(p.github)}
                      >
                        <span className="praca-online" aria-hidden="true" />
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
              {todos.length === 1 && (
                <p className="praca-sozinho">Só você por aqui agora. Chame a turma no grupo!</p>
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
            </>
          ) : (
            <Conversa
              sala="praca"
              titulo="Conversa da Praça"
              subtitulo="Só quem já está no castelo."
              meuGithub={ficha.github}
            />
          )}
        </aside>
      </div>
      {celular && (
        <Conversa
          sala="praca"
          titulo="Conversa da Praça"
          subtitulo="Só quem já está no castelo."
          meuGithub={ficha.github}
          minimizavel
        />
      )}
    </Palco>
  );
}

/** Um aluno na Praça: anda piso por piso até o destino que a presença contou. */
function AlunoNaPraca({
  presente: p,
  souEu,
  apagado,
  discreto,
  recado,
  onAbrir,
  onPosicao,
}: {
  presente: Presente;
  souEu: boolean;
  apagado: boolean;
  discreto: boolean;
  recado: string | undefined;
  onAbrir: () => void;
  onPosicao: ((xPorcento: number) => void) | undefined;
}) {
  const { agora, lado, andando } = usePassos([p.c, p.r], OCUPADO);
  const [x, y] = P(agora[0] + 0.5, agora[1] + 0.5);
  const casa = CASAS[p.casa];
  useEffect(() => {
    onPosicao?.(x / 900);
  }, [x, onPosicao]);
  return (
    <button
      type="button"
      className={`praca-aluno ${souEu ? "praca-aluno--eu" : ""} ${andando ? "praca-aluno--andando" : ""}`}
      style={{
        left: `${(x / 900) * 100}%`,
        top: `${(y / 640) * 100}%`,
        zIndex: 10 + (agora[0] + agora[1]) * 10 + (souEu ? 5 : 0),
        opacity: apagado ? 0.22 : discreto ? 0.45 : 1,
      }}
      onClick={onAbrir}
      aria-label={`${nomeDe(p.github)}, ${casa.nome}`}
    >
      {recado && <span className="praca-bolha">{recado}</span>}
      <span className="praca-nome" style={{ borderColor: casa.cor }}>
        <span className="praca-online" />
        {souEu ? `${nomeDe(p.github)} (você)` : nomeDe(p.github)}
      </span>
      <span className={`praca-corpo ${lado === "esquerda" ? "praca-corpo--esquerda" : ""}`}>
        <Avatarzinho aparencia={p.aparencia} rosto={rostoDe(p.github)} altura={96} casa={p.casa} />
      </span>
    </button>
  );
}

/** Posição de um objeto da cena (centro-base em coordenadas de 900 × 640). */
function pos(x: number, yBase: number, largura: number, altura: number) {
  return {
    left: `${((x - largura / 2) / 900) * 100}%`,
    top: `${((yBase - altura) / 640) * 100}%`,
    width: `${(largura / 900) * 100}%`,
  };
}
