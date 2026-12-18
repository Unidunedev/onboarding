import { useEffect, useRef } from "react";

/**
 * Abrir o seletor de ambientes de fora do cantinho (a faixa de fim de ano,
 * por exemplo). Se a home ainda não está na tela, o pedido fica guardado e o
 * cantinho abre o seletor assim que aparecer.
 */
let pendente = false;
const ouvintes = new Set<() => void>();

export function pedirSeletorDeAmbientes() {
  if (ouvintes.size > 0) ouvintes.forEach((abrir) => abrir());
  else pendente = true;
}

export function useAoPedirSeletor(abrir: () => void) {
  const abrirRef = useRef(abrir);
  useEffect(() => {
    abrirRef.current = abrir;
  });
  useEffect(() => {
    const ouvinte = () => abrirRef.current();
    if (pendente) {
      pendente = false;
      ouvinte();
    }
    ouvintes.add(ouvinte);
    return () => {
      ouvintes.delete(ouvinte);
    };
  }, []);
}
