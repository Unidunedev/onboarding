/**
 * O presente de fim de ano da Unidunedev fica no ar até 31/12/2026, 23:59 no
 * horário de Brasília. À meia-noite de 01/01/2027 (03:00 UTC) ele some sozinho
 * dos dois sites, e o servidor para de entregar os retratos.
 */
export const FIM_DO_PRESENTE = Date.UTC(2027, 0, 1, 3, 0, 0);

export function presenteNoAr(agora: number = Date.now()): boolean {
  return agora < FIM_DO_PRESENTE;
}

/** Onde o presente abre: no Café, que tem o login com o GitHub. */
export const CAMINHO_DO_PRESENTE = "/presente";
