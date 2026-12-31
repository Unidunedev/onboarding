import vinculos from "./baile-vinculos.json";

export const CAMINHO_DO_BAILE = "/baile";

export function temRetratoDoBaile(github: string): boolean {
  return Object.hasOwn(vinculos, github.trim().toLowerCase());
}

function chave(github: string) {
  return `unidunedev:baile-2027:revelado:${github.trim().toLowerCase()}`;
}

export function retratoDoBaileJaAberto(github: string): boolean {
  try {
    return localStorage.getItem(chave(github)) === "1";
  } catch {
    return false;
  }
}

export function marcarRetratoDoBaileAberto(github: string) {
  try {
    localStorage.setItem(chave(github), "1");
  } catch {
    // O retrato pode ser aberto mesmo sem armazenamento local.
  }
}
