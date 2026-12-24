/**
 * O presente de fim de ano da Unidunedev fica no ar até 31/12/2026, 23:59 no
 * horário de Brasília. À meia-noite de 01/01/2027 (03:00 UTC) ele some sozinho
 * dos dois sites, e o servidor para de entregar os retratos.
 */
export const FIM_DO_PRESENTE = Date.UTC(2027, 0, 1, 3, 0, 0);

export function presenteNoAr(agora: number = Date.now()): boolean {
  return agora < FIM_DO_PRESENTE;
}

/** As luzes de Natal dos cabeçalhos ficam até o Dia de Reis: somem em 07/01/2027, 00:00 em Brasília. */
export const FIM_DAS_LUZES = Date.UTC(2027, 0, 7, 3, 0, 0);

export function luzesNoAr(agora: number = Date.now()): boolean {
  return agora < FIM_DAS_LUZES;
}

/** Onde o presente abre: no Café, que tem o login com o GitHub. */
export const CAMINHO_DO_PRESENTE = "/presente";

/**
 * Quem já abriu o presente neste navegador. Depois de aberto, o cartão dos
 * cantinhos para de pular e vira um "Ver de novo": o retrato continua lá para
 * baixar quantas vezes quiser até o fim do prazo.
 * Cada site guarda o seu (Café e comunidade ficam em endereços diferentes).
 */
export const CHAVE_PRESENTE_ABERTO = "unidunedev:presente-2026:aberto:v1";

/** Quem abriu: o GitHub em minúsculas, ou "visitante" para quem abriu sem login. */
export function idDoPresente(github: string | null | undefined): string {
  return github ? github.trim().toLowerCase() : "visitante";
}

function lerAbertos(): string[] {
  try {
    const lista: unknown = JSON.parse(localStorage.getItem(CHAVE_PRESENTE_ABERTO) ?? "[]");
    return Array.isArray(lista)
      ? lista.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

export function presenteJaAberto(id: string): boolean {
  return lerAbertos().includes(id);
}

export function marcarPresenteAberto(id: string): void {
  try {
    const abertos = lerAbertos();
    if (abertos.includes(id)) return;
    localStorage.setItem(CHAVE_PRESENTE_ABERTO, JSON.stringify([...abertos, id]));
  } catch {
    // Sem armazenamento (aba anônima, por exemplo): o cartão só continua chamando.
  }
}
