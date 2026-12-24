import { useState } from "react";

import { ESTUDOS_URL } from "@/config";
import {
  CAMINHO_DO_PRESENTE,
  idDoPresente,
  marcarPresenteAberto,
  presenteJaAberto,
  presenteNoAr,
} from "@/lib/presente";

import { CaixaDePresente } from "../../estudos/src/presente/caixa";
import "../../estudos/src/presente/presente.css";

/**
 * O convite do presente de fim de ano no "Meu cantinho" da comunidade.
 * O presente abre no Café, que tem o login de verdade com o GitHub: é ele que
 * garante que cada retrato só chegue a quem é dono da conta.
 * Depois do primeiro clique, o cartão para de pular e vira um "Ver de novo".
 */
export function PresenteNaComunidade({ nome, github }: { nome: string; github: string }) {
  const id = idDoPresente(github);
  const [jaAberto, setJaAberto] = useState(() => presenteJaAberto(id));
  if (!presenteNoAr()) return null;

  function abrir() {
    marcarPresenteAberto(id);
    setJaAberto(true);
  }

  return (
    <a
      className={"pr-cartao pr-cartao--comunidade" + (jaAberto ? " pr-cartao--aberto" : "")}
      href={ESTUDOS_URL + CAMINHO_DO_PRESENTE}
      target="_blank"
      rel="noreferrer"
      onClick={abrir}
      aria-label={
        jaAberto
          ? "Seu presente de 2026. Ver de novo no Café de Estudos"
          : `${nome}, tem um presente pra você. Abrir no Café de Estudos`
      }
    >
      <CaixaDePresente tamanho="mini" parado={jaAberto} />
      <span className="pr-cartao-texto">
        {jaAberto ? (
          <>
            <strong>Seu presente de 2026 ☕</strong>
            <span>Fica no Café até 31/12 para você ver e baixar de novo.</span>
          </>
        ) : (
          <>
            <strong>{nome}, tem um presente pra você ☕</strong>
            <span>Ele abre no Café de Estudos, com o seu login do GitHub.</span>
          </>
        )}
      </span>
      <span className="pr-cartao-acao" aria-hidden="true">
        {jaAberto ? "Ver de novo" : "Abrir"}
      </span>
    </a>
  );
}
