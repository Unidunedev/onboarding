import { createFileRoute, redirect } from "@tanstack/react-router";

/** A Praça do Castelo agora mora no Meu cantinho. O endereço antigo continua levando para lá. */
export const Route = createFileRoute("/praca")({
  beforeLoad: () => {
    throw redirect({ to: "/jornada", hash: "escola", replace: true });
  },
});
