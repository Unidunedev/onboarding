import { useEffect, useState } from "react";
import { ArrowRight, X } from "lucide-react";

import { Brasao } from "@/escola/brasao";
import { CASAS } from "@/escola/casas";
import type { EscolaFicha } from "@/lib/database.types";
import { ONBOARDING_URL } from "../catalogo";
import { cliente, useConta } from "../conta/conta";

/**
 * A Escola UniduneDev no Café: quem ainda não abriu a carta de 2027 vê o aviso,
 * e quem já tem casa leva o brasão no cantinho. A ficha mora na comunidade
 * (supabase/migrations/0008_escola_2027.sql); aqui só lemos a própria.
 */
type Leitura = { fase: "esperando" } | { fase: "pronta"; ficha: EscolaFicha | null };

let lembrada: Leitura = { fase: "esperando" };
const ouvintes = new Set<(l: Leitura) => void>();
let pedida = false;

function useMinhaFicha(): Leitura {
  const conta = useConta();
  const [leitura, setLeitura] = useState(lembrada);
  const dentro = conta.fase === "dentro";
  useEffect(() => {
    ouvintes.add(setLeitura);
    if (dentro && !pedida) {
      pedida = true;
      void cliente()
        .then((c) => c.from("escola_alunos").select("*").maybeSingle())
        .then(({ data }) => {
          lembrada = { fase: "pronta", ficha: (data as EscolaFicha | null) ?? null };
          ouvintes.forEach((f) => f(lembrada));
        })
        .catch(() => undefined);
    }
    return () => {
      ouvintes.delete(setLeitura);
    };
  }, [dentro]);
  return dentro ? leitura : { fase: "esperando" };
}

const CHAVE_FECHADA = "unidunedev:estudos:carta-2027-fechada:v1";

/** A faixa da carta: só para quem entrou com o GitHub e ainda não tem casa. */
export function CartaDaEscola() {
  const leitura = useMinhaFicha();
  const [fechada, setFechada] = useState(() => {
    try {
      return sessionStorage.getItem(CHAVE_FECHADA) === "1";
    } catch {
      return false;
    }
  });
  if (leitura.fase !== "pronta" || leitura.ficha?.casa || fechada) return null;
  const caminho = leitura.ficha?.avatarzinho ? "/la-fora" : "/";
  return (
    <aside className="carta-da-escola" aria-label="Carta da Escola UniduneDev">
      <a className="carta-da-escola-link" href={ONBOARDING_URL + caminho}>
        <svg viewBox="0 0 46 30" width={46} height={30} aria-hidden="true">
          <rect x={1} y={1} width={44} height={28} rx={3} fill="#f3e6c8" />
          <polygon points="1,2 23,17 45,2" fill="#e6d5b0" />
          <circle cx={23} cy={17} r={5} fill="#9b2d2a" />
        </svg>
        <span>
          <strong>Chegou uma carta para você.</strong>{" "}
          {leitura.ficha?.avatarzinho
            ? "Ela está esperando na porta do castelo, na comunidade."
            : "A Escola UniduneDev abriu a Turma de 2027. A sua vaga está reservada."}
        </span>
        <span className="carta-da-escola-acao">
          Abrir a carta <ArrowRight size={14} aria-hidden="true" />
        </span>
      </a>
      <button
        type="button"
        className="carta-da-escola-fechar"
        aria-label="Fechar o aviso da carta"
        onClick={() => {
          setFechada(true);
          try {
            sessionStorage.setItem(CHAVE_FECHADA, "1");
          } catch {
            // Sem armazenamento: some só nesta visita.
          }
        }}
      >
        <X size={14} />
      </button>
    </aside>
  );
}

/** O brasão da casa no cantinho (ou o convite, para quem ainda não tem). */
export function CasaDaEscola() {
  const leitura = useMinhaFicha();
  if (leitura.fase !== "pronta") return null;
  const casa = leitura.ficha?.casa;
  if (!casa)
    return (
      <a className="casa-da-escola casa-da-escola--sem" href={ONBOARDING_URL + "/la-fora"}>
        A xícara ainda não escolheu a sua casa <ArrowRight size={12} aria-hidden="true" />
      </a>
    );
  const c = CASAS[casa];
  return (
    <a className="casa-da-escola" href={ONBOARDING_URL + "/praca"} style={{ borderColor: c.cor }}>
      <Brasao casa={casa} largura={22} />
      <span>
        <b style={{ color: c.escuro === "#2B2B2B" ? c.cor : undefined }}>{c.nome}</b> · Turma de
        2027
      </span>
      {leitura.ficha?.juramento && (
        <span className="casa-da-escola-juramento">“{leitura.ficha.juramento}”</span>
      )}
    </a>
  );
}
