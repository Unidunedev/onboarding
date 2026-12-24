import { Link, useLocation } from "@tanstack/react-router";
import { ArrowUpRight, Github, Heart, Languages } from "lucide-react";
import { Logo } from "@/components/logo";
import { LuzesDeNatal } from "@/components/luzes-de-natal";
import { MiniPlayer } from "./mini-player";
import { Pomodoro } from "./pomodoro";
import { CRIADOR, INGLES_URL } from "@/config";
import { ESTUDOS_REPO_URL, ONBOARDING_URL } from "../catalogo";

export function Cabecalho() {
  const naHome = useLocation({ select: (location) => location.pathname === "/" });

  return (
    <header className={naHome ? "cabecalho cabecalho--home" : "cabecalho"}>
      <Link to="/" className="cabecalho-marca" aria-label="Estudos Unidunedev, início">
        <Logo size={36} />
        <span className="cabecalho-selo">estudos</span>
      </Link>
      <div className="cabecalho-ferramentas" role="group" aria-label="Ferramentas de estudo">
        <Pomodoro />
        <MiniPlayer compacto />
      </div>
      <nav className="cabecalho-nav" aria-label="Navegação principal">
        <Link to="/" activeOptions={{ exact: true }} className="nav-inicio">
          Cardápio
        </Link>
        <a href={ESTUDOS_REPO_URL} target="_blank" rel="noreferrer">
          <Github size={15} /> <span>Desafios</span>
        </a>
        <a href={INGLES_URL} target="_blank" rel="noreferrer" className="nav-ingles">
          <Languages size={15} /> <span>Inglês</span> <ArrowUpRight size={13} />
        </a>
        <a href={ONBOARDING_URL} target="_blank" rel="noreferrer" className="nav-comunidade">
          Comunidade <ArrowUpRight size={13} />
        </a>
      </nav>
      <LuzesDeNatal />
    </header>
  );
}

export function Rodape() {
  return (
    <footer className="rodape">
      <span>
        Criado por{" "}
        <a className="rodape-criador" href={CRIADOR.url} target="_blank" rel="noreferrer">
          @{CRIADOR.github}
        </a>{" "}
        com café, código e vontade de ensinar.
      </span>
      <span>
        Achou um erro ou quer escrever uma aula? Abra um PR no{" "}
        <a href="https://github.com/unidunedev/onboarding" target="_blank" rel="noreferrer">
          repositório
        </a>{" "}
        <Heart size={12} />
      </span>
    </footer>
  );
}
