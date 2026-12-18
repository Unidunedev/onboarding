import { useSyncExternalStore } from "react";

/**
 * "Pausar movimento": quem quer estudar sem nada se mexendo na tela desliga
 * os efeitos dos ambientes especiais (fica salvo neste navegador). Quem já
 * pediu menos movimento no sistema nem vê os efeitos.
 */

const CHAVE = "unidunedev:estudos:movimento-pausado:v1";

function ler(): boolean {
  try {
    return localStorage.getItem(CHAVE) === "1";
  } catch {
    return false;
  }
}

let pausado = typeof window === "undefined" ? false : ler();
const ouvintes = new Set<() => void>();

export function alternarMovimento() {
  pausado = !pausado;
  try {
    localStorage.setItem(CHAVE, pausado ? "1" : "0");
  } catch {
    // Sem armazenamento: vale só nesta visita.
  }
  ouvintes.forEach((f) => f());
}

export function useMovimentoPausado(): boolean {
  return useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    () => pausado,
    () => false,
  );
}
