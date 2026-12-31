import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { CAMINHO_DO_PASSO, proximoPasso, useFicha } from "@/escola/api";
import { AvisoDeErro, Carregando, Palco, PrecisaEntrar } from "@/escola/comum";
import { EscolhaDoAvatarzinho } from "@/escola/escolha-do-avatarzinho";
import { pageHead } from "@/lib/community";
import type { EscolaFicha } from "@/lib/database.types";

export const Route = createFileRoute("/avatarzinho")({
  head: () =>
    pageHead("O seu avatarzinho", "Escolha como a turma vai te ver na Praça da Escola UniduneDev."),
  component: PaginaAvatarzinho,
});

function PaginaAvatarzinho() {
  const estado = useFicha();
  return (
    <Palco className="escola-palco--avatarzinho" rotulo="Escolha do avatarzinho">
      {estado.fase === "fora" || estado.fase === "indisponivel" ? (
        <PrecisaEntrar
          titulo="O avatarzinho fica no seu perfil"
          texto="Entre com o GitHub para escolher o seu avatarzinho. Ele vai com você para a Praça."
        />
      ) : estado.fase === "erro" ? (
        <AvisoDeErro mensagem={estado.mensagem} />
      ) : estado.fase === "carregando" ? (
        <Carregando />
      ) : (
        <Escolha ficha={estado.ficha} />
      )}
    </Palco>
  );
}

/** Depois de guardar, segue para o próximo passo do caminho (ou volta para o castelo). */
function Escolha({ ficha }: { ficha: EscolaFicha }) {
  const navigate = useNavigate();
  const destino = CAMINHO_DO_PASSO[proximoPasso({ ...ficha, avatarzinho: "salvo" }, true)];
  return <EscolhaDoAvatarzinho ficha={ficha} aoSalvar={() => void navigate({ to: destino })} />;
}
