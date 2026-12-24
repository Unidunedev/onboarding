import { Link } from "@tanstack/react-router";

import { idDoPresente, presenteJaAberto, presenteNoAr } from "@/lib/presente";
import { useConta } from "../conta/conta";
import { CaixaDePresente } from "./caixa";

/**
 * O convite no "Seu cantinho" do Café. Pula e chama atenção até a pessoa abrir;
 * depois fica quietinho, com "Ver de novo". Some sozinho em 01/01/2027.
 */
export function CartaoDoPresente() {
  const conta = useConta();
  if (!presenteNoAr()) return null;
  const github = conta.fase === "dentro" ? conta.conta.github : null;
  const jaAberto = conta.fase !== "carregando" && presenteJaAberto(idDoPresente(github));

  if (jaAberto) {
    return (
      <Link
        to="/presente"
        className="pr-cartao pr-cartao--aberto"
        aria-label="Seu presente de 2026. Ver de novo e baixar"
      >
        <CaixaDePresente tamanho="mini" parado />
        <span className="pr-cartao-texto">
          <strong>Seu presente de 2026 ☕</strong>
          <span>Fica aqui até 31/12 para você ver e baixar de novo.</span>
        </span>
        <span className="pr-cartao-acao" aria-hidden="true">
          Ver de novo
        </span>
      </Link>
    );
  }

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
