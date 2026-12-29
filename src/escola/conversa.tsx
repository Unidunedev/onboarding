import { useEffect, useRef, useState, type FormEvent } from "react";

import { useConversa } from "./api";
import { nomeDe } from "./comum";

/** A conversa ao vivo de uma sala (o portão ou a Praça). */
export function Conversa({
  sala,
  titulo,
  subtitulo,
  meuGithub,
  avisos = [],
}: {
  sala: "portao" | "praca";
  titulo: string;
  subtitulo: string;
  meuGithub: string | null;
  /** Linhas do castelo no meio da conversa (ex.: "Bia entrou para a Casa Pair"). */
  avisos?: string[];
}) {
  const { mensagens, enviar, erro } = useConversa(sala, !!meuGithub);
  const [rascunho, setRascunho] = useState("");
  const [enviando, setEnviando] = useState(false);
  const lista = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = lista.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [mensagens.length]);

  const mandar = async (evento: FormEvent) => {
    evento.preventDefault();
    if (!rascunho.trim() || enviando) return;
    setEnviando(true);
    if (await enviar(rascunho)) setRascunho("");
    setEnviando(false);
  };

  return (
    <section className="conversa" aria-label={titulo}>
      <p className="escola-kicker">{sala === "portao" ? "DO LADO DE FORA" : "NA PRAÇA"}</p>
      <h2 className="conversa-titulo">{titulo}</h2>
      <p className="conversa-sub">{subtitulo}</p>
      <div className="conversa-lista" ref={lista} aria-live="polite">
        {avisos.map((a) => (
          <p key={a} className="conversa-aviso">
            {a}
          </p>
        ))}
        {mensagens.length === 0 && avisos.length === 0 && (
          <p className="conversa-vazia">Ninguém falou nada ainda. Que tal um oi?</p>
        )}
        {mensagens.map((m) => (
          <p
            key={m.id}
            className={`conversa-msg ${m.github === meuGithub ? "conversa-msg--minha" : ""}`}
          >
            <b>{nomeDe(m.github)}</b> {m.texto}
          </p>
        ))}
      </div>
      <form className="conversa-form" onSubmit={(e) => void mandar(e)}>
        <label className="sr-only" htmlFor={`conversa-${sala}`}>
          Mensagem
        </label>
        <input
          id={`conversa-${sala}`}
          value={rascunho}
          maxLength={280}
          placeholder={meuGithub ? "Fala com quem está aqui…" : "Entre com o GitHub para conversar"}
          disabled={!meuGithub}
          onChange={(e) => setRascunho(e.target.value)}
        />
        <button type="submit" disabled={!meuGithub || enviando || !rascunho.trim()}>
          Enviar
        </button>
      </form>
      {erro && (
        <p className="portao-erro" role="alert">
          {erro}
        </p>
      )}
    </section>
  );
}
