import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Github, LoaderCircle } from "lucide-react";

import { entrarComGithub } from "@/lib/conta/conta";
import { buscarMembro } from "@/lib/identidade";
import { readDraft, readSavedPassport } from "@/lib/draft";
import { CeuEstrelado } from "./cenario";

/** O palco noturno das telas da Escola: ocupa a largura toda, com o céu estrelado. */
export function Palco({
  children,
  className = "",
  rotulo,
}: {
  children: ReactNode;
  className?: string;
  rotulo?: string;
}) {
  return (
    <main className={`escola-palco ${className}`} aria-label={rotulo}>
      <CeuEstrelado />
      {children}
    </main>
  );
}

export function Carregando({ texto = "Abrindo o portão…" }: { texto?: string }) {
  return (
    <div className="escola-aviso" role="status">
      <LoaderCircle className="animate-spin" size={22} aria-hidden="true" />
      <p>{texto}</p>
    </div>
  );
}

/** Para quem chegou sem login: a Escola é ligada ao GitHub. */
export function PrecisaEntrar({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className="escola-aviso escola-aviso--cartao">
      <h1>{titulo}</h1>
      <p>{texto}</p>
      <button
        type="button"
        className="portao-botao portao-botao--contorno"
        onClick={() => void entrarComGithub()}
      >
        <Github size={20} aria-hidden="true" /> Entrar com GitHub
      </button>
      <Link to="/" className="portao-link">
        Voltar para o portão
      </Link>
    </div>
  );
}

/** O botão de entrar com o GitHub, voltando para o Meu cantinho. */
export function EntrarComGithub() {
  return (
    <button
      type="button"
      className="portao-botao portao-botao--contorno"
      onClick={() => void entrarComGithub("/entrar")}
    >
      <Github size={20} aria-hidden="true" /> Entrar com GitHub
    </button>
  );
}

export function AvisoDeErro({ mensagem }: { mensagem: string }) {
  return (
    <div className="escola-aviso escola-aviso--cartao" role="alert">
      <h1>O castelo não respondeu</h1>
      <p>{mensagem.includes("fetch") ? "A conexão deu uma pausa. Tente de novo." : mensagem}</p>
      <Link to="/" className="portao-link">
        Voltar para o portão
      </Link>
    </div>
  );
}

/** O rosto de um aluno: o avatar do mural, senão a foto do GitHub. */
export function rostoDe(github: string): string {
  return (
    avatarDoOnboarding(github) ?? `https://github.com/${encodeURIComponent(github)}.png?size=96`
  );
}

/** O nome que a turma usa (o apelido do onboarding), senão o GitHub. */
export function nomeDe(github: string, nomeDaConta?: string): string {
  const membro = buscarMembro(github);
  if (membro) return membro.nome;
  const passaporte = readSavedPassport();
  if (passaporte?.github === github) return passaporte.nome;
  return nomeDaConta?.split(" ")[0] || github;
}

/** O avatar escolhido no onboarding (mural ou o passaporte salvo neste navegador). */
export function avatarDoOnboarding(github: string): string | null {
  const membro = buscarMembro(github);
  if (membro) return membro.avatar;
  const passaporte = readSavedPassport();
  if (passaporte?.github === github) return passaporte.avatar;
  const rascunho = readDraft().data;
  return rascunho?.github === github && rascunho.avatar ? rascunho.avatar : null;
}
