import { ArrowUpRight } from "lucide-react";

import { CAMINHO_DO_BAILE, retratoDoBaileJaAberto, temRetratoDoBaile } from "@/lib/baile";
import { ESTUDOS_URL } from "@/config";
import "./presente-do-baile.css";

export function LacoDoBaile() {
  return (
    <span className="baile-laco" aria-hidden="true">
      <i />
      <i />
      <b />
    </span>
  );
}

export function PresenteDoBaile({
  github,
  naComunidade = false,
}: {
  github: string;
  naComunidade?: boolean;
}) {
  if (!temRetratoDoBaile(github)) return null;
  const aberto = retratoDoBaileJaAberto(github);
  return (
    <a
      className="baile-convite"
      href={(naComunidade ? ESTUDOS_URL : "") + CAMINHO_DO_BAILE}
      data-aberto={aberto || undefined}
    >
      <LacoDoBaile />
      <span>
        <strong>Presente do Baile</strong>
        <small>{aberto ? "Ver meu retrato" : "Abrir meu retrato"}</small>
      </span>
      <ArrowUpRight size={14} aria-hidden="true" />
    </a>
  );
}
