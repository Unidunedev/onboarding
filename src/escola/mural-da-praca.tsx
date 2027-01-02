import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ScrollText, X } from "lucide-react";

import type { EscolaCasa } from "@/lib/database.types";
import type { Placar } from "./api";
import { CARTOES_DA_ESCOLA } from "./arte-da-escola";
import { Brasao, MedalhaoDaCasa } from "./brasao";
import { CASAS, ORDEM_DAS_CASAS } from "./casas";

type MissaoDaCasa = {
  id: string;
  tipo: "Projeto" | "Tarefa";
  titulo: string;
  resumo: string;
  prazo?: string;
  link?: string;
};

/** Aqui entram as missões publicadas para a turma de 2027. */
const MISSOES_DAS_CASAS: Record<EscolaCasa, readonly MissaoDaCasa[]> = {
  deploy: [],
  pair: [],
  forca: [],
  recursao: [],
};

export function MuralDaPraca({
  minhaCasa,
  placar,
  onFechar,
}: {
  minhaCasa: EscolaCasa;
  placar: Placar | null;
  onFechar: () => void;
}) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [secao, setSecao] = useState<"missoes" | "avisos">("missoes");
  const [casa, setCasa] = useState(minhaCasa);
  const missoes = MISSOES_DAS_CASAS[casa];
  const casaAtual = CASAS[casa];
  useEffect(() => {
    const mural = dialogo.current;
    if (mural && !mural.open) mural.showModal();
  }, []);

  return (
    <dialog
      ref={dialogo}
      className="praca-mural-carta"
      aria-labelledby="praca-mural-titulo"
      onClose={onFechar}
    >
      <header className="praca-mural-cabecalho">
        <div>
          <p className="praca-mural-kicker">Escola UniduneDev · 2027</p>
          <h2 id="praca-mural-titulo">Quadro das Casas</h2>
        </div>
        <button
          type="button"
          className="praca-mural-fechar"
          onClick={() => dialogo.current?.close()}
          aria-label="Fechar o Quadro das Casas"
        >
          <X size={21} aria-hidden="true" />
        </button>
      </header>

      <div className="praca-mural-abas" role="group" aria-label="Seções do quadro">
        <button
          type="button"
          aria-pressed={secao === "missoes"}
          onClick={() => setSecao("missoes")}
        >
          <img src={CARTOES_DA_ESCOLA.missoes} alt="" decoding="async" />
          <span>Missões</span>
        </button>
        <button type="button" aria-pressed={secao === "avisos"} onClick={() => setSecao("avisos")}>
          <img src={CARTOES_DA_ESCOLA.avisos} alt="" decoding="async" />
          <span>Avisos</span>
        </button>
      </div>

      {secao === "missoes" ? (
        <>
          <div className="praca-mural-filtros" role="group" aria-label="Escolher uma casa">
            {ORDEM_DAS_CASAS.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={casa === id}
                aria-label={id === minhaCasa ? `${CASAS[id].curto} (sua casa)` : undefined}
                onClick={() => setCasa(id)}
                style={{ "--casa-cor": CASAS[id].cor } as CSSProperties}
              >
                <MedalhaoDaCasa casa={id} largura={76} />
                <span>{CASAS[id].curto}</span>
                {id === minhaCasa && <small>Sua casa</small>}
              </button>
            ))}
          </div>

          <div className="praca-mural-paineis">
            <section className="praca-mural-pergaminho" aria-labelledby="praca-mural-casa">
              <div className="praca-mural-pergaminho-topo">
                <MedalhaoDaCasa casa={casa} largura={42} />
                <div>
                  <h3 id="praca-mural-casa">{casaAtual.nome}</h3>
                  <p className="praca-mural-lema">{casaAtual.lema}</p>
                </div>
              </div>
              {missoes.length ? (
                <ul className="praca-mural-lista">
                  {missoes.map((missao) => (
                    <li key={missao.id}>
                      <p className="praca-mural-kicker">{missao.tipo}</p>
                      <h4>{missao.titulo}</h4>
                      <p>{missao.resumo}</p>
                      {missao.prazo && <p>{missao.prazo}</p>}
                      {missao.link && <a href={missao.link}>Ver missão</a>}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="praca-mural-vazio">
                  <ScrollText size={21} aria-hidden="true" />
                  <div>
                    <p>
                      <strong>Nenhuma missão publicada.</strong>
                    </p>
                    <p>As primeiras tarefas e projetos em equipe vão aparecer aqui.</p>
                  </div>
                </div>
              )}
            </section>

            <aside className="praca-mural-reconhecimento" aria-label="Proposta de reconhecimento">
              <img
                className="praca-mural-trofeu"
                src={CARTOES_DA_ESCOLA.tacaDasCasas}
                alt=""
                decoding="async"
              />
              <div>
                <h3>Taça das Casas</h3>
                <p>
                  A proposta é homenagear a casa vencedora no mural e dar destaque ao projeto da
                  equipe. O formato ainda está em definição.
                </p>
              </div>
            </aside>
          </div>
        </>
      ) : (
        <section
          className="praca-mural-pergaminho praca-mural-avisos"
          aria-labelledby="praca-mural-aviso"
        >
          <h3 id="praca-mural-aviso">A carta de 2027 chegou para todos</h3>
          <p>
            Já são <b>{placar?.juramentos ?? "…"} juramentos</b> feitos e {placar?.com_casa ?? "…"}{" "}
            alunos com casa escolhida pela Xícara. Quem ainda vai abrir a carta está do lado de fora
            do castelo.
          </p>
          <h4>Alunos por casa</h4>
          <ul className="praca-mural-casas">
            {ORDEM_DAS_CASAS.map((id) => (
              <li key={id}>
                <Brasao casa={id} largura={25} />
                <b>{CASAS[id].curto}</b> {placar?.casas[id] ?? "…"}
              </li>
            ))}
          </ul>
        </section>
      )}
    </dialog>
  );
}
