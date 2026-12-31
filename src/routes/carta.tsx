import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";

import { useFicha } from "@/escola/api";
import { FluxoDaCarta } from "@/escola/carta-fluxo";
import { AvisoDeErro, Carregando, Palco, PrecisaEntrar } from "@/escola/comum";
import { pageHead } from "@/lib/community";

export const Route = createFileRoute("/carta")({
  head: () =>
    pageHead("A sua carta de 2027", "Uma vaga reservada na Turma de 2027 da Escola UniduneDev."),
  component: PaginaCarta,
});

function PaginaCarta() {
  const estado = useFicha();
  const navigate = useNavigate();
  return (
    <Palco className="escola-palco--carta" rotulo="A carta de 2027">
      {estado.fase === "fora" || estado.fase === "indisponivel" ? (
        <PrecisaEntrar
          titulo="Esta carta tem nome"
          texto="Entre com o GitHub para abrir a sua carta da Turma de 2027."
        />
      ) : estado.fase === "erro" ? (
        <AvisoDeErro mensagem={estado.mensagem} />
      ) : estado.fase === "carregando" ? (
        <Carregando texto="O passarinho está chegando…" />
      ) : !estado.ficha.avatarzinho ? (
        <div className="escola-aviso escola-aviso--cartao">
          <h1>Antes da carta, o avatarzinho</h1>
          <p>A carta chega para quem está esperando do lado de fora do castelo.</p>
          <Link className="portao-botao" to="/avatarzinho">
            <span className="portao-botao-titulo">Montar o meu avatarzinho</span>
          </Link>
        </div>
      ) : (
        <FluxoDaCarta
          ficha={estado.ficha}
          atualizar={estado.atualizar}
          fim={{
            texto: "Entrar no castelo",
            aoClicar: () => void navigate({ to: "/jornada", hash: "escola" }),
          }}
        />
      )}
    </Palco>
  );
}
