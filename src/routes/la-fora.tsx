import { createFileRoute, redirect } from "@tanstack/react-router";

/** O lado de fora do castelo agora mora no Meu cantinho. O endereço antigo continua levando para lá. */
export const Route = createFileRoute("/la-fora")({
  beforeLoad: () => {
    throw redirect({ to: "/jornada", hash: "escola", replace: true });
  },
});
