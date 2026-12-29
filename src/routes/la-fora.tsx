import { createFileRoute, Link } from "@tanstack/react-router";

import portaoAberto from "@/assets/escola/portao-do-castelo.jpg";
import portaoFechado from "@/assets/escola/portao-fechado.jpg";
import { useFicha, useTurma, type Turma } from "@/escola/api";
import { Avatarzinho } from "@/escola/avatarzinhos";
import { aparenciaDe } from "@/escola/vestuario";
import { CASAS } from "@/escola/casas";
import { PassaroDePapel } from "@/escola/cenario";
import { AvisoDeErro, Carregando, Palco, PrecisaEntrar, nomeDe, rostoDe } from "@/escola/comum";
import { Conversa } from "@/escola/conversa";
import { pageHead } from "@/lib/community";
import { useEhCelular } from "@/escola/movimento";
import { useEffect, useRef } from "react";

export const Route = createFileRoute("/la-fora")({
  head: () =>
    pageHead(
      "Do lado de fora do castelo",
      "A sua carta da Escola UniduneDev está esperando na porta.",
    ),
  component: LadoDeFora,
});

// Posições na arte de 1280 × 720, em porcentagem da cena.
const PORTAO = { x: 77, y: 83 };
const ESPERA = { x: 48, y: 95 };
const LUGARES: [number, number][] = [
  [27, 86],
  [35, 89],
  [54, 86],
  [60, 90],
  [20, 91],
  [66, 87],
  [30, 96],
  [57, 96],
  [66, 97],
];

function LadoDeFora() {
  const estado = useFicha();
  const turma = useTurma();
  const celular = useEhCelular();
  const rolagem = useRef<HTMLDivElement>(null);
  // No celular a cena rola de lado: começa mostrando você e a porta do castelo.
  const pronta = estado.fase === "dentro";
  useEffect(() => {
    const el = rolagem.current;
    if (!pronta || !el || el.scrollWidth <= el.clientWidth) return;
    // o portão (com a carta) e quem espera, puxando um pouco para o portão
    const foco = (PORTAO.x * 0.6 + ESPERA.x * 0.4) / 100;
    el.scrollLeft = el.scrollWidth * foco - el.clientWidth / 2;
  }, [pronta, celular]);
  if (estado.fase === "fora" || estado.fase === "indisponivel")
    return (
      <Palco className="escola-palco--centro">
        <PrecisaEntrar
          titulo="A sua carta tem nome"
          texto="Entre com o GitHub para encontrar a sua carta na porta do castelo."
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
        <Carregando />
      </Palco>
    );

  const { ficha } = estado;
  const jaEntrou = !!ficha.casa;
  const aquiFora = (turma ?? []).filter((a) => !a.casa && a.github !== ficha.github).slice(0, 9);
  const recemEntrados = (turma ?? [])
    .filter((a): a is Turma[number] & { casa: NonNullable<Turma[number]["casa"]> } => !!a.casa)
    .slice(0, 3)
    .map((a) => `${nomeDe(a.github)} abriu a carta e entrou para a ${CASAS[a.casa].nome}.`);
  const pessoas = [
    ...aquiFora.map((a) => ({ github: a.github, aparencia: aparenciaDe(a), eu: false })),
    { github: ficha.github, aparencia: aparenciaDe(ficha), eu: true },
  ];

  return (
    <Palco className="escola-palco--fora" rotulo="Do lado de fora do castelo">
      <div className="fora">
        <div className="fora-rolagem" ref={rolagem}>
          <div className="fora-cena" data-portao-aberto={jaEntrou}>
            <img
              className="fora-arte"
              src={portaoAberto}
              alt=""
              fetchPriority="high"
              draggable={false}
            />
            <img
              className="fora-arte fora-arte--fechada"
              src={portaoFechado}
              alt=""
              draggable={false}
            />
            <svg
              className="fora-fundo"
              viewBox="0 0 1280 720"
              preserveAspectRatio="xMidYMax slice"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="fora-brasa">
                  <stop stopColor="#ffc073" stopOpacity=".58" />
                  <stop offset="1" stopColor="#f28b45" stopOpacity="0" />
                </radialGradient>
              </defs>
              <g transform="translate(534 630)">
                <ellipse cx="0" cy="23" rx="85" ry="23" fill="url(#fora-brasa)" />
                <ellipse
                  cx="0"
                  cy="24"
                  rx="29"
                  ry="9"
                  fill="#282023"
                  stroke="#77706a"
                  strokeWidth="3"
                />
                <path
                  d="M-19 27 19 18 M-19 18 19 27"
                  stroke="#704933"
                  strokeWidth={6}
                  strokeLinecap="round"
                />
                <path
                  className="escola-fogo"
                  d="M-2 -27 C18 -16 21 5 15 15 C9 24 -14 23 -17 13 C-22 2 -9 -10 -2 -27Z"
                  fill="#f0914e"
                />
                <path
                  className="escola-fogo"
                  d="M2 -10 C8 0 12 9 7 16 C3 21 -7 19 -9 13 C-11 7 -3 -1 2 -10Z"
                  fill="#ffe7a0"
                  style={{ animationDelay: ".3s" }}
                />
              </g>
            </svg>

            <Link
              to={jaEntrou ? "/praca" : "/carta"}
              className={`fora-carta ${jaEntrou ? "fora-carta--aberta" : "escola-flutua"}`}
              style={{ left: `${PORTAO.x}%` }}
              aria-label={jaEntrou ? "Entrar na Praça" : "Abrir a sua carta"}
            >
              {!jaEntrou && (
                <span className="escola-brilho">
                  <PassaroDePapel comCarta largura={92} />
                </span>
              )}
              <span className="fora-carta-rotulo">
                {jaEntrou ? "Entrar na Praça" : "Abrir a sua carta"}
              </span>
            </Link>

            {pessoas.map((p, i) => {
              const eu = p.eu;
              const { x, y } = jaEntrou ? PORTAO : ESPERA;
              const lugar: [number, number] = eu ? [x, y] : (LUGARES[i] ?? [ESPERA.x, ESPERA.y]);
              return (
                <div
                  key={p.github}
                  className={`fora-pessoa ${eu ? "fora-pessoa--eu" : ""}`}
                  style={{
                    left: `${lugar[0]}%`,
                    top: `${lugar[1]}%`,
                    zIndex: Math.round(lugar[1]),
                  }}
                >
                  <span className="fora-nome">
                    {eu ? `${nomeDe(p.github)} (você)` : nomeDe(p.github)}
                  </span>
                  <Avatarzinho
                    aparencia={p.aparencia}
                    rosto={rostoDe(p.github)}
                    altura={eu ? 150 : 128}
                    className={eu ? "" : "escola-respira"}
                  />
                </div>
              );
            })}

            {!jaEntrou && (
              <p className="fora-legenda">
                A sua carta está esperando na porta do castelo. Quando abrir, a xícara escolhe a sua
                casa e você entra.
              </p>
            )}
          </div>
        </div>
        <Conversa
          minimizavel={celular}
          sala="portao"
          titulo="Conversa do portão"
          subtitulo={`${aquiFora.length + (jaEntrou ? 0 : 1)} aqui fora, esperando a carta.`}
          meuGithub={ficha.github}
          avisos={recemEntrados}
        />
      </div>
    </Palco>
  );
}
