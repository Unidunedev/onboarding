import { Link } from "@tanstack/react-router";
import { ArrowRight, LoaderCircle } from "lucide-react";

import { proximoPasso, useFicha } from "@/escola/api";
import { CASAS } from "@/escola/casas";
import { PassaroDePapel } from "@/escola/cenario";
import { EntrarComGithub } from "@/escola/comum";
import { LadoDeFora } from "@/escola/lado-de-fora";
import { PracaDaEscola } from "@/escola/praca";
import type { EscolaCasa, EscolaFicha } from "@/lib/database.types";

const GRUPOS_DAS_CASAS: Record<EscolaCasa, string> = {
  deploy: "https://chat.whatsapp.com/DBpmeqxFoUk0pwOsHmEhn0",
  pair: "https://chat.whatsapp.com/LIK6lz33yrf0GitPyReaKg",
  forca: "https://chat.whatsapp.com/DHL3Egaj32PIS47ygf8h1S",
  recursao: "https://chat.whatsapp.com/IQ6KnYqOWByGKZu0NChB6k",
};

/**
 * A Escola no Meu cantinho: a Praça para quem já entrou no castelo, o lado de fora
 * para quem ainda não abriu a carta, ou o próximo passo para quem está no caminho.
 */
export function EscolaNoCantinho() {
  const estado = useFicha();
  if (estado.fase === "indisponivel") return null;
  const casaNaPraca =
    estado.fase === "dentro" && proximoPasso(estado.ficha, true) === "praca"
      ? estado.ficha.casa
      : null;
  return (
    <>
      <section id="escola" className="ct-escola" aria-label="Escola UniduneDev">
        {estado.fase === "fora" ? (
          <Chamada
            kicker="ESCOLA UNIDUNEDEV"
            titulo="A Praça abre com o GitHub"
            texto="Entre com a sua conta do GitHub para ver a turma no castelo e abrir a sua carta de 2027."
          >
            <EntrarComGithub />
          </Chamada>
        ) : estado.fase === "erro" ? (
          <Chamada
            kicker="ESCOLA UNIDUNEDEV"
            titulo="O castelo não respondeu agora"
            texto={estado.mensagem}
          />
        ) : estado.fase === "carregando" ? (
          <div className="ct-escola-carregando" role="status">
            <LoaderCircle className="animate-spin" size={20} aria-hidden="true" /> Atravessando o
            pátio…
          </div>
        ) : (
          <Conteudo ficha={estado.ficha} />
        )}
      </section>
      {casaNaPraca && <GrupoDaCasa casa={casaNaPraca} />}
    </>
  );
}

function GrupoDaCasa({ casa }: { casa: EscolaCasa }) {
  const rotulo = `Grupo da ${CASAS[casa].curto} no WhatsApp`;
  return (
    <a
      className="ct-escola-whatsapp"
      href={GRUPOS_DAS_CASAS[casa]}
      target="_blank"
      rel="noreferrer"
      aria-label={rotulo}
      title={rotulo}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M20.75 11.85a8.75 8.75 0 0 1-13.05 7.64L3.2 20.7l1.18-4.3a8.75 8.75 0 1 1 16.37-4.55Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M8.28 7.06c-.48.09-1.18.77-1.18 1.83 0 1.79 1.67 3.77 2.15 4.26.52.53 2.61 2.48 5.08 2.65 1.06.08 2.1-.55 2.31-1.37.14-.57.09-.79-.18-.91l-1.92-.93c-.29-.14-.45-.08-.64.17l-.66.82c-.13.16-.27.2-.48.1-1.45-.64-2.59-1.63-3.29-3.03-.11-.21-.07-.34.07-.5l.52-.59c.14-.17.16-.34.09-.52l-.71-1.73c-.13-.28-.29-.31-.55-.29l-.61.04Z"
          fill="currentColor"
        />
      </svg>
    </a>
  );
}

function Conteudo({ ficha }: { ficha: EscolaFicha }) {
  const passo = proximoPasso(ficha, true);
  if (passo === "praca")
    return (
      <PracaDaEscola key={ficha.usuario} ficha={ficha as EscolaFicha & { casa: EscolaCasa }} />
    );
  if (passo === "la-fora")
    return (
      <>
        <header className="ct-escola-topo">
          <p className="escola-kicker">DO LADO DE FORA DO CASTELO</p>
          <h2 className="escola-titulo">A sua carta chegou</h2>
        </header>
        <LadoDeFora ficha={ficha} />
      </>
    );
  if (passo === "carta")
    return (
      <Chamada
        kicker="A SUA CARTA ESTÁ ABERTA"
        titulo="Falta pouco para entrar"
        texto="A xícara ainda vai ler a borra do seu café, escolher a sua casa e ouvir o seu primeiro juramento."
      >
        <Link className="portao-botao" to="/carta">
          <span className="portao-botao-titulo">
            Continuar a carta <ArrowRight size={18} aria-hidden="true" />
          </span>
        </Link>
      </Chamada>
    );
  return (
    <Chamada
      kicker="ESCOLA UNIDUNEDEV"
      titulo="Monte o seu avatarzinho"
      texto="É com ele que a turma vai te ver na Praça do castelo. Depois, a sua carta de 2027 espera na porta."
    >
      <Link className="portao-botao" to="/avatarzinho">
        <span className="portao-botao-titulo">
          Montar o meu avatarzinho <ArrowRight size={18} aria-hidden="true" />
        </span>
      </Link>
    </Chamada>
  );
}

function Chamada({
  kicker,
  titulo,
  texto,
  children,
}: {
  kicker: string;
  titulo: string;
  texto: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="ct-escola-chamada">
      <span className="ct-escola-passaro" aria-hidden="true">
        <PassaroDePapel comCarta largura={84} />
      </span>
      <div>
        <p className="escola-kicker">{kicker}</p>
        <h2 className="escola-titulo">{titulo}</h2>
        <p className="ct-escola-texto">{texto}</p>
        {children && <div className="ct-escola-acao">{children}</div>}
      </div>
    </div>
  );
}
