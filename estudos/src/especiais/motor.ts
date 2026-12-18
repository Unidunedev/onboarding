/**
 * Ferramentas pequenas para as cenas dos ambientes especiais.
 * Nada de biblioteca: canvas 2D puro, com brilhos pré-desenhados
 * (sprites) para o navegador só copiar imagem a cada quadro.
 */

export type Ponteiro = { x: number; y: number };

export type OpcoesDaCena = {
  /** Miniatura do seletor: menos partículas, sem interação. */
  mini: boolean;
  /** Tela estreita: composição em pé e menos partículas. */
  estreita: boolean;
  /** Relógio usado pelas cenas que mudam com a hora (dá para fixar nos testes). */
  agora?: () => Date;
};

export interface Cena {
  redimensionar(largura: number, altura: number): void;
  desenhar(ctx: CanvasRenderingContext2D, t: number, dt: number, ponteiro: Ponteiro): void;
  clicar?(x: number, y: number): void;
}

/** Gerador pseudoaleatório com semente: a mesma cena sai igual em todo recarregamento. */
export function sorteador(semente: number) {
  let s = semente >>> 0;
  return function aleatorio(min = 0, max = 1) {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = s;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    const u = ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    return min + u * (max - min);
  };
}

export const aleatorio = (min = 0, max = 1) => min + Math.random() * (max - min);
export const limitar = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Um brilho redondo, pronto para ser copiado (drawImage) quantas vezes for preciso. */
export function brilho(rgb: string, tamanho = 64, miolo = 0.18): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = tamanho;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  const meio = tamanho / 2;
  const g = ctx.createRadialGradient(meio, meio, 0, meio, meio, meio);
  g.addColorStop(0, `rgba(${rgb},1)`);
  g.addColorStop(miolo, `rgba(${rgb},0.85)`);
  g.addColorStop(0.45, `rgba(${rgb},0.22)`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, tamanho, tamanho);
  return c;
}

/** Estrela de quatro pontas (faísca). */
export function faisca(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  const fino = r * 0.22;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + fino, y - fino, x + r, y);
  ctx.quadraticCurveTo(x + fino, y + fino, x, y + r);
  ctx.quadraticCurveTo(x - fino, y + fino, x - r, y);
  ctx.quadraticCurveTo(x - fino, y - fino, x, y - r);
  ctx.closePath();
  ctx.fill();
}

/** Folha simples (duas curvas), já rotacionada. */
export function folha(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tamanho: number,
  angulo: number,
  cor: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angulo);
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.moveTo(-tamanho, 0);
  ctx.quadraticCurveTo(0, -tamanho * 0.75, tamanho, 0);
  ctx.quadraticCurveTo(0, tamanho * 0.75, -tamanho, 0);
  ctx.fill();
  ctx.restore();
}

// ---------- Efeitos presos à imagem da capa ----------

/** Tamanho original das capas dos ambientes especiais. */
const CAPA = { largura: 1672, altura: 941 };

/**
 * A capa é mostrada com background-size: cover e background-position: right
 * center. Esta conta faz o mesmo, para um ponto da imagem (em frações de 0 a 1)
 * cair no lugar certo do canvas — é assim que o brilho fica em cima da janela.
 */
export function encaixe(largura: number, altura: number, retrato = false) {
  if (retrato) {
    // A capa móvel ocupa toda a largura e fica alinhada à base do hero.
    const h = largura * (1840 / 840);
    const oy = altura - h;
    return {
      escala: largura / 840,
      x: (fx: number) => fx * largura,
      y: (fy: number) => oy + fy * h,
      tam: (f: number) => f * largura,
    };
  }
  const escala = Math.max(largura / CAPA.largura, altura / CAPA.altura);
  const w = CAPA.largura * escala;
  const h = CAPA.altura * escala;
  const ox = largura - w;
  const oy = (altura - h) / 2;
  return {
    escala,
    x: (fx: number) => ox + fx * w,
    y: (fy: number) => oy + fy * h,
    /** Uma medida da imagem (fração da largura) em pixels do canvas. */
    tam: (f: number) => f * w,
  };
}
