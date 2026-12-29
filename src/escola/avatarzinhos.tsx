import { useId, type CSSProperties } from "react";

import type { EscolaCasa } from "@/lib/database.types";
import { BonecoCustom } from "./boneco-custom";
import { Brasao } from "./brasao";
import { CASAS } from "./casas";
import { ENCAIXE, QUADRO, buscarCabeca, useCabeca, useCorpo, type Aparencia } from "./vestuario";

/**
 * O avatarzinho de corpo inteiro da Praça e do lado de fora do castelo.
 *
 * Camadas, de baixo para cima (src/assets/plaza/encaixe.json):
 * anel da casa no chão → pescoço (só nas golas fechadas) → corpo vestido → cabeça →
 * brasão da casa no crachá.
 * "Pronto" é rosto + roupa do vestuário; "Customizado" é o boneco montado peça
 * por peça. Sem nada escolhido, aparece o provisório com o rosto da matrícula.
 */
const ESTILO_DICEBEAR: Record<string, string> = {
  "bottts-neutral": "robos",
  lorelei: "anime",
  notionists: "serios",
  "pixel-art": "pixel",
  "fun-emoji": "emoji",
};

/** O ID da matrícula a partir do avatar escolhido no onboarding (ou null). */
export function avatarzinhoDoAvatar(avatar: string | undefined | null): string | null {
  if (!avatar) return null;
  const local = /^\/avatares\/([a-z]+)\/(\d{2})\.svg$/.exec(avatar);
  if (local) return `${local[1]}-${local[2]}`;
  try {
    const url = new URL(avatar);
    if (url.hostname !== "api.dicebear.com") return null;
    const estilo = url.pathname.split("/")[2] ?? "";
    const categoria = ESTILO_DICEBEAR[estilo];
    const numero = /(\d+)$/.exec(url.searchParams.get("seed") ?? "")?.[1];
    if (!categoria || !numero) return null;
    return `${categoria}-${numero.padStart(2, "0").slice(-2)}`;
  } catch {
    return null;
  }
}

const pct = (v: number, total: number) => `${(v / total) * 100}%`;

export function Avatarzinho({
  aparencia,
  rosto,
  altura = 120,
  casa,
  rotulo,
  className,
  style,
  movimento,
}: {
  aparencia: Aparencia | null;
  /** Para o provisório: o avatar da matrícula ou a foto do GitHub. */
  rosto?: string | null;
  altura?: number;
  casa?: EscolaCasa | null;
  rotulo?: string;
  className?: string;
  style?: CSSProperties;
  movimento?: { andando: boolean; lado: "esquerda" | "direita" };
}) {
  const largura = Math.round((altura * QUADRO.width) / QUADRO.height);
  const c = casa ? CASAS[casa] : null;
  const pronto = aparencia?.tipo === "pronto" ? aparencia : null;
  const cabeca = pronto ? buscarCabeca(pronto.cabeca) : null;
  const corpo = useCorpo(pronto?.cabeca ?? null, pronto?.roupa ?? null);
  const partes = useCabeca(pronto?.cabeca ?? null, pronto?.roupa ?? null);
  const atlas = useCorpo(
    movimento ? (pronto?.cabeca ?? null) : null,
    movimento ? (pronto?.roupa ?? null) : null,
    true,
  );
  const andando = movimento?.andando;
  const esquerda = movimento?.lado === "esquerda";
  const animandoAtlas = andando && !!atlas;
  return (
    <span
      className={`avatarzinho ${className ?? ""}`}
      style={{ width: largura, height: altura, ...style }}
      data-andando={andando || undefined}
      data-esquerda={esquerda || undefined}
      data-atlas={animandoAtlas || undefined}
      role={rotulo ? "img" : undefined}
      aria-label={rotulo}
      aria-hidden={rotulo ? undefined : true}
    >
      <span
        className="avatarzinho-anel"
        style={{ background: c?.cor ?? "rgba(232, 194, 106, 0.55)" }}
      />
      {pronto && cabeca ? (
        <>
          {partes?.pescoco && (
            <img
              className="avatarzinho-camada avatarzinho-rosto avatarzinho-pescoco"
              src={partes.pescoco}
              alt=""
              draggable={false}
            />
          )}
          {corpo ? (
            <img
              className="avatarzinho-camada avatarzinho-corpo"
              src={corpo}
              alt=""
              draggable={false}
            />
          ) : null}
          {atlas && (
            <span
              className="avatarzinho-camada avatarzinho-atlas"
              style={{ backgroundImage: `url("${atlas}")` }}
            />
          )}
          <img
            className="avatarzinho-camada avatarzinho-rosto"
            src={partes?.cabeca ?? cabeca.imagem}
            alt=""
            draggable={false}
          />
        </>
      ) : aparencia?.tipo === "custom" ? (
        <span className="avatarzinho-camada avatarzinho-custom">
          <BonecoCustom
            pecas={aparencia.pecas}
            corDaCasa={c?.cor ?? null}
            escuroDaCasa={c?.escuro ?? null}
          />
        </span>
      ) : (
        <Provisorio rosto={rosto ?? null} />
      )}
      {casa && (
        <span
          className="avatarzinho-brasao"
          style={{
            left: pct(esquerda ? QUADRO.width - ENCAIXE.cracha.x : ENCAIXE.cracha.x, QUADRO.width),
            top: pct(aparencia?.tipo === "custom" ? 478 : ENCAIXE.cracha.y, QUADRO.height),
          }}
        >
          <Brasao casa={casa} largura={Math.max(10, Math.round(largura * 0.13))} />
        </span>
      )}
    </span>
  );
}

function Provisorio({ rosto }: { rosto?: string | null }) {
  const clip = useId();
  return (
    <svg viewBox="0 0 120 180" className="avatarzinho-camada avatarzinho-provisorio">
      <defs>
        <clipPath id={clip}>
          <circle cx={60} cy={52} r={34} />
        </clipPath>
      </defs>
      <rect
        className="avatarzinho-perna"
        x={39}
        y={152}
        width={15}
        height={26}
        rx={5}
        fill="#2b2418"
      />
      <rect
        className="avatarzinho-perna avatarzinho-perna--oposta"
        x={66}
        y={152}
        width={15}
        height={26}
        rx={5}
        fill="#2b2418"
      />
      <path
        d="M30 161 V128 C30 104 44 92 60 92 C76 92 90 104 90 128 V161 Z"
        fill="#3b4270"
        stroke="#2b2418"
        strokeWidth={2.4}
      />
      <path d="M44 100 Q60 112 76 100" fill="none" stroke="#e8c26a" strokeWidth={5} />
      <circle cx={60} cy={52} r={36} fill="#f3e6c8" stroke="#2b2418" strokeWidth={2.4} />
      {rosto ? (
        <image
          href={rosto}
          x={26}
          y={18}
          width={68}
          height={68}
          clipPath={`url(#${clip})`}
          preserveAspectRatio="xMidYMid slice"
        />
      ) : (
        <text x={60} y={62} textAnchor="middle" fontSize={26} fill="#6e2422">
          ?
        </text>
      )}
    </svg>
  );
}
