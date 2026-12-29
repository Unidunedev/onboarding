import { useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { CAMINHO_DO_PASSO, fezMatricula, proximoPasso, useFicha } from "@/escola/api";
import { AvisoDeErro, Carregando, Palco, PrecisaEntrar } from "@/escola/comum";
import { guardarIntencao } from "@/escola/intencao";
import { pageHead } from "@/lib/community";
import { readSavedPassport } from "@/lib/draft";
import { buscarMembro, entrarComo } from "@/lib/identidade";

export const Route = createFileRoute("/entrar")({
  head: () => pageHead("Entrando na Escola", "O portão da Escola UniduneDev está abrindo."),
  component: Entrar,
});

/** Depois do login: quem já tem matrícula vai para o Meu cantinho; quem não tem, para a matrícula. */
function Entrar() {
  const estado = useFicha();
  const navigate = useNavigate();
  useEffect(() => {
    if (estado.fase !== "dentro") return;
    const github = estado.ficha.github;
    const noMural = buscarMembro(github);
    if (noMural) entrarComo(github);
    const matriculado = !!noMural || fezMatricula(github) || readSavedPassport()?.github === github;
    const passo = proximoPasso(estado.ficha, matriculado);
    if (passo === "matricula") guardarIntencao("matricula");
    // Quem já tem matrícula sempre chega no Meu cantinho; o próximo passo aparece lá.
    void navigate({
      to: passo === "matricula" ? CAMINHO_DO_PASSO.matricula : "/jornada",
      replace: true,
    });
  }, [estado, navigate]);

  return (
    <Palco className="escola-palco--centro" rotulo="Entrando na Escola">
      {estado.fase === "fora" || estado.fase === "indisponivel" ? (
        <PrecisaEntrar
          titulo="O portão abre com o GitHub"
          texto="Entre com a sua conta do GitHub para continuar a jornada de onde parou."
        />
      ) : estado.fase === "erro" ? (
        <AvisoDeErro mensagem={estado.mensagem} />
      ) : (
        <Carregando />
      )}
    </Palco>
  );
}
