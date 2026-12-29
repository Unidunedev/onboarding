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
/** No computador (npm run dev), os links da Escola vão para a comunidade rodando local. */
const COMUNIDADE = import.meta.env.DEV ? "http://localhost:5173" : ONBOARDING_URL;

/** Com ?ver-carta no endereço, o convite aparece sempre (para conferir o visual). */
function querVerACarta() {
  try {
    return new URLSearchParams(window.location.search).has("ver-carta");
  } catch {
    return false;
  }
}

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

/**
 * O convite da carta, embaixo do player de música: a carta branca com o lacre sobe
 * da xícara, com os passarinhos de papel em volta. Só para quem entrou com o GitHub
 * e ainda não tem casa.
 */
export function ConviteDaCarta() {
  const conta = useConta();
  const leitura = useMinhaFicha();
  const [forcar] = useState(querVerACarta);
  const [fechada, setFechada] = useState(() => {
    if (querVerACarta()) return false;
    try {
      return sessionStorage.getItem(CHAVE_FECHADA) === "1";
    } catch {
      return false;
    }
  });
  if (fechada || (!forcar && (leitura.fase !== "pronta" || leitura.ficha?.casa))) return null;
  const nome = conta.fase === "dentro" ? conta.conta.nome.split(" ")[0] : "";
  const ficha = leitura.fase === "pronta" ? leitura.ficha : null;
  const caminho = ficha?.avatarzinho ? "/jornada" : "/";
  return (
    <aside className="convite-carta" aria-label="Convite da Escola UniduneDev">
      <div className="convite-cena" aria-hidden="true">
        <svg
          className="convite-passaro convite-passaro--1"
          viewBox="0 0 46 44"
          width={44}
          height={42}
        >
          <polygon points="2,14 26,2 18,20" fill="#fffdf7" />
          <polygon points="18,20 26,2 32,22" fill="#e8dcc0" />
          <polygon points="32,22 44,12 38,26" fill="#fffdf7" />
        </svg>
        <svg
          className="convite-passaro convite-passaro--2"
          viewBox="0 0 46 44"
          width={36}
          height={34}
        >
          <polygon points="2,14 26,2 18,20" fill="#fffdf7" />
          <polygon points="18,20 26,2 32,22" fill="#e8dcc0" />
          <polygon points="32,22 44,12 38,26" fill="#fffdf7" />
        </svg>
        <svg className="convite-xicara" viewBox="0 0 120 80" width={96} height={64}>
          <g fill="none" stroke="#f3e6d3" strokeWidth={3} strokeLinecap="round" opacity={0.75}>
            <path className="convite-vapor" d="M48 22 C42 14 54 10 48 2" />
            <path
              className="convite-vapor"
              d="M68 20 C62 12 74 8 68 0"
              style={{ animationDelay: ".8s" }}
            />
          </g>
          <ellipse cx={60} cy={70} rx={52} ry={9} fill="#d9c8a3" />
          <path d="M98 36 C116 34 116 58 94 58" fill="none" stroke="#efe3c8" strokeWidth={7} />
          <path d="M20 30 C22 56 38 68 60 68 C82 68 98 56 100 30 Z" fill="#fffdf7" />
          <ellipse cx={60} cy={30} rx={40} ry={10} fill="#fff" />
          <ellipse cx={60} cy={31} rx={34} ry={7} fill="#3a2416" />
        </svg>
      </div>
      <div className="convite-envelope">
        <svg
          className="convite-aba"
          viewBox="0 0 306 96"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polygon points="0,0 153,92 306,0" fill="#f1ead8" />
          <polyline points="0,0 153,92 306,0" fill="none" stroke="#e2d6b8" strokeWidth={1.5} />
        </svg>
        <span className="convite-lacre" aria-hidden="true">
          <svg viewBox="0 0 40 40" width={54} height={54}>
            <circle cx={20} cy={20} r={19} fill="#9b2d2a" />
            <circle cx={20} cy={20} r={14} fill="none" stroke="#c8524c" strokeWidth={1.5} />
            <path d="M13 17h13v6a5 5 0 0 1-5 5h-3a5 5 0 0 1-5-5z" fill="#f3e6c8" />
            <path
              d="M26 19h2a2.5 2.5 0 0 1 0 5h-2"
              fill="none"
              stroke="#f3e6c8"
              strokeWidth={1.6}
            />
          </svg>
        </span>
        <p className="convite-para">{nome ? `para ${nome}` : "para você"} · Turma de 2027</p>
        <p className="convite-titulo">Chegou uma carta para você.</p>
        <p className="convite-texto">
          {ficha?.avatarzinho
            ? "Ela está esperando na porta do castelo da Escola UniduneDev."
            : "A Escola UniduneDev abriu a Turma de 2027, e a sua vaga está reservada."}
        </p>
        <a className="convite-botao" href={COMUNIDADE + caminho}>
          Abrir a carta <ArrowRight size={15} aria-hidden="true" />
        </a>
        <button
          type="button"
          className="convite-fechar"
          aria-label="Fechar o convite da carta"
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
      </div>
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
      <a className="casa-da-escola casa-da-escola--sem" href={COMUNIDADE + "/jornada"}>
        A xícara ainda não escolheu a sua casa <ArrowRight size={12} aria-hidden="true" />
      </a>
    );
  const c = CASAS[casa];
  return (
    <a className="casa-da-escola" href={COMUNIDADE + "/jornada"} style={{ borderColor: c.cor }}>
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
