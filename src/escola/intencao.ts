/**
 * O que a pessoa queria fazer quando foi para o GitHub ("matricula" ou "entrar").
 * Fica na sessão do navegador só até ela voltar.
 */
const CHAVE = "unidunedev:escola:intencao:v1";

export type Intencao = "matricula" | "entrar";

export function guardarIntencao(intencao: Intencao) {
  try {
    sessionStorage.setItem(CHAVE, intencao);
  } catch {
    // Sem armazenamento: depois do login a pessoa escolhe de novo.
  }
}

/** Lê a intenção guardada. Com `consumir`, apaga depois de ler. */
export function lerIntencao(consumir = false): Intencao | null {
  try {
    const valor = sessionStorage.getItem(CHAVE);
    if (consumir) sessionStorage.removeItem(CHAVE);
    return valor === "matricula" || valor === "entrar" ? valor : null;
  } catch {
    return null;
  }
}
