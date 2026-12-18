import { useSyncExternalStore } from "react";

import { CHAVE_TEMA, ehEspecial, normalizarTema, TEMA_PADRAO, type TemaId } from "./temas";

/**
 * O ambiente escolhido, num lugar só para o site inteiro.
 *
 * Antes, só a home sabia o tema. Agora o <html> recebe data-tema e, nos
 * ambientes especiais, data-especial — é assim que o CSS muda as cores do
 * site todo, e que o player e os efeitos sabem o que mostrar.
 */

function ler(): TemaId {
  try {
    return normalizarTema(localStorage.getItem(CHAVE_TEMA));
  } catch {
    return TEMA_PADRAO;
  }
}

let atual: TemaId = typeof window === "undefined" ? TEMA_PADRAO : ler();
const ouvintes = new Set<() => void>();

function aplicarNoDocumento(tema: TemaId) {
  if (typeof document === "undefined") return;
  const raiz = document.documentElement;
  raiz.dataset["tema"] = tema;
  if (ehEspecial(tema)) raiz.dataset["especial"] = tema;
  else delete raiz.dataset["especial"];
}

aplicarNoDocumento(atual);

export function escolherTema(novo: TemaId) {
  atual = novo;
  aplicarNoDocumento(novo);
  try {
    localStorage.setItem(CHAVE_TEMA, novo);
  } catch {
    // A personalização funciona mesmo sem armazenamento persistente.
  }
  ouvintes.forEach((f) => f());
}

export function useTema(): TemaId {
  return useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    () => atual,
    () => TEMA_PADRAO,
  );
}
