import { Link } from "@tanstack/react-router";

import { presenteNoAr } from "@/lib/presente";
import { CaixaDePresente } from "./caixa";

/** O convite no "Seu cantinho" do Café. Some sozinho em 01/01/2027. */
export function CartaoDoPresente() {
  if (!presenteNoAr()) return null;
  return (
    <Link
      to="/presente"
      className="pr-cartao"
      aria-label="Tem um presente pra você. Abrir presente"
    >
      <CaixaDePresente tamanho="mini" />
      <span className="pr-cartao-texto">
        <strong>Tem um presente pra você ☕</strong>
        <span>Uma surpresa de fim de ano da Unidunedev. Toque para abrir.</span>
      </span>
      <span className="pr-cartao-acao" aria-hidden="true">
        Abrir
      </span>
    </Link>
  );
}
