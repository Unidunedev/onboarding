import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, BookOpen } from "lucide-react";

import type { EscolaDupla, EscolaFicha } from "@/lib/database.types";
import type { Turma } from "./api";
import { CARTOES_DA_ESCOLA } from "./arte-da-escola";
import { Avatarzinho } from "./avatarzinhos";
import { nomeDe, rostoDe } from "./comum";
import { ladosDaDupla, useConversaDaDupla, type useEstudoEmDupla } from "./estudo-em-dupla";
import { aparenciaDe } from "./vestuario";

type Estudo = ReturnType<typeof useEstudoEmDupla>;

export function ConviteDeEstudo({
  dupla,
  usuario,
  estudo,
}: {
  dupla: EscolaDupla;
  usuario: string;
  estudo: Estudo;
}) {
  const { colega, aceitou, colegaAceitou } = ladosDaDupla(dupla, usuario);
  return (
    <section
      className="praca-recado praca-convite-estudo"
      aria-label="Convite para estudar em dupla"
    >
      <h3>
        <BookOpen size={17} aria-hidden="true" /> Estudar com {nomeDe(colega)}
      </h3>
      <p>
        {aceitou
          ? `Você confirmou. Aguardando ${nomeDe(colega)}.`
          : "A sala abre assim que os dois aceitarem."}
      </p>
      {!aceitou && colegaAceitou && <p>{nomeDe(colega)} já confirmou.</p>}
      <div className="praca-convite-acoes">
        {!aceitou && (
          <button
            type="button"
            disabled={estudo.enviando}
            onClick={() => void estudo.responder(dupla.id, "aceitar")}
          >
            Aceitar estudar juntos
          </button>
        )}
        <button
          type="button"
          disabled={estudo.enviando}
          onClick={() => void estudo.responder(dupla.id, "recusar")}
        >
          {aceitou ? "Cancelar convite" : "Agora não"}
        </button>
      </div>
      {estudo.erro && <p role="alert">{estudo.erro}</p>}
    </section>
  );
}

export function SalaDeEstudo({
  dupla,
  ficha,
  turma,
  estudo,
  onVoltar,
}: {
  dupla: EscolaDupla;
  ficha: EscolaFicha;
  turma: Turma | null;
  estudo: Estudo;
  onVoltar: () => void;
}) {
  const { colega, colegaSaiu } = ladosDaDupla(dupla, ficha.usuario);
  const conversa = useConversaDaDupla(dupla.id);
  const [rascunho, setRascunho] = useState("");
  const [enviando, setEnviando] = useState(false);
  const titulo = useId();
  const input = useId();
  const cabecalho = useRef<HTMLHeadingElement>(null);
  const lista = useRef<HTMLDivElement>(null);
  const ultimoId = conversa.mensagens.at(-1)?.id;
  useEffect(() => {
    cabecalho.current?.focus();
  }, []);
  useEffect(() => {
    if (lista.current) lista.current.scrollTop = lista.current.scrollHeight;
  }, [ultimoId]);

  const mandar = async (evento: FormEvent) => {
    evento.preventDefault();
    if (!rascunho.trim() || enviando || estudo.enviando) return;
    setEnviando(true);
    if (await conversa.enviar(rascunho.trim())) setRascunho("");
    setEnviando(false);
  };

  const pessoas = [dupla.autor_github, dupla.convidado_github];
  return (
    <section className="sala-de-estudo" aria-labelledby={titulo}>
      <header className="sala-de-estudo-topo">
        <div className="sala-de-estudo-identidade">
          <img src={CARTOES_DA_ESCOLA.salaDeEstudo} alt="" decoding="async" />
          <div>
            <p className="escola-kicker">Você e {nomeDe(colega)}</p>
            <h2 id={titulo} ref={cabecalho} tabIndex={-1}>
              Sala de estudo
            </h2>
          </div>
        </div>
        <button
          type="button"
          className="sala-de-estudo-voltar"
          onClick={onVoltar}
          disabled={estudo.enviando}
        >
          <ArrowLeft size={16} aria-hidden="true" /> Voltar à Praça
        </button>
      </header>
      {estudo.erro && (
        <p className="portao-erro" role="alert">
          {estudo.erro}
        </p>
      )}
      <div className="sala-de-estudo-grade">
        <div className="sala-de-estudo-cena" aria-label="Personagens na sala de estudo">
          {pessoas.map((github) => {
            const souEu = github === ficha.github;
            const aluno = souEu ? ficha : turma?.find((item) => item.github === github);
            return (
              <figure key={github} className="sala-de-estudo-aluno" hidden={!souEu && colegaSaiu}>
                <figcaption>
                  {nomeDe(github)}
                  {souEu && " (você)"}
                </figcaption>
                <Avatarzinho
                  aparencia={aluno ? aparenciaDe(aluno) : null}
                  rosto={rostoDe(github)}
                  altura={245}
                  casa={aluno?.casa ?? null}
                />
              </figure>
            );
          })}
        </div>
        <section className="conversa sala-de-estudo-conversa" aria-label="Conversa da dupla">
          <h3 className="conversa-titulo">Conversa da dupla</h3>
          {colegaSaiu && (
            <p className="conversa-sub" role="status">
              {nomeDe(colega)} voltou à Praça.
            </p>
          )}
          <div className="conversa-lista" role="log" ref={lista} aria-label="Mensagens da dupla">
            {conversa.mensagens.map((m) => (
              <p className="conversa-msg" key={m.id}>
                <b>{nomeDe(m.github)}</b> {m.texto}
              </p>
            ))}
          </div>
          {!colegaSaiu && (
            <form className="conversa-form" onSubmit={(evento) => void mandar(evento)}>
              <label htmlFor={input} className="sr-only">
                Mensagem na sala de estudo
              </label>
              <input
                id={input}
                placeholder="Mensagem para a dupla…"
                value={rascunho}
                maxLength={280}
                onChange={(e) => setRascunho(e.target.value)}
              />
              <button type="submit" disabled={!rascunho.trim() || enviando || estudo.enviando}>
                Enviar
              </button>
            </form>
          )}
          {conversa.erro && (
            <p className="portao-erro" role="alert">
              {conversa.erro}
            </p>
          )}
        </section>
      </div>
    </section>
  );
}
