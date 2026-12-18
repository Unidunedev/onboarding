import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, X } from "lucide-react";

import { hojeEmSaoPaulo } from "@/lib/fermento";
import { pedirSeletorDeAmbientes } from "../cantinho/pedir-seletor";
import { chaveDaFaixa, faseDoFimDeAno } from "./fase";

function jaFechou(chave: string) {
  try {
    return localStorage.getItem(chave) === "1";
  } catch {
    return false;
  }
}

/** Uma faixa discreta acima do cabeçalho, só no fim de ano. */
export function FaixaDeFimDeAno() {
  const [fase] = useState(() => faseDoFimDeAno(hojeEmSaoPaulo()));
  const [fechada, setFechada] = useState(() => (fase ? jaFechou(chaveDaFaixa(fase)) : true));
  if (!fase || fechada) return null;

  function fechar() {
    if (!fase) return;
    setFechada(true);
    try {
      localStorage.setItem(chaveDaFaixa(fase), "1");
    } catch {
      // Sem armazenamento: some só nesta visita.
    }
  }

  return (
    <aside className={`faixa-fim-de-ano faixa-fim-de-ano--${fase.tipo}`} aria-label="Fim de ano">
      {fase.tipo === "festas" ? (
        <Link to="/" className="faixa-fim-de-ano-link" onClick={pedirSeletorDeAmbientes}>
          <span aria-hidden="true">✨</span>
          <strong>Boas festas!</strong>
          <span className="faixa-fim-de-ano-texto">Estude num ambiente especial</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      ) : (
        <Link to="/encomenda" className="faixa-fim-de-ano-link">
          <span aria-hidden="true">🥂</span>
          <strong>Feliz {fase.ano}!</strong>
          <span className="faixa-fim-de-ano-texto">Encomende o bolo do seu ano novo</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      )}
      <button
        type="button"
        className="faixa-fim-de-ano-fechar"
        aria-label="Fechar aviso"
        onClick={fechar}
      >
        <X size={14} />
      </button>
    </aside>
  );
}
