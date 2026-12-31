import { useState } from "react";
import { ArrowRight, Check, LoaderCircle } from "lucide-react";

import { escola } from "./api";
import { Avatarzinho, avatarzinhoDoAvatar } from "./avatarzinhos";
import {
  CABELOS,
  CORES_CABELO,
  CUSTOM_PADRAO,
  DETALHES,
  PELES,
  ROUPAS_CUSTOM,
  pecasValidas,
} from "./boneco-custom";
import {
  AvisoDeErro,
  Carregando,
  Palco,
  PrecisaEntrar,
  avatarDoOnboarding,
  nomeDe,
  rostoDe,
} from "./comum";
import {
  CABECAS,
  ROUPAS,
  aparenciaDe,
  sugestaoDeCabeca,
  useMiniaturaDaCabeca,
  type Aparencia,
  type Cabeca,
} from "./vestuario";
import { useConta } from "@/lib/conta/conta";
import type { EscolaAvatarCustom, EscolaFicha } from "@/lib/database.types";

/**
 * A escolha do avatarzinho (pronto ou montado peça por peça). Não depende do roteador:
 * a comunidade (/avatarzinho) e o Café usam a mesma tela, e cada um diz para onde ir depois.
 */
/** Começa pelo que já está salvo; senão, pelo rosto do mesmo ID da matrícula. */
function aparenciaInicial(ficha: EscolaFicha, sugerido: string | null): Aparencia {
  const salva = aparenciaDe(ficha);
  if (salva) return salva;
  const cabeca = CABECAS.find((c) => c.id === sugerido) ?? CABECAS[0];
  const roupa = ROUPAS[0];
  if (cabeca && roupa) return { tipo: "pronto", cabeca: cabeca.id, roupa: roupa.id };
  return { tipo: "custom", pecas: CUSTOM_PADRAO };
}

function MiniaturaDaCabeca({ cabeca }: { cabeca: Cabeca }) {
  const imagem = useMiniaturaDaCabeca(cabeca);
  return <img src={imagem ?? undefined} alt="" width={96} height={96} />;
}

export function EscolhaDoAvatarzinho({
  ficha,
  aoSalvar,
}: {
  ficha: EscolaFicha;
  /** Depois de guardar: para onde a pessoa vai. */
  aoSalvar: () => void;
}) {
  const conta = useConta();
  const avatarDaMatricula = avatarDoOnboarding(ficha.github);
  const sugerido = sugestaoDeCabeca(ficha.github, avatarzinhoDoAvatar(avatarDaMatricula));
  const nome = nomeDe(ficha.github, conta.fase === "dentro" ? conta.conta.nome : undefined);
  const [aparencia, setAparencia] = useState<Aparencia>(() => aparenciaInicial(ficha, sugerido));
  // O que a pessoa montou em cada aba fica guardado ao trocar de aba.
  const [ultimoPronto, setUltimoPronto] = useState(() =>
    aparencia.tipo === "pronto"
      ? aparencia
      : aparenciaInicial({ ...ficha, avatarzinho: null }, sugerido),
  );
  const [ultimoCustom, setUltimoCustom] = useState<EscolaAvatarCustom>(() =>
    aparencia.tipo === "custom" ? aparencia.pecas : pecasValidas(ficha.avatar_custom),
  );
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const temProntos = CABECAS.length > 0 && ROUPAS.length > 0;
  // Quem já está no castelo veio só trocar o avatarzinho: volta para onde estava.
  const trocando = !!ficha.avatarzinho && !!ficha.carta_aberta_em;

  const escolherPronto = (mudanca: Partial<{ cabeca: string; roupa: string }>) => {
    const base = ultimoPronto.tipo === "pronto" ? ultimoPronto : null;
    if (!base) return;
    const novo: Aparencia = {
      tipo: "pronto",
      cabeca: mudanca.cabeca ?? base.cabeca,
      roupa: mudanca.roupa ?? base.roupa,
    };
    setUltimoPronto(novo);
    setAparencia(novo);
  };
  const mudarPeca = <K extends keyof EscolaAvatarCustom>(
    campo: K,
    valor: EscolaAvatarCustom[K],
  ) => {
    const pecas = { ...ultimoCustom, [campo]: valor };
    setUltimoCustom(pecas);
    setAparencia({ tipo: "custom", pecas });
  };

  const salvar = async () => {
    setSalvando(true);
    setErro("");
    try {
      if (aparencia.tipo === "custom")
        await escola.salvarAvatarzinho("custom", null, aparencia.pecas);
      else await escola.salvarAvatarzinho(aparencia.cabeca, aparencia.roupa, null);
      aoSalvar();
    } catch {
      setErro("Não deu para guardar agora. Tente de novo em um instante.");
      setSalvando(false);
    }
  };

  const pronto = aparencia.tipo === "pronto" ? aparencia : null;

  return (
    <div className="avz">
      <section className="avz-vitrine" aria-label="Prévia do seu avatarzinho">
        <p className="escola-kicker">O SEU AVATARZINHO</p>
        <h1 className="escola-titulo">É assim que a turma vai te ver.</h1>
        <div className="avz-pedestal">
          <Avatarzinho
            aparencia={aparencia}
            rosto={avatarDaMatricula ?? rostoDe(ficha.github)}
            altura={380}
            className="escola-respira"
          />
          <span className="avz-cracha">{nome}</span>
        </div>
        {!ficha.casa && (
          <p className="avz-nota">
            A cor e o brasão da sua casa entram depois que a xícara escolher.
          </p>
        )}
      </section>

      <section className="avz-opcoes" aria-labelledby="avz-titulo">
        <h2 id="avz-titulo" className="sr-only">
          Escolha do avatarzinho
        </h2>
        <div className="avz-abas" role="tablist" aria-label="Tipo de avatarzinho">
          {temProntos && (
            <button
              type="button"
              role="tab"
              aria-selected={aparencia.tipo === "pronto"}
              className={`avz-aba ${aparencia.tipo === "pronto" ? "avz-aba--ativa" : ""}`}
              onClick={() => setAparencia(ultimoPronto)}
            >
              Prontos
            </button>
          )}
          <button
            type="button"
            role="tab"
            aria-selected={aparencia.tipo === "custom"}
            className={`avz-aba ${aparencia.tipo === "custom" ? "avz-aba--ativa" : ""}`}
            onClick={() => setAparencia({ tipo: "custom", pecas: ultimoCustom })}
          >
            Customizado
          </button>
        </div>

        {pronto ? (
          <>
            <p className="avz-grupo">ROSTO</p>
            <div className="avz-grade avz-grade--rostos">
              {CABECAS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`avz-opcao avz-rosto ${pronto.cabeca === c.id ? "avz-opcao--ativa" : ""}`}
                  aria-pressed={pronto.cabeca === c.id}
                  aria-label={`Rosto: ${c.nome}${c.id === sugerido ? " (o da sua matrícula)" : ""}`}
                  onClick={() => escolherPronto({ cabeca: c.id })}
                >
                  <MiniaturaDaCabeca cabeca={c} />
                  <span className="avz-rotulo">{c.nome}</span>
                  {c.id === sugerido && <span className="avz-selo">o seu rosto</span>}
                  {pronto.cabeca === c.id && (
                    <Check className="avz-check" size={18} aria-hidden="true" />
                  )}
                </button>
              ))}
            </div>
            <p className="avz-grupo">ROUPA</p>
            <div className="avz-grade">
              {ROUPAS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className={`avz-opcao ${pronto.roupa === r.id ? "avz-opcao--ativa" : ""}`}
                  aria-pressed={pronto.roupa === r.id}
                  aria-label={`Roupa: ${r.nome}`}
                  onClick={() => escolherPronto({ roupa: r.id })}
                >
                  <Avatarzinho
                    aparencia={{ tipo: "pronto", cabeca: pronto.cabeca, roupa: r.id }}
                    altura={150}
                  />
                  <span className="avz-rotulo">{r.nome}</span>
                  {pronto.roupa === r.id && (
                    <Check className="avz-check" size={18} aria-hidden="true" />
                  )}
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="avz-custom">
            <p className="avz-grupo">CABELO</p>
            <div className="avz-chips">
              {Object.entries(CABELOS).map(([id, c]) => (
                <button
                  key={id}
                  type="button"
                  className={`xicara-chip ${ultimoCustom.cabelo === id ? "xicara-chip--ativo" : ""}`}
                  aria-pressed={ultimoCustom.cabelo === id}
                  onClick={() => mudarPeca("cabelo", id)}
                >
                  {c.nome}
                </button>
              ))}
            </div>
            {(
              [
                ["COR DO CABELO", "cor", CORES_CABELO],
                ["PELE", "pele", PELES],
                ["ROUPA", "roupa", ROUPAS_CUSTOM],
              ] as const
            ).map(([titulo, campo, cores]) => (
              <div key={campo}>
                <p className="avz-grupo">{titulo}</p>
                <div className="avz-chips">
                  {cores.map((cor, i) => (
                    <button
                      key={cor}
                      type="button"
                      className={`avz-cor ${ultimoCustom[campo] === i ? "avz-cor--ativa" : ""}`}
                      style={{ background: cor }}
                      aria-pressed={ultimoCustom[campo] === i}
                      aria-label={`${titulo.toLowerCase()} ${i + 1}`}
                      onClick={() => mudarPeca(campo, i)}
                    />
                  ))}
                </div>
              </div>
            ))}
            <p className="avz-grupo">DETALHE</p>
            <div className="avz-chips">
              {DETALHES.map(([id, rotulo]) => (
                <button
                  key={id}
                  type="button"
                  className={`xicara-chip ${ultimoCustom.detalhe === id ? "xicara-chip--ativo" : ""}`}
                  aria-pressed={ultimoCustom.detalhe === id}
                  onClick={() => mudarPeca("detalhe", id)}
                >
                  {rotulo}
                </button>
              ))}
            </div>
          </div>
        )}

        {erro && (
          <p className="portao-erro" role="alert">
            {erro}
          </p>
        )}
        <button
          type="button"
          className="portao-botao avz-pronto"
          disabled={salvando}
          onClick={() => void salvar()}
        >
          <span className="portao-botao-titulo">
            {salvando && <LoaderCircle className="animate-spin" size={18} aria-hidden="true" />}{" "}
            {trocando ? "Guardar e voltar" : "Pronto, ir até o castelo"}{" "}
            <ArrowRight size={18} aria-hidden="true" />
          </span>
        </button>
      </section>
    </div>
  );
}
