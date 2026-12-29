/**
 * Projeção ortográfica do pátio. As coordenadas abaixo acompanham o lajedo
 * desenhado em patio-ortografico.jpg.
 *
 * Cada piso tem o mesmo tamanho na tela, em qualquer fileira.
 */
import { LADO } from "./movimento";

export { LADO };
export const CENA = { largura: 1400, altura: 800 } as const;
const CHAO = { esquerda: 142, topo: 282, largura: 1116, altura: 466 } as const;

/** Um ponto do pátio: u de 0 (esquerda) a 1 (direita), v de 0 (fundo) a 1 (frente). */
export function noPatio(u: number, v: number) {
  return { x: CHAO.esquerda + CHAO.largura * u, y: CHAO.topo + CHAO.altura * v };
}

/** O meio de um piso. */
export function centroDoPiso(c: number, r: number) {
  return noPatio((c + 0.5) / LADO, (r + 0.5) / LADO);
}

/** A grade inteira cabe na área livre do lajedo. */
export function pisoNaTela(c: number, r: number): boolean {
  return Number.isInteger(c) && Number.isInteger(r) && c >= 0 && r >= 0 && c < LADO && r < LADO;
}

/** Os quatro cantos de um retângulo do chão, de (c0, r0) até (c1, r1), para um <polygon>. */
export function retanguloNoChao(c0: number, r0: number, c1: number, r1: number): string {
  return [
    noPatio(c0 / LADO, r0 / LADO),
    noPatio(c1 / LADO, r0 / LADO),
    noPatio(c1 / LADO, r1 / LADO),
    noPatio(c0 / LADO, r1 / LADO),
  ]
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");
}

/** Elipse deitada no chão, para a base da xícara (centro e raios na tela). */
export function elipseNoChao(u: number, v: number, raioU: number, raioV: number) {
  const { x, y } = noPatio(u, v);
  return { cx: x, cy: y, rx: raioU * CHAO.largura, ry: raioV * CHAO.altura };
}
