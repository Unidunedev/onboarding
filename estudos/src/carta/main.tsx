import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { ArrowLeft, ArrowRight, Github } from "lucide-react";

import { useFicha } from "@/escola/api";
import { FluxoDaCarta, type FimDaCarta } from "@/escola/carta-fluxo";
import { AvisoDoLogin, Carregando, Palco } from "@/escola/comum";
import { EscolhaDoAvatarzinho } from "@/escola/escolha-do-avatarzinho";
import { entrarComGithub } from "@/lib/conta/conta";
import type { EscolaFicha } from "@/lib/database.types";
import { ONBOARDING_URL } from "../catalogo";
import "@/styles-escola.css";
import "./carta.css";

/**
 * A carta de 2027 dentro do Café. Quem já entrou com o GitHub aqui não precisa entrar
 * de novo na comunidade para abrir a carta: abre o envelope, a xícara revela a casa, faz
 * o juramento e monta o avatarzinho, tudo no Café. Só a Praça fica na comunidade.
 *
 * É uma página à parte (carta.html) porque usa o visual noturno da comunidade, que
 * mexe em cores e fontes do site inteiro e não pode vazar para o resto do Café.
 */
const COMUNIDADE = import.meta.env.DEV ? "http://localhost:5173" : ONBOARDING_URL;
const PRACA = COMUNIDADE + "/jornada#escola";

type Etapa = "carta" | "avatarzinho" | "pronto";

function etapaInicial(ficha: EscolaFicha): Etapa {
  if (ficha.juramento && !ficha.avatarzinho) return "avatarzinho";
  if (ficha.juramento && ficha.avatarzinho) return "pronto";
  return "carta";
}

function PaginaDaCarta() {
  const estado = useFicha();
  return (
    <>
      <nav className="carta-cafe-topo" aria-label="Voltar">
        <a href="/#meu-cantinho">
          <ArrowLeft size={16} aria-hidden="true" /> Voltar ao Café
        </a>
      </nav>
      <Palco
        className={`carta-cafe-palco ${estado.fase === "dentro" ? "escola-palco--carta" : "escola-palco--centro"}`}
        rotulo="A carta de 2027"
      >
        {estado.fase === "fora" || estado.fase === "indisponivel" ? (
          <div className="escola-aviso escola-aviso--cartao">
            <h1>Esta carta tem nome</h1>
            <p>Entre com o GitHub para abrir a sua carta da Turma de 2027.</p>
            <button
              type="button"
              className="portao-botao portao-botao--contorno"
              onClick={() => void entrarComGithub(window.location.pathname)}
            >
              <Github size={20} aria-hidden="true" /> Entrar com GitHub
            </button>
            <AvisoDoLogin />
          </div>
        ) : estado.fase === "erro" ? (
          <div className="escola-aviso escola-aviso--cartao" role="alert">
            <h1>O castelo não respondeu</h1>
            <p>
              {estado.mensagem.includes("fetch")
                ? "A conexão deu uma pausa. Tente de novo."
                : estado.mensagem}
            </p>
          </div>
        ) : estado.fase === "carregando" ? (
          <Carregando texto="O passarinho está chegando…" />
        ) : (
          <Caminho ficha={estado.ficha} atualizar={estado.atualizar} />
        )}
      </Palco>
    </>
  );
}

function Caminho({
  ficha,
  atualizar,
}: {
  ficha: EscolaFicha;
  atualizar: (f: EscolaFicha) => void;
}) {
  const [etapa, setEtapa] = useState<Etapa>(() => etapaInicial(ficha));
  const ir = (e: Etapa) => {
    setEtapa(e);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  // Depois da estrela: quem ainda não tem avatarzinho monta aqui mesmo, no Café.
  const fim: FimDaCarta = ficha.avatarzinho
    ? { texto: "Entrar no castelo", aoClicar: () => window.location.assign(PRACA) }
    : { texto: "Montar o meu avatarzinho", aoClicar: () => ir("avatarzinho") };

  if (etapa === "avatarzinho")
    return (
      <section className="carta-cafe-avatar">
        <EscolhaDoAvatarzinho ficha={ficha} aoSalvar={() => ir("pronto")} />
      </section>
    );

  if (etapa === "pronto")
    return (
      <div className="escola-aviso escola-aviso--cartao carta-cafe-pronto">
        <p className="escola-kicker">TUDO PRONTO</p>
        <h1>A sua vaga na Turma de 2027 está garantida.</h1>
        <p>
          A casa, o juramento e o avatarzinho já estão no seu perfil, no Café e na comunidade. A
          Praça, onde a turma se encontra, fica no castelo.
        </p>
        <a className="portao-botao" href={PRACA}>
          <span className="portao-botao-titulo">
            Ir para a Praça <ArrowRight size={18} aria-hidden="true" />
          </span>
          <span className="portao-botao-sub">
            Na comunidade, é só entrar com o GitHub de novo, se ele pedir.
          </span>
        </a>
        <a className="portao-link" href="/#meu-cantinho">
          Voltar ao Café
        </a>
      </div>
    );

  return <FluxoDaCarta ficha={ficha} atualizar={atualizar} fim={fim} />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PaginaDaCarta />
  </StrictMode>,
);
