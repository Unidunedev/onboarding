import type { TrilhaId } from "../catalogo";
import { Comida, type ComidaId } from "./comida";

const COMIDAS: string[] = [
  "produto",
  "front-end",
  "back-end",
  "mobile",
  "devops",
  "ui-ux",
  "qa",
  "ia-engenharia",
];

/** Vapor subindo: três (ou dois) fiozinhos animados. */
function Vapor({ xs, y, cor }: { xs: number[]; y: number; cor: string }) {
  return (
    <>
      {xs.map((x, i) => (
        <path
          key={x}
          className={`beb-vapor beb-v${i + 1}`}
          d={`M${x} ${y}c-6-5 6-9 0-15`}
          fill="none"
          stroke={cor}
          strokeWidth="5"
          strokeLinecap="round"
        />
      ))}
    </>
  );
}

function Rotulo({ x, y, texto, cor }: { x: number; y: number; texto: string; cor: string }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontFamily="JetBrains Mono, monospace"
      fontWeight="700"
      fontSize="15"
      fill={cor}
    >
      {texto}
    </text>
  );
}

/** Uma bebida para cada trilha: o "cardápio" do site. */
export function Bebida({ trilha, tamanho = 120 }: { trilha: TrilhaId; tamanho?: number }) {
  if (COMIDAS.includes(trilha)) return <Comida trilha={trilha as ComidaId} tamanho={tamanho} />;
  return (
    <svg
      className={`bebida bebida-${trilha}`}
      width={tamanho}
      height={tamanho}
      viewBox="0 0 120 120"
      aria-hidden="true"
    >
      {trilha === "fundamentos" && (
        <g className="beb-xicara">
          <Vapor xs={[44, 57, 70]} y={42} cor="#e8b47a" />
          <path d="M88 60h5a12 12 0 0 1 0 24h-5" fill="none" stroke="#c8803e" strokeWidth="7" />
          <path d="M22 52h66v30a22 22 0 0 1-22 22H44a22 22 0 0 1-22-22z" fill="#c8803e" />
          <path d="M22 52h66v6H22z" fill="#a9622a" />
          <Rotulo x={55} y={84} texto="01" cor="#fff4e4" />
        </g>
      )}

      {trilha === "logica" && (
        <g className="beb-xicara">
          <Vapor xs={[46, 60, 74]} y={40} cor="#f2c1cb" />
          <path d="M88 60h5a12 12 0 0 1 0 24h-5" fill="none" stroke="#f3e6d3" strokeWidth="7" />
          <path d="M22 52h66v30a22 22 0 0 1-22 22H44a22 22 0 0 1-22-22z" fill="#f3e6d3" />
          <ellipse cx="55" cy="53" rx="33" ry="5" fill="#6b3a2a" />
          <rect className="beb-marsh" x="36" y="44" width="11" height="9" rx="3" fill="#fff" />
          <rect
            className="beb-marsh beb-m2"
            x="52"
            y="42"
            width="11"
            height="9"
            rx="3"
            fill="#f6b8c6"
          />
          <rect
            className="beb-marsh beb-m3"
            x="66"
            y="45"
            width="10"
            height="8"
            rx="3"
            fill="#fff"
          />
          <Rotulo x={55} y={85} texto="if" cor="#6b3a2a" />
        </g>
      )}

      {trilha === "c" && (
        <g className="beb-xicara">
          <Vapor xs={[52, 66]} y={54} cor="#9cc3ea" />
          <ellipse cx="60" cy="100" rx="38" ry="6" fill="#3d2a20" />
          <path d="M80 70h4a9 9 0 0 1 0 18h-4" fill="none" stroke="#f3e6d3" strokeWidth="6" />
          <path d="M34 64h50v14a19 19 0 0 1-19 19H53a19 19 0 0 1-19-19z" fill="#f3e6d3" />
          <ellipse cx="59" cy="65" rx="25" ry="4" fill="#4a2a18" />
          <ellipse cx="59" cy="65" rx="17" ry="2.4" fill="#b8763f" opacity=".8" />
          <Rotulo x={59} y={88} texto="C" cor="#2e5f9a" />
        </g>
      )}

      {trilha === "python" && (
        <g>
          <line
            x1="70"
            y1="16"
            x2="62"
            y2="80"
            stroke="#3776ab"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path d="M36 34h48l-5 66a6 6 0 0 1-6 6H47a6 6 0 0 1-6-6z" fill="#ffffff22" />
          <path d="M38 50h44l-3.8 50a6 6 0 0 1-6 6H47.8a6 6 0 0 1-6-6z" fill="#f7cf45" />
          <circle className="beb-bolha" cx="50" cy="96" r="2.2" fill="#fff8" />
          <circle className="beb-bolha beb-b2" cx="66" cy="98" r="1.8" fill="#fff8" />
          <circle className="beb-bolha beb-b3" cx="58" cy="94" r="1.5" fill="#fff8" />
          <rect className="beb-gelo" x="44" y="54" width="14" height="13" rx="3" fill="#e9f4ff" />
          <rect
            className="beb-gelo beb-g2"
            x="60"
            y="58"
            width="13"
            height="12"
            rx="3"
            fill="#d7ebff"
          />
          <circle cx="82" cy="36" r="11" fill="#ffe066" stroke="#f0b72f" strokeWidth="3" />
          <path d="M82 27v18M73 36h18" stroke="#f0b72f" strokeWidth="1.5" />
          <path
            d="M36 34h48l-5 66a6 6 0 0 1-6 6H47a6 6 0 0 1-6-6z"
            fill="none"
            stroke="#cfe3f5"
            strokeWidth="3"
          />
          <Rotulo x={60} y={92} texto="py" cor="#2b5b84" />
        </g>
      )}

      {trilha === "java" && (
        <g className="beb-xicara">
          <Vapor xs={[46, 60, 74]} y={46} cor="#f0a35e" />
          <ellipse cx="60" cy="100" rx="44" ry="6" fill="#5382a1" />
          <path d="M94 64h4a11 11 0 0 1 0 22h-4" fill="none" stroke="#e76f00" strokeWidth="7" />
          <path d="M24 58h72v12a26 26 0 0 1-26 26H50a26 26 0 0 1-26-26z" fill="#e76f00" />
          <ellipse cx="60" cy="59" rx="36" ry="6" fill="#f7e7d2" />
          <path
            d="M60 63c-5-3-8-5-8-7.5a3.2 3.2 0 0 1 8-1.5 3.2 3.2 0 0 1 8 1.5c0 2.5-3 4.5-8 7.5z"
            fill="#b3713a"
          />
          <Rotulo x={60} y={86} texto="J" cor="#fff4e4" />
        </g>
      )}

      {trilha === "poo" && (
        <g>
          <ellipse cx="60" cy="100" rx="44" ry="7" fill="#e9dcef" />
          <ellipse cx="60" cy="98" rx="36" ry="5" fill="#f7f0fa" />
          <g className="poo-cubo">
            <path d="M24 78 l16 -8.0 l16 8.0 l-16 8.0z" fill="#ffffff" />
            <path d="M24 78 l16 8.0 v16 l-16 -8.0z" fill="#efe4f4" />
            <path d="M40 86.0 l16 -8.0 v16 l-16 8.0z" fill="#d9c6e6" />
          </g>
          <g className="poo-cubo poo-c2">
            <path d="M60 78 l16 -8.0 l16 8.0 l-16 8.0z" fill="#ffffff" />
            <path d="M60 78 l16 8.0 v16 l-16 -8.0z" fill="#efe4f4" />
            <path d="M76 86.0 l16 -8.0 v16 l-16 8.0z" fill="#d9c6e6" />
          </g>
          <g className="poo-cubo poo-c3">
            <path d="M42 52 l16 -8.0 l16 8.0 l-16 8.0z" fill="#ffffff" />
            <path d="M42 52 l16 8.0 v16 l-16 -8.0z" fill="#efe4f4" />
            <path d="M58 60.0 l16 -8.0 v16 l-16 8.0z" fill="#d9c6e6" />
          </g>
          <text
            x="60"
            y="36"
            textAnchor="middle"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="700"
            fontSize="14"
            fill="#8a5aa8"
          >
            {"{ }"}
          </text>
        </g>
      )}

      {trilha === "git" && (
        <g>
          <path
            d="M14 30v22a5 5 0 0 0 10 0V30M19 30v24M19 54v50"
            fill="none"
            stroke="#b9a48c"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M101 30c-7 6-7 24 0 30v44"
            fill="none"
            stroke="#b9a48c"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="60" cy="66" r="33" fill="#fffaf3" stroke="#e3d3bf" strokeWidth="3" />
          <circle cx="60" cy="66" r="24" fill="none" stroke="#efe3d2" strokeWidth="2" />
          <g className="git-grafo">
            <path
              d="M44 78V54M44 70c0-8 16-6 16-14v-2M60 54c0 8 16 8 16 16v8"
              fill="none"
              stroke="#2f7a4f"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <circle cx="44" cy="78" r="5" fill="#2f7a4f" />
            <circle cx="44" cy="54" r="5" fill="#2f7a4f" />
            <circle cx="60" cy="54" r="5" fill="#f05033" />
            <circle className="git-ultimo" cx="76" cy="78" r="5" fill="#f05033" />
          </g>
        </g>
      )}

      {trilha === "algoritmos" && (
        <g>
          <rect x="34" y="58" width="52" height="46" rx="6" fill="#8a5a3c" />
          <rect x="34" y="58" width="52" height="10" fill="#6f4630" />
          <rect x="52" y="82" width="16" height="14" rx="3" fill="#5a3826" />
          <path d="M40 58l6-18h28l6 18z" fill="#c9a27a" />
          <ellipse cx="60" cy="40" rx="14" ry="4" fill="#3b2418" />
          <g className="alg-manivela">
            <path
              d="M60 36V22h22"
              fill="none"
              stroke="#5a5a5a"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="84" cy="22" r="6" fill="#3b2418" />
          </g>
          <ellipse cx="22" cy="98" rx="5" ry="7" fill="#5a3826" transform="rotate(-25 22 98)" />
          <ellipse cx="98" cy="100" rx="5" ry="7" fill="#5a3826" transform="rotate(20 98 100)" />
        </g>
      )}

      {trilha === "ia" && (
        <g>
          <rect x="26" y="22" width="68" height="20" rx="6" fill="#4a4a52" />
          <rect x="30" y="42" width="60" height="58" rx="4" fill="#6b6b75" />
          <rect x="36" y="27" width="22" height="10" rx="3" fill="#1c1c22" />
          <circle className="ia-olho" cx="42" cy="32" r="2.4" fill="#7dd3fc" />
          <circle className="ia-olho" cx="52" cy="32" r="2.4" fill="#7dd3fc" />
          <circle cx="78" cy="32" r="4" fill="#f4b860" />
          <rect x="50" y="46" width="20" height="8" rx="2" fill="#2e2e36" />
          <path
            d="M56 54v8M64 54v8"
            stroke="#3b2418"
            strokeWidth="3"
            strokeLinecap="round"
            className="ia-pingo"
          />
          <path d="M46 76h28l-3 18H49z" fill="#fff8ef" />
          <path d="M74 80h5a5 5 0 0 1 0 10h-5" fill="none" stroke="#fff8ef" strokeWidth="3" />
          <rect x="24" y="100" width="72" height="6" rx="3" fill="#3a3a42" />
        </g>
      )}

      {trilha === "sql" && (
        <g>
          <rect x="16" y="20" width="88" height="84" rx="4" fill="#8a5a3c" />
          <rect x="20" y="24" width="80" height="76" fill="#f3e3cf" />
          <rect x="16" y="58" width="88" height="5" fill="#8a5a3c" />
          {[0, 1, 2].map((i) => (
            <g key={`a${i}`}>
              <rect
                x={26 + i * 26}
                y={34}
                width="18"
                height="22"
                rx="4"
                fill={["#e8b04a", "#c96a3a", "#7aa35a"][i]}
              />
              <rect x={26 + i * 26} y={31} width="18" height="5" rx="2" fill="#5a3826" />
              <rect x={29 + i * 26} y={42} width="12" height="6" rx="1" fill="#fff8ef" />
            </g>
          ))}
          {[0, 1, 2].map((i) => (
            <g key={`b${i}`}>
              <rect
                x={26 + i * 26}
                y={70}
                width="18"
                height="24"
                rx="4"
                fill={["#b98ad6", "#e8b04a", "#c96a3a"][i]}
              />
              <rect x={26 + i * 26} y={67} width="18" height="5" rx="2" fill="#5a3826" />
              <rect x={29 + i * 26} y={78} width="12" height="6" rx="1" fill="#fff8ef" />
            </g>
          ))}
        </g>
      )}

      {trilha === "seguranca" && (
        <g>
          <rect x="28" y="20" width="58" height="80" rx="6" fill="#c9a27a" />
          <rect x="34" y="28" width="46" height="66" rx="2" fill="#fffaf3" />
          <rect x="46" y="14" width="22" height="12" rx="3" fill="#6b6b75" />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <path
                d={`M40 ${42 + i * 16}l4 4 7-8`}
                fill="none"
                stroke="#3f7a59"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect x="56" y={41 + i * 16} width="18" height="4" rx="2" fill="#d9c8b4" />
            </g>
          ))}
          <g className="seg-cadeado">
            <path d="M84 78v-8a8 8 0 0 1 16 0v8" fill="none" stroke="#5a5a5a" strokeWidth="4" />
            <rect x="80" y="78" width="24" height="20" rx="4" fill="#e8b04a" />
            <circle cx="92" cy="88" r="3" fill="#5a3826" />
          </g>
        </g>
      )}

      {trilha === "ciberseguranca" && (
        <g>
          <ellipse cx="60" cy="98" rx="44" ry="7" fill="#e9dcef" />
          <circle cx="60" cy="62" r="36" fill="#f0d9a8" stroke="#c98a4a" strokeWidth="4" />
          <path
            className="ciber-espiral"
            d="M60 62m0 0a4 4 0 0 1 8 0a8 8 0 0 1-16 0a12 12 0 0 1 24 0a16 16 0 0 1-32 0a20 20 0 0 1 40 0a24 24 0 0 1-48 0a28 28 0 0 1 56 0"
            fill="none"
            stroke="#a8432e"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
      )}

      {trilha === "javascript" && (
        <g>
          <ellipse cx="60" cy="104" rx="22" ry="4" fill="#000" opacity="0.12" />
          <rect x="38" y="26" width="44" height="76" rx="9" fill="#c8102e" />
          <ellipse cx="60" cy="27" rx="20" ry="4" fill="#d9d9de" />
          <ellipse cx="60" cy="26" rx="14" ry="2.6" fill="#b8b8c0" />
          <rect x="38" y="52" width="44" height="26" fill="#f7df1e" />
          <text
            x="60"
            y="71"
            textAnchor="middle"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="800"
            fontSize="17"
            fill="#1b1b1b"
          >
            {"JS"}
          </text>
          <path
            d="M44 34v12M44 84v10"
            stroke="#fff"
            strokeOpacity="0.35"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <g className="lata-bolhas" fill="#fff" opacity="0.7">
            <circle cx="30" cy="40" r="2.5" />
            <circle cx="26" cy="58" r="1.8" />
            <circle cx="92" cy="48" r="2.2" />
          </g>
        </g>
      )}

      {trilha === "typescript" && (
        <g>
          <ellipse cx="60" cy="104" rx="22" ry="4" fill="#000" opacity="0.12" />
          <rect x="38" y="26" width="44" height="76" rx="9" fill="#1b1b1f" />
          <ellipse cx="60" cy="27" rx="20" ry="4" fill="#d9d9de" />
          <ellipse cx="60" cy="26" rx="14" ry="2.6" fill="#b8b8c0" />
          <rect x="38" y="52" width="44" height="26" fill="#3178c6" />
          <text
            x="60"
            y="71"
            textAnchor="middle"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="800"
            fontSize="17"
            fill="#ffffff"
          >
            {"TS"}
          </text>
          <path
            d="M44 34v12M44 84v10"
            stroke="#fff"
            strokeOpacity="0.35"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <text
            x="60"
            y="94"
            textAnchor="middle"
            fontFamily="DM Sans, sans-serif"
            fontWeight="700"
            fontSize="8"
            fill="#9aa4b5"
          >
            ZERO
          </text>
          <g className="lata-bolhas" fill="#fff" opacity="0.6">
            <circle cx="30" cy="44" r="2.2" />
            <circle cx="92" cy="40" r="1.8" />
          </g>
        </g>
      )}

      {trilha === "dart" && (
        <g>
          <ellipse cx="60" cy="106" rx="22" ry="4" fill="#000" opacity="0.12" />
          <path d="M70 6l-6 26" stroke="#ff8fb1" strokeWidth="5" strokeLinecap="round" />
          <path d="M34 34h52l-7 70H41z" fill="#e8f4ff" />
          <path d="M37 60h46l-2 22H39z" fill="#0175c2" />
          <path d="M35.5 44h49l-1.4 16h-46.2z" fill="#40c4ff" />
          <path d="M39 82h42l-2 20H41z" fill="#13b9fd" />
          <path d="M30 34c0-10 13-16 30-16s30 6 30 16z" fill="#ffffff" opacity="0.95" />
          <path className="dart-losango" d="M60 64l8 8-8 8-8-8z" fill="#ffffff" opacity="0.9" />
        </g>
      )}

      {trilha === "go" && (
        <g>
          <ellipse cx="60" cy="106" rx="18" ry="4" fill="#000" opacity="0.12" />
          <rect x="42" y="16" width="36" height="88" rx="8" fill="#141a14" />
          <ellipse cx="60" cy="17" rx="16" ry="3.4" fill="#d9d9de" />
          <ellipse cx="60" cy="16" rx="11" ry="2.2" fill="#b8b8c0" />
          <path className="go-raio" d="M64 32L50 60h10l-6 26 16-32H60z" fill="#7cff4f" />
          <text
            x="60"
            y="98"
            textAnchor="middle"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="800"
            fontSize="11"
            fill="#00add8"
          >
            GO
          </text>
        </g>
      )}

      {/* Virar chef: quem entende a receita, e não só segue. */}
      {trilha === "carreira" && (
        <g>
          <ellipse cx="60" cy="104" rx="30" ry="5" fill="#000" opacity="0.1" />
          <g className="com-respira">
            <path
              d="M30 58c-9 0-15-7-15-15 0-9 8-15 16-13 3-10 11-16 20-16s17 6 20 15c9-2 17 4 17 13 0 9-7 16-16 16z"
              fill="#fffaf3"
            />
          </g>
          <rect x="30" y="54" width="60" height="26" rx="4" fill="#fffaf3" />
          <rect x="29" y="78" width="62" height="18" rx="5" fill="#e9dcc9" />
          <path d="M36 84h48M36 90h48" stroke="#cbb79b" strokeWidth="2.6" strokeLinecap="round" />
          <Rotulo x={60} y={74} texto="CHEF" cor="#b07a3e" />
        </g>
      )}

      {/* A vitrine da fachada: quem passa na rua precisa ver o que tem dentro. */}
      {trilha === "linkedin" && (
        <g>
          <path d="M12 30h96l-7-15H19z" fill="#a8432e" />
          <path
            d="M31 15l-4 15M49 15l-4 15M67 15l-4 15M85 15l-4 15"
            stroke="#f3e6d3"
            strokeWidth="5"
          />
          <rect x="14" y="30" width="92" height="68" rx="5" fill="#8a5a3b" />
          <rect x="21" y="37" width="78" height="52" fill="#cfe8ff" fillOpacity="0.45" />
          <rect x="21" y="37" width="78" height="52" fill="none" stroke="#6b4226" strokeWidth="2" />
          <path d="M26 42l16 44" stroke="#fffaf3" strokeWidth="5" strokeOpacity=".5" />
          <rect x="33" y="62" width="30" height="22" rx="3" fill="#e8b04a" />
          <rect x="31" y="57" width="34" height="7" rx="3" fill="#fffaf3" />
          <circle cx="48" cy="53" r="3.4" fill="#a8432e" />
          <g className="beb-bolha">
            <rect x="70" y="60" width="26" height="13" rx="3" fill="#7aa35a" />
            <text
              x="83"
              y="69.5"
              textAnchor="middle"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
              fontSize="8"
              fill="#fffaf3"
            >
              OPEN
            </text>
          </g>
          <rect x="16" y="94" width="88" height="9" rx="3" fill="#6b4226" />
        </g>
      )}

      {/* A faca do chef: a ferramenta mais simples e a mais rápida da cozinha. */}
      {trilha === "terminal" && (
        <g>
          <rect x="12" y="72" width="96" height="28" rx="8" fill="#b97a3d" />
          <rect x="12" y="72" width="96" height="7" rx="3.5" fill="#9c6128" />
          <g className="com-respira">
            <rect
              x="10"
              y="52"
              width="26"
              height="14"
              rx="6"
              fill="#43301f"
              transform="rotate(-8 23 59)"
            />
            <path d="M32 50 L94 42q7-1 4 6L34 66z" fill="#e3e8ee" />
            <path d="M36 57 L90 48" stroke="#b4bcc6" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="22" cy="55" r="1.8" fill="#8f8f8f" />
            <circle cx="28" cy="61" r="1.8" fill="#8f8f8f" />
          </g>
          <text
            x="60"
            y="93"
            textAnchor="middle"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="700"
            fontSize="14"
            fill="#fff4e4"
          >
            $ _
          </text>
        </g>
      )}

      {/* A colher de prova: ninguém serve sem provar. */}
      {trilha === "testes" && (
        <g>
          <ellipse cx="58" cy="104" rx="32" ry="5" fill="#000" opacity="0.1" />
          <g className="com-respira">
            <path d="M56 44 L96 28a5.5 5.5 0 0 1 4 10L60 54z" fill="#d2dae2" />
            <path d="M14 48h48a24 22 0 0 1-48 0z" fill="#dfe6ec" />
            <ellipse cx="38" cy="48" rx="24" ry="6" fill="#c9823e" />
            <ellipse cx="38" cy="47" rx="17" ry="3" fill="#dd9a52" />
          </g>
          <circle className="beb-bolha" cx="38" cy="80" r="4" fill="#c9823e" />
          <circle cx="86" cy="74" r="15" fill="#3f7a59" />
          <path
            d="M79 74l5 6 10-12"
            fill="none"
            stroke="#fffaf3"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* Mel: puro, sempre igual, e não muda o que encosta nele. */}
      {trilha === "funcional" && (
        <g>
          <ellipse cx="60" cy="104" rx="28" ry="5" fill="#000" opacity="0.1" />
          <path d="M34 44h52v42a10 10 0 0 1-10 10H44a10 10 0 0 1-10-10z" fill="#e8b04a" />
          <path d="M34 44h52v10H34z" fill="#d79a33" />
          <rect x="30" y="32" width="60" height="13" rx="5" fill="#8a5a3b" />
          <rect x="42" y="60" width="36" height="22" rx="4" fill="#fff8ef" />
          <text
            x="60"
            y="76"
            textAnchor="middle"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="700"
            fontSize="14"
            fill="#a9622a"
          >
            f(x)
          </text>
          <path
            className="mel-pingo"
            d="M96 40c0 0-5 8-5 12a5 5 0 0 0 10 0c0-4-5-12-5-12z"
            fill="#e8b04a"
          />
        </g>
      )}

      {/* A brigada de cozinha: a planta do salão, com cada posto no seu lugar. */}
      {trilha === "arquitetura" && (
        <g>
          <rect x="14" y="20" width="92" height="80" rx="6" fill="#2f4a63" />
          <path
            d="M14 40h92M14 60h92M14 80h92M38 20v80M62 20v80M86 20v80"
            stroke="#4a6880"
            strokeWidth="1.4"
          />
          <rect x="22" y="28" width="34" height="20" rx="3" fill="#f3e6d3" />
          <rect x="64" y="28" width="34" height="20" rx="3" fill="#e8b04a" />
          <rect x="22" y="72" width="34" height="20" rx="3" fill="#7aa35a" />
          <rect x="64" y="72" width="34" height="20" rx="3" fill="#c96a3a" />
          <path
            d="M39 50v18M81 50v18M56 38h6M56 82h6"
            stroke="#f3e6d3"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="39" cy="60" r="4" fill="#f3e6d3" />
          <circle cx="81" cy="60" r="4" fill="#f3e6d3" />
        </g>
      )}

      {/* A louça e o uniforme: tudo igual em toda mesa. */}
      {trilha === "design-system" && (
        <g>
          <ellipse cx="60" cy="100" rx="40" ry="7" fill="#000" opacity="0.1" />
          <ellipse cx="60" cy="90" rx="38" ry="10" fill="#d9c8b4" />
          <ellipse cx="60" cy="86" rx="38" ry="10" fill="#fffaf3" />
          <ellipse cx="60" cy="76" rx="33" ry="9" fill="#d9c8b4" />
          <ellipse cx="60" cy="72" rx="33" ry="9" fill="#fffaf3" />
          <ellipse cx="60" cy="63" rx="28" ry="8" fill="#d9c8b4" />
          <ellipse cx="60" cy="59" rx="28" ry="8" fill="#fffaf3" />
          <ellipse cx="60" cy="59" rx="14" ry="4" fill="#f1e6d6" />
          <g className="com-respira">
            <circle cx="33" cy="33" r="9" fill="#c96a3a" />
            <circle cx="52" cy="29" r="9" fill="#e8b04a" />
            <circle cx="71" cy="29" r="9" fill="#7aa35a" />
            <circle cx="90" cy="33" r="9" fill="#5c8dd6" />
          </g>
        </g>
      )}

      {/* Café no delivery: a moto com a caixa térmica e o sinal de Wi-Fi no caminho. */}
      {trilha === "redes" && (
        <g>
          <ellipse cx="60" cy="104" rx="44" ry="5" fill="#000" opacity="0.1" />
          <rect x="58" y="44" width="34" height="28" rx="4" fill="#c96a3a" />
          <rect x="62" y="50" width="26" height="6" rx="2" fill="#f3e6d3" />
          <path d="M30 80h50l10-8H44z" fill="#2f6b8f" />
          <path
            d="M40 72l-8-22h-8"
            fill="none"
            stroke="#2f4a63"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="32" cy="88" r="12" fill="#3d2a20" />
          <circle cx="32" cy="88" r="5" fill="#d9c8b4" />
          <circle cx="88" cy="88" r="12" fill="#3d2a20" />
          <circle cx="88" cy="88" r="5" fill="#d9c8b4" />
          <g className="com-respira">
            <path
              d="M18 34a20 20 0 0 1 28 0"
              fill="none"
              stroke="#5c8dd6"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M24 40a11 11 0 0 1 16 0"
              fill="none"
              stroke="#5c8dd6"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="32" cy="46" r="3" fill="#5c8dd6" />
          </g>
        </g>
      )}

      {/* Espresso duplo: a máquina de dois grupos, duas xícaras enchendo juntas. */}
      {trilha === "concorrencia" && (
        <g>
          <ellipse cx="60" cy="106" rx="44" ry="5" fill="#000" opacity="0.1" />
          <rect x="14" y="18" width="92" height="30" rx="6" fill="#6b6b75" />
          <rect x="20" y="24" width="80" height="6" rx="3" fill="#8a8a94" />
          <rect x="28" y="48" width="18" height="10" rx="2" fill="#3d3d45" />
          <rect x="74" y="48" width="18" height="10" rx="2" fill="#3d3d45" />
          <path
            className="beb-vapor beb-v1"
            d="M37 60v14"
            stroke="#6b3a2a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            className="beb-vapor beb-v2"
            d="M83 60v14"
            stroke="#6b3a2a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="M26 78h22v10a8 8 0 0 1-8 8h-6a8 8 0 0 1-8-8z" fill="#fffaf3" />
          <path d="M72 78h22v10a8 8 0 0 1-8 8h-6a8 8 0 0 1-8-8z" fill="#fffaf3" />
          <ellipse cx="37" cy="79" rx="10" ry="2.4" fill="#6b3a2a" />
          <ellipse cx="83" cy="79" rx="10" ry="2.4" fill="#6b3a2a" />
          <rect x="10" y="98" width="100" height="4" rx="2" fill="#8a8a94" />
        </g>
      )}

      {/* A receita da vó: o caderno velho, manchado de café, com um bilhete colado. */}
      {trilha === "legado" && (
        <g>
          <ellipse cx="60" cy="104" rx="36" ry="5" fill="#000" opacity="0.1" />
          <rect x="24" y="22" width="70" height="80" rx="4" fill="#8a5a3b" />
          <rect x="28" y="20" width="66" height="80" rx="3" fill="#f6ead0" />
          <path
            d="M36 34h40M36 44h46M36 54h34M36 64h44M36 74h28"
            stroke="#b89a72"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="M60 64h16" stroke="#c96a3a" strokeWidth="3" strokeLinecap="round" />
          <circle cx="76" cy="84" r="9" fill="none" stroke="#c8a27a" strokeWidth="3" opacity=".7" />
          <g className="com-respira">
            <rect
              x="70"
              y="14"
              width="30"
              height="24"
              rx="2"
              fill="#f2d66b"
              transform="rotate(8 85 26)"
            />
            <path
              d="M76 24h16M76 30h11"
              stroke="#a8862a"
              strokeWidth="2.4"
              strokeLinecap="round"
              transform="rotate(8 85 26)"
            />
          </g>
        </g>
      )}

      {/* A hora do rush: o relógio da parede e a fila de xícaras no balcão. */}
      {trilha === "design-de-sistemas" && (
        <g>
          <ellipse cx="60" cy="106" rx="44" ry="5" fill="#000" opacity="0.1" />
          <circle cx="60" cy="44" r="30" fill="#fffaf3" stroke="#5a3826" strokeWidth="5" />
          <path d="M60 44V26M60 44l12 8" stroke="#5a3826" strokeWidth="4" strokeLinecap="round" />
          <circle cx="60" cy="44" r="3.5" fill="#c96a3a" />
          <rect x="12" y="84" width="96" height="6" rx="3" fill="#8a5a3b" />
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} className={i === 4 ? "com-respira" : undefined}>
              <path
                d={`M${17 + i * 19} 70h13v9a5 5 0 0 1-5 5h-3a5 5 0 0 1-5-5z`}
                fill={["#c8803e", "#e8b04a", "#7aa35a", "#5c8dd6", "#c96a3a"][i]}
              />
            </g>
          ))}
        </g>
      )}

      {/* O alarme de fumaça: no teto, quietinho, com a luz piscando. */}
      {trilha === "producao" && (
        <g>
          <rect x="10" y="14" width="100" height="8" rx="3" fill="#d9c8b4" />
          <path d="M28 22h64l-6 22H34z" fill="#fffaf3" stroke="#c9b9a4" strokeWidth="2" />
          <ellipse cx="60" cy="46" rx="28" ry="7" fill="#efe4d4" />
          <circle cx="60" cy="33" r="4" fill="#d24a3a" className="com-respira" />
          <path
            d="M44 30h6M70 30h6M46 38h4M70 38h4"
            stroke="#c9b9a4"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            className="beb-vapor beb-v1"
            d="M44 96c-6-6 6-10 0-16"
            fill="none"
            stroke="#b8b0a6"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            className="beb-vapor beb-v2"
            d="M60 100c-6-6 6-10 0-16"
            fill="none"
            stroke="#b8b0a6"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            className="beb-vapor beb-v3"
            d="M76 96c-6-6 6-10 0-16"
            fill="none"
            stroke="#b8b0a6"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M50 66l10-8 10 8"
            fill="none"
            stroke="#d24a3a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M44 74l16-12 16 12"
            fill="none"
            stroke="#e8b04a"
            strokeWidth="3"
            strokeLinecap="round"
            opacity=".7"
          />
        </g>
      )}

      {/* O cardápio bilíngue: a mesma casa, em duas línguas. */}
      {trilha === "ingles" && (
        <g>
          <ellipse cx="60" cy="104" rx="34" ry="5" fill="#000" opacity="0.1" />
          <path d="M57 24L17 33v63l40-9z" fill="#fffaf3" />
          <path d="M63 24l40 9v63l-40-9z" fill="#f6ead6" />
          <rect x="56" y="24" width="8" height="72" rx="2" fill="#8a5a3b" />
          <rect x="24" y="40" width="15" height="10" rx="2" fill="#7aa35a" />
          <rect x="81" y="42" width="15" height="10" rx="2" fill="#5c8dd6" />
          <path
            d="M24 58h24M24 66h20M24 74h24M24 82h15"
            stroke="#c9b08a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M72 60h24M72 68h20M72 76h24M72 84h15"
            stroke="#9fb6d4"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
}

const ITENS: Record<TrilhaId, string[]> = {
  fundamentos: ["0", "1", "1", "0", "01", "10", "0", "1", "110", "0"],
  logica: ["◇", "▭", "→", "?", "◇", "▭", "↺", "→", "?", "◇"],
  c: ["0x7f", "&x", "*p", "{ }", "\\0", "0x1a", "int", "&", "*", ";"],
  python: ["", "", "", "", "", "", "", "", "", ""],
  java: ["", "", "", "", "", "", "", "", "", ""],
  algoritmos: ["O(n)", "[ ]", "→", "log n", "{ }", "sort", "n²", "↺", "push", "pop"],
  ia: ["prompt", "✦", "spec", "token", "✓?", "✦", "review", "PRD", "✦", "task"],
  sql: ["SELECT", "*", "WHERE", "JOIN", "id", "ORDER BY", "COUNT", "▤", "INSERT", ";"],
  seguranca: ["🔒", "hash", "2FA", "✓", ".env", "OWASP", "🔑", "sal", "✓", "https"],
  ciberseguranca: ["🛡", "CTF", "flag{ }", "🔍", "SOC", "log", "🛡", "nmap", "blue", "red"],
  javascript: ["=>", "{ }", "let", "===", "fetch", "async", "[ ]", "null", "?.", "console"],
  typescript: [
    ": string",
    "interface",
    "<T>",
    ": number",
    "type",
    "?",
    "readonly",
    "| null",
    "as",
    "enum",
  ],
  dart: ["void main()", "final", "Widget", "=>", "async", "?", "List", "late", "setState", "{ }"],
  go: ["func", ":=", "go", "chan", "defer", "err != nil", "{ }", "struct", "<-", "fmt"],
  poo: ["class", "{ }", "self", "this", "new", "▣", "extends", "▣", "obj.", "{ }"],
  git: ["commit", "●", "main", "merge", "●─●", "push", "PR #1", "●", "branch", "pull"],
  produto: ["GET", "200", "→", "JSON", "←", "/api", "POST", "201", "→", "{ }"],
  qa: ["✓", "✗", "bug", "✓", "assert", "✓", "✗", "test", "✓", "🐞"],
  "ui-ux": ["◯", "△", "▢", "Aa", "◯", "▢", "△", "#ff8fb1", "Aa", "◯"],
  "front-end": ["<div>", "{ }", "px", "</>", "css", "<p>", "#fff", "flex", "<a>", "js"],
  mobile: ["tap", "iOS", "APK", "▢", "swipe", "🔔", "tap", "▢", "Android", "▢"],
  "back-end": ["GET", "POST", "200", "/api", "{json}", "SQL", "404", "JWT", "PUT", "201"],
  devops: ["$", "git push", "✓", "deploy", "☁", "docker", "$", "ci", "✓", "☁"],
  "ia-engenharia": ["RAG", "token", "eval", "{json}", "✦", "vetor", "ctx", "MCP", "0.83", "✦"],
  terminal: ["$", "cd ..", "ls -la", "|", "grep", "sudo", "~/", "chmod", "ps aux", "&&"],
  testes: ["✓", "assert", "✗", "mock", "expect", "✓", "red", "green", "bisect", "🐞"],
  funcional: ["map", "λ", "filter", "=>", "reduce", "pure", "const", "λ", "compose", "[ ]"],
  arquitetura: ["→", "▭", "camada", "▭→▭", "fila", "ADR", "API", "▭", "cache", "→"],
  "design-system": ["◯", "token", "▢", "--cor", "4px", "Aa", "◯", "estado", "AA", "▢"],
  redes: ["GET", "200", "DNS", "443", "TCP", "SYN", "ACK", "TLS", "127.0.0.1", "304"],
  concorrencia: ["async", "await", "lock", "thread", "∥", "mutex", "race", "pool", "⇄", "join"],
  legado: [
    "// TODO",
    "v1.2",
    "if (x)",
    "✓",
    "@deprecated",
    "fix",
    "2019",
    "teste",
    "// não mexa",
    "→",
  ],
  "design-de-sistemas": [
    "req/s",
    "cache",
    "fila",
    "LB",
    "réplica",
    "p99",
    "10k",
    "shard",
    "→",
    "ms",
  ],
  producao: ["prod", "backup", "✓", "alerta", "rollback", "log", "p99", "🔔", "staging", "200"],
  carreira: ["plano", "6 meses", "base", "júnior", "→", "CV", "vaga", "✓", "estágio", "→"],
  linkedin: ["in/", "React", "⭐", "PR", "README", "vaga", "👀", "git", "{ }", "✓"],
  ingles: [
    "return",
    "push",
    "expected",
    "actual",
    "fetch",
    "note that",
    "merge",
    "null",
    "fix:",
    "however",
  ],
};

/** Detalhes que flutuam no fundo do topo de cada trilha. */
export function Ambiente({ trilha }: { trilha: TrilhaId }) {
  return (
    <div className={`ambiente ambiente-${trilha}`} aria-hidden="true">
      {ITENS[trilha].map((texto, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 23 + 5) % 95}%`,
            animationDelay: `${(i * 1.7) % 9}s`,
            animationDuration: `${11 + ((i * 3) % 7)}s`,
            fontSize: `${12 + ((i * 5) % 10)}px`,
          }}
        >
          {texto}
        </span>
      ))}
    </div>
  );
}
