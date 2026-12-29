/**
 * O pátio da Praça em perspectiva, como a arte do claustro (patio-da-praca.jpg).
 *
 * A arte é de 1400 × 933 e o ponto de fuga fica em (700, 207). O chão onde se anda
 * é uma grade de LADO × LADO pisos iguais no mundo: as colunas vão para o ponto de
 * fuga e as fileiras ficam mais altas perto de quem olha. Os pisos que caem fora
 * do quadro não contam. Quanto mais ao fundo, menor o aluno.
 */
import { LADO } from "./movimento";

export { LADO };
export const CENA = { largura: 1400, altura: 800 } as const;
const VX = 700;
const VY = 207;
const Y_FUNDO = 420;
const Y_FRENTE = 760;
const MEIA_LARGURA_NO_FUNDO = 540;
const MARGEM = 70;

// Profundidade de cada borda (1 / distância): a fileira r anda reto em distância.
const INV_FUNDO = Y_FUNDO - VY;
const INV_FRENTE = Y_FRENTE - VY;

export type Ponto = { x: number; y: number; escala: number };

/** Um ponto do pátio: u de 0 (esquerda) a 1 (direita), v de 0 (fundo) a 1 (frente). */
export function noPatio(u: number, v: number): Ponto {
  const distancia = 1 / INV_FUNDO + (1 / INV_FRENTE - 1 / INV_FUNDO) * v;
  const alto = 1 / distancia;
  const y = VY + alto;
  const x = VX + (2 * u - 1) * MEIA_LARGURA_NO_FUNDO * (alto / INV_FUNDO);
  return { x, y, escala: alto / INV_FRENTE };
}

/** O meio de um piso. */
export function centroDoPiso(c: number, r: number): Ponto {
  return noPatio((c + 0.5) / LADO, (r + 0.5) / LADO);
}

/** O piso existe na tela? (perto de quem olha, os das pontas saem do quadro) */
export function pisoNaTela(c: number, r: number): boolean {
  if (c < 0 || r < 0 || c >= LADO || r >= LADO) return false;
  const esquerda = noPatio(c / LADO, (r + 1) / LADO).x;
  const direita = noPatio((c + 1) / LADO, (r + 1) / LADO).x;
  return esquerda >= MARGEM - 40 && direita <= CENA.largura - MARGEM + 40;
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
  const centro = noPatio(u, v);
  const lado = noPatio(u + raioU, v);
  const perto = noPatio(u, v + raioV);
  const longe = noPatio(u, v - raioV);
  return {
    cx: centro.x,
    cy: (perto.y + longe.y) / 2,
    rx: lado.x - centro.x,
    ry: (perto.y - longe.y) / 2,
  };
}
