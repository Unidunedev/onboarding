import { createFileRoute, Link } from "@tanstack/react-router";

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

// Onde cada aluno fica em volta da fogueira (em % da cena), do mais longe ao mais perto.
const LUGARES: [number, number][] = [
  [27, 81],
  [34, 85],
  [54, 81],
  [61, 86],
  [20, 87],
  [67, 81],
  [29, 93],
  [58, 93],
  [74, 89],
  [14, 82],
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
    el.scrollLeft = el.scrollWidth * 0.6 - el.clientWidth / 2;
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
          <div className="fora-cena">
            <svg
              className="fora-fundo"
              viewBox="0 0 1280 720"
              preserveAspectRatio="xMidYMax slice"
              aria-hidden="true"
            >
              <circle cx={1040} cy={70} r={40} fill="#f3e6c8" opacity={0.9} />
              <g fill="#0f1330">
                <rect x={700} y={170} width={580} height={420} />
                <rect x={680} y={100} width={90} height={490} />
                <polygon points="668,100 725,0 782,100" />
                <rect x={1150} y={120} width={90} height={470} />
                <polygon points="1138,120 1195,22 1252,120" />
                <path d="M700 170 h22 v-18 h22 v18 h22 v-18 h22 v18 h22 v-18 h22 v18 h22 v-18 h22 v18 h22 v-18 h22 v18 h22 v-18 h22 v18 h22 v-18 h22 v18 h22 v-18 h22 v18 h22 v-18 h22 v18 h22 v-18 h22 v18 h22 v-18 h22 v18 h22 v-18 h22 v18 h22 v-18 h22 v18 Z" />
              </g>
              <g fill="#e8c26a">
                <rect className="escola-chama" x={712} y={150} width={16} height={26} rx={8} />
                <rect
                  className="escola-chama"
                  x={1182}
                  y={180}
                  width={16}
                  height={26}
                  rx={8}
                  style={{ animationDelay: ".7s" }}
                />
                <rect
                  className="escola-chama"
                  x={790}
                  y={250}
                  width={14}
                  height={22}
                  rx={7}
                  style={{ animationDelay: "1.3s" }}
                />
                <rect
                  className="escola-chama"
                  x={1080}
                  y={240}
                  width={14}
                  height={22}
                  rx={7}
                  style={{ animationDelay: ".4s" }}
                />
              </g>
              <path
                d="M860 590 V380 C860 280 1040 280 1040 380 V590 Z"
                fill="#2a1c12"
                stroke="#5a4630"
                strokeWidth={8}
              />
              {jaEntrou && (
                <path
                  d="M868 590 V382 C868 290 1032 290 1032 382 V590 Z"
                  fill="#f6dc9a"
                  opacity={0.85}
                />
              )}
              <g className={jaEntrou ? "fora-porta fora-porta--aberta-e" : "fora-porta"}>
                <path
                  d="M864 590 V382 C864 332 900 300 950 296 V590 Z"
                  fill="#6b4f33"
                  stroke="#3d2c1c"
                  strokeWidth={3}
                />
                <circle cx={936} cy={460} r={6} fill="#e8c26a" />
              </g>
              <g className={jaEntrou ? "fora-porta fora-porta--aberta-d" : "fora-porta"}>
                <path
                  d="M1036 590 V382 C1036 332 1000 300 950 296 V590 Z"
                  fill="#6b4f33"
                  stroke="#3d2c1c"
                  strokeWidth={3}
                />
                <circle cx={964} cy={460} r={6} fill="#e8c26a" />
              </g>
              <path d="M0 590 H1280 V720 H0 Z" fill="#141834" />
              <path d="M880 590 L780 720 H1120 L1020 590 Z" fill="#1d2248" />
              <g transform="translate(560 620)">
                <path
                  d="M-36 34 L36 18 M-36 18 L36 34"
                  stroke="#5a4630"
                  strokeWidth={9}
                  strokeLinecap="round"
                />
                <path
                  className="escola-fogo"
                  d="M0 -40 C18 -14 28 0 22 18 C16 30 -16 30 -22 18 C-28 0 -14 -16 0 -40 Z"
                  fill="#e8762b"
                />
                <path
                  className="escola-fogo"
                  d="M0 -18 C10 -4 14 4 10 14 C6 22 -6 22 -10 14 C-14 4 -8 -4 0 -18 Z"
                  fill="#f6dc9a"
                  style={{ animationDelay: ".3s" }}
                />
              </g>
            </svg>

            {jaEntrou ? (
              <Link to="/praca" className="fora-carta fora-carta--aberta">
                <span className="fora-carta-rotulo">A porta está aberta · entrar na Praça</span>
              </Link>
            ) : (
              <Link to="/carta" className="fora-carta escola-flutua" aria-label="Abrir a sua carta">
                <span className="escola-brilho">
                  <PassaroDePapel comCarta largura={92} />
                </span>
                <span className="fora-carta-rotulo">a sua carta</span>
              </Link>
            )}

            {pessoas.map((p, i) => {
              const [x, y] = LUGARES[i] ?? [40 + (i % 5) * 6, 80];
              const eu = p.eu;
              const lugar: [number, number] = eu ? (jaEntrou ? [74, 82] : [49, 95]) : [x, y];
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
