import { useEffect, useState } from "react";

import { hojeEmSaoPaulo } from "@/lib/fermento";

const DIA_MS = 24 * 60 * 60 * 1000;

export function inicioDoDiaDaPraca(agora = new Date()): string {
  return new Date(`${hojeEmSaoPaulo(agora)}T00:00:00-03:00`).toISOString();
}

export function useInicioDoDiaDaPraca(ativo: boolean): string {
  const [inicio, setInicio] = useState(inicioDoDiaDaPraca);
  useEffect(() => {
    if (!ativo) return;
    let relogio: number;
    const atualizar = () => {
      window.clearTimeout(relogio);
      const agora = new Date();
      const dia = inicioDoDiaDaPraca(agora);
      setInicio(dia);
      relogio = window.setTimeout(atualizar, Date.parse(dia) + DIA_MS - agora.getTime());
    };
    atualizar();
    document.addEventListener("visibilitychange", atualizar);
    return () => {
      window.clearTimeout(relogio);
      document.removeEventListener("visibilitychange", atualizar);
    };
  }, [ativo]);
  return inicio;
}
