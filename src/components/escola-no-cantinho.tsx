import { Link } from "@tanstack/react-router";
import { ArrowRight, LoaderCircle } from "lucide-react";

import { proximoPasso, useFicha } from "@/escola/api";
import { PassaroDePapel } from "@/escola/cenario";
import { EntrarComGithub } from "@/escola/comum";
import { LadoDeFora } from "@/escola/lado-de-fora";
import { PracaDaEscola } from "@/escola/praca";
import type { EscolaCasa, EscolaFicha } from "@/lib/database.types";

/**
 * A Escola no Meu cantinho: a Praça para quem já entrou no castelo, o lado de fora
 * para quem ainda não abriu a carta, ou o próximo passo para quem está no caminho.
 */
export function EscolaNoCantinho() {
  const estado = useFicha();
  if (estado.fase === "indisponivel") return null;
  return (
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
