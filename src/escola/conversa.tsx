import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, History, MessageCircle, Minus } from "lucide-react";

import { carregarHistoricoDaPraca, useConversa, type Mensagem } from "./api";
import { nomeDe } from "./comum";
import { useInicioDoDiaDaPraca } from "./dia-da-praca";
import { tomDe } from "./falas";
import type { RecadoNaConversa } from "./recados-da-praca";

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
  recados = [],
  minimizavel = false,
  conversa: deFora,
}: {
  sala: "portao" | "praca";
  titulo: string;
  subtitulo: string;
  meuGithub: string | null;
  /** Linhas do castelo no meio da conversa (ex.: "Bia entrou para a Casa Pair"). */
  avisos?: string[];
  /** Recados mostrados aos participantes da interação nesta visita à Praça. */
  recados?: readonly RecadoNaConversa[];
  minimizavel?: boolean;
  /** A conversa já aberta por quem desenha a cena (para as falas em cima das cabeças). */
  conversa?: ReturnType<typeof useConversa>;
}) {
  const propria = useConversa(sala, !!meuGithub && !deFora);
  const conversa = deFora ?? propria;
  const inicioDoDia = useInicioDoDiaDaPraca(sala === "praca");
  const inicioMs = Date.parse(inicioDoDia);
  const mensagens =
    sala === "praca"
      ? conversa.mensagens.filter((m) => Date.parse(m.criada_em) >= inicioMs)
      : conversa.mensagens;
  const recadosDeHoje = recados.filter((recado) => recado.instante >= inicioMs);
  const [aberta, setAberta] = useState(false);
  // O que já estava na conversa quando a pessoa chegou não conta como novidade.
  const [vistaAte, setVistaAte] = useState<number | null>(null);
  const [recadoVistoAte, setRecadoVistoAte] = useState(0);
  const ultimoId = mensagens.reduce((maior, m) => Math.max(maior, m.id), 0);
  const ultimoRecado = recadosDeHoje.at(-1)?.id ?? 0;
  useEffect(() => {
    if ((vistaAte === null && conversa.carregou) || aberta) setVistaAte(ultimoId);
    if (aberta) setRecadoVistoAte(ultimoRecado);
  }, [conversa.carregou, ultimoId, ultimoRecado, aberta, vistaAte]);
  const novasMensagens =
    vistaAte === null
      ? 0
      : mensagens.filter((m) => m.github !== meuGithub && m.id > vistaAte).length;
  const novosRecados = recadosDeHoje.filter(
    (recado) => recado.recebido && recado.id > recadoVistoAte,
  ).length;
  const novas = novasMensagens + novosRecados;
  const painel = {
    sala,
    titulo,
    subtitulo,
    meuGithub,
    avisos,
    conversa,
    mensagens,
    recados: recadosDeHoje,
    inicioDoDia,
  };

  if (!minimizavel) return <Painel {...painel} />;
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
          <Painel {...painel} focar />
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
  mensagens,
  recados,
  inicioDoDia,
  focar = false,
}: {
  sala: "portao" | "praca";
  titulo: string;
  subtitulo: string;
  meuGithub: string | null;
  avisos: string[];
  conversa: ReturnType<typeof useConversa>;
  mensagens: Mensagem[];
  recados: RecadoNaConversa[];
  inicioDoDia: string;
  focar?: boolean;
}) {
  const { enviar, erro } = conversa;
  const [rascunho, setRascunho] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [mostraHistorico, setMostraHistorico] = useState(false);
  const mensagemId = useId();
  const lista = useRef<HTMLDivElement>(null);
  const ultimaMensagem = mensagens.at(-1)?.id;
  const ultimoRecado = recados.at(-1)?.id;
  const linhas = [
    ...mensagens.map((m) => ({
      instante: Date.parse(m.criada_em),
      item: <LinhaDaConversa key={`mensagem-${m.id}`} mensagem={m} meuGithub={meuGithub} />,
    })),
    ...recados.map((recado) => ({
      instante: recado.instante,
      item: (
        <p key={`recado-${recado.id}`} className="conversa-aviso conversa-recado">
          {recado.texto}
        </p>
      ),
    })),
  ].sort((a, b) => a.instante - b.instante);
  useEffect(() => {
    const el = lista.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [ultimaMensagem, ultimoRecado, mostraHistorico]);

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
      {sala === "praca" && meuGithub && (
        <div className="conversa-periodo">
          <span>{mostraHistorico ? "Dias anteriores" : "Hoje"}</span>
          <button
            type="button"
            className="conversa-atalho"
            onClick={() => setMostraHistorico(!mostraHistorico)}
          >
            {mostraHistorico ? (
              <ArrowLeft size={14} aria-hidden="true" />
            ) : (
              <History size={14} aria-hidden="true" />
            )}
            {mostraHistorico ? "Voltar para hoje" : "Ver dias anteriores"}
          </button>
        </div>
      )}
      {mostraHistorico ? (
        <HistoricoDaPraca key={inicioDoDia} inicioDoDia={inicioDoDia} meuGithub={meuGithub} />
      ) : (
        <>
          <div className="conversa-lista" ref={lista} aria-live="polite">
            {avisos.map((a) => (
              <p key={a} className="conversa-aviso">
                {a}
              </p>
            ))}
            {linhas.length === 0 && avisos.length === 0 && (
              <p className="conversa-vazia">
                {sala === "praca"
                  ? "Ninguém falou por aqui hoje. Que tal um oi?"
                  : "Ninguém falou nada ainda. Que tal um oi?"}
              </p>
            )}
            {linhas.map(({ item }) => item)}
          </div>
          <form className="conversa-form" onSubmit={(e) => void mandar(e)}>
            <label className="sr-only" htmlFor={mensagemId}>
              Mensagem
            </label>
            <input
              id={mensagemId}
              value={rascunho}
              maxLength={280}
              autoFocus={focar}
              placeholder={
                meuGithub ? "Fala com quem está aqui…" : "Entre com o GitHub para conversar"
              }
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
        </>
      )}
    </section>
  );
}

const DATA_DO_HISTORICO = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function LinhaDaConversa({
  mensagem,
  meuGithub,
  mostrarData = false,
}: {
  mensagem: Mensagem;
  meuGithub: string | null;
  mostrarData?: boolean;
}) {
  return (
    <p className={`conversa-msg ${mensagem.github === meuGithub ? "conversa-msg--minha" : ""}`}>
      {mostrarData && (
        <time dateTime={mensagem.criada_em}>
          {DATA_DO_HISTORICO.format(new Date(mensagem.criada_em))}
        </time>
      )}
      <b style={{ color: tomDe(mensagem.github).nome }}>{nomeDe(mensagem.github)}</b>{" "}
      {mensagem.texto}
    </p>
  );
}

function HistoricoDaPraca({
  inicioDoDia,
  meuGithub,
}: {
  inicioDoDia: string;
  meuGithub: string | null;
}) {
  const [pedido, setPedido] = useState<{ antes: number | null }>({ antes: null });
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [proximo, setProximo] = useState<number | null>(null);
  const [estado, setEstado] = useState<"carregando" | "pronto" | "erro">("carregando");
  useEffect(() => {
    const abort = new AbortController();
    void carregarHistoricoDaPraca(inicioDoDia, pedido.antes, abort.signal)
      .then((pagina) => {
        if (abort.signal.aborted) return;
        setMensagens((atuais) => [...pagina.mensagens, ...atuais]);
        setProximo(pagina.proximo);
        setEstado("pronto");
      })
      .catch(() => {
        if (!abort.signal.aborted) setEstado("erro");
      });
    return () => abort.abort();
  }, [inicioDoDia, pedido]);

  const carregar = (antes: number | null) => {
    setEstado("carregando");
    setPedido({ antes });
  };

  return (
    <div className="conversa-lista conversa-historico">
      {estado === "carregando" && (
        <p className="conversa-vazia" role="status">
          Carregando mensagens…
        </p>
      )}
      {estado === "erro" && (
        <div>
          <p role="alert">Não deu para carregar as mensagens anteriores.</p>
          <button type="button" className="conversa-atalho" onClick={() => carregar(pedido.antes)}>
            Tentar de novo
          </button>
        </div>
      )}
      {estado === "pronto" &&
        (mensagens.length === 0 ? (
          <p className="conversa-vazia">Ainda não há mensagens de dias anteriores.</p>
        ) : (
          proximo !== null && (
            <button type="button" className="conversa-atalho" onClick={() => carregar(proximo)}>
              Ver mensagens mais antigas
            </button>
          )
        ))}
      {mensagens.map((m) => (
        <LinhaDaConversa key={m.id} mensagem={m} meuGithub={meuGithub} mostrarData />
      ))}
    </div>
  );
}
