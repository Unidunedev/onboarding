import { useEffect, useRef, useState, type FormEvent } from "react";
import { MessageCircle, Minus } from "lucide-react";

import { useConversa } from "./api";
import { nomeDe } from "./comum";
import { tomDe } from "./falas";

/**
 * A conversa ao vivo de uma sala (o portão ou a Praça).
 * Com `minimizavel` (no celular), vira um botão redondo no canto: as mensagens
 * novas aparecem como um número, e a conversa só abre quando a pessoa toca.
 */
export function Conversa({
  sala,
  titulo,
  subtitulo,
  meuGithub,
  avisos = [],
  minimizavel = false,
  conversa: deFora,
}: {
  sala: "portao" | "praca";
  titulo: string;
  subtitulo: string;
  meuGithub: string | null;
  /** Linhas do castelo no meio da conversa (ex.: "Bia entrou para a Casa Pair"). */
  avisos?: string[];
  minimizavel?: boolean;
  /** A conversa já aberta por quem desenha a cena (para as falas em cima das cabeças). */
  conversa?: ReturnType<typeof useConversa>;
}) {
  const propria = useConversa(sala, !!meuGithub && !deFora);
  const conversa = deFora ?? propria;
  const [aberta, setAberta] = useState(false);
  // O que já estava na conversa quando a pessoa chegou não conta como novidade.
  const [vistas, setVistas] = useState<number | null>(null);
  const deOutros = conversa.mensagens.filter((m) => m.github !== meuGithub).length;
  useEffect(() => {
    if ((vistas === null && conversa.carregou) || aberta || !minimizavel) setVistas(deOutros);
  }, [conversa.carregou, deOutros, aberta, minimizavel, vistas]);
  const novas = Math.max(0, deOutros - (vistas ?? deOutros));

  if (!minimizavel) return <Painel {...{ sala, titulo, subtitulo, meuGithub, avisos, conversa }} />;
  return (
    <>
      {!aberta && (
        <button
          type="button"
          className="conversa-bolinha"
          onClick={() => setAberta(true)}
          aria-label={
            novas > 0 ? `${titulo}: ${novas} mensagens novas` : `Abrir a ${titulo.toLowerCase()}`
          }
        >
          <MessageCircle size={24} aria-hidden="true" />
          {novas > 0 && (
            <span className="conversa-contador" aria-hidden="true">
              {novas > 9 ? "9+" : novas}
            </span>
          )}
        </button>
      )}
      {aberta && (
        <div className="conversa-folha" role="dialog" aria-label={titulo}>
          <button
            type="button"
            className="conversa-minimizar"
            onClick={() => setAberta(false)}
            aria-label="Minimizar a conversa"
          >
            <Minus size={18} aria-hidden="true" />
          </button>
          <Painel {...{ sala, titulo, subtitulo, meuGithub, avisos, conversa }} focar />
        </div>
      )}
    </>
  );
}

function Painel({
  sala,
  titulo,
  subtitulo,
  meuGithub,
  avisos,
  conversa,
  focar = false,
}: {
  sala: "portao" | "praca";
  titulo: string;
  subtitulo: string;
  meuGithub: string | null;
  avisos: string[];
  conversa: ReturnType<typeof useConversa>;
  focar?: boolean;
}) {
  const { mensagens, enviar, erro } = conversa;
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
            <b style={{ color: tomDe(m.github).nome }}>{nomeDe(m.github)}</b> {m.texto}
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
          autoFocus={focar}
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
