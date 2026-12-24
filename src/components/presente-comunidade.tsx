import { ESTUDOS_URL } from "@/config";
import { CAMINHO_DO_PRESENTE, presenteNoAr } from "@/lib/presente";

import { CaixaDePresente } from "../../estudos/src/presente/caixa";
import "../../estudos/src/presente/presente.css";

/**
 * O convite do presente de fim de ano no "Meu cantinho" da comunidade.
 * O presente abre no Café, que tem o login de verdade com o GitHub: é ele que
 * garante que cada retrato só chegue a quem é dono da conta.
 */
export function PresenteNaComunidade({ nome }: { nome: string }) {
  if (!presenteNoAr()) return null;
  return (
    <a
      className="pr-cartao pr-cartao--comunidade"
      href={ESTUDOS_URL + CAMINHO_DO_PRESENTE}
      target="_blank"
      rel="noreferrer"
      aria-label={`${nome}, tem um presente pra você. Abrir no Café de Estudos`}
    >
      <CaixaDePresente tamanho="mini" />
      <span className="pr-cartao-texto">
        <strong>{nome}, tem um presente pra você ☕</strong>
        <span>Ele abre no Café de Estudos, com o seu login do GitHub.</span>
      </span>
      <span className="pr-cartao-acao" aria-hidden="true">
        Abrir
      </span>
    </a>
  );
}
