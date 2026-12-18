/**
 * A faixa de fim de ano: em que fase do calendário estamos.
 *
 * - De 15 a 25 de dezembro: "Boas festas", levando aos ambientes especiais.
 * - De 26 de dezembro a 10 de janeiro: "Feliz <ano novo>", levando à encomenda.
 * - No resto do ano não aparece nada, então não precisa tirar do ar.
 *
 * Recebe o dia no formato AAAA-MM-DD (o de São Paulo, como o resto do Café).
 */
export type FaseDoFimDeAno = { tipo: "festas"; ano: number } | { tipo: "ano-novo"; ano: number };

export function faseDoFimDeAno(dia: string): FaseDoFimDeAno | null {
  const achado = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dia);
  if (!achado) return null;
  const ano = Number(achado[1]);
  const mes = Number(achado[2]);
  const data = Number(achado[3]);

  if (mes === 12 && data >= 15 && data <= 25) return { tipo: "festas", ano };
  if (mes === 12 && data >= 26) return { tipo: "ano-novo", ano: ano + 1 };
  if (mes === 1 && data <= 10) return { tipo: "ano-novo", ano };
  return null;
}

/** Guardar "fechei a faixa" vale só para esta fase deste ano. */
export function chaveDaFaixa(fase: FaseDoFimDeAno): string {
  return `unidunedev:estudos:faixa-fim-de-ano:${fase.tipo}-${fase.ano}`;
}
