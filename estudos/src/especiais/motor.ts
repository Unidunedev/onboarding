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
export const misturar = (a: number, b: number, t: number) => a + (b - a) * t;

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

export function hexParaRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Mistura duas cores hex: devolve "rgb(...)". */
export function corEntre(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexParaRgb(a);
  const [r2, g2, b2] = hexParaRgb(b);
  const k = limitar(t, 0, 1);
  return `rgb(${Math.round(misturar(r1, r2, k))},${Math.round(misturar(g1, g2, k))},${Math.round(misturar(b1, b2, k))})`;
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

/** Altura de uma colina feita de senos, para casas e cercas pousarem nela. */
export type Onda = { amp: number; freq: number; fase: number };
export function alturaDaOnda(base: number, ondas: Onda[], x: number): number {
  let y = base;
  for (const o of ondas) y += Math.sin(x * o.freq + o.fase) * o.amp;
  return y;
}

// ---------- Pintura: camadas desenhadas uma vez só ----------

/**
 * Uma camada pintada fora da tela. A ilustração parada (montanhas, casas,
 * a cidadela) é desenhada uma vez, com muito detalhe, e depois só copiada
 * a cada quadro, com os efeitos animados por cima.
 */
export function camada(largura: number, altura: number, escala: number) {
  const tela = document.createElement("canvas");
  tela.width = Math.max(1, Math.round(largura * escala));
  tela.height = Math.max(1, Math.round(altura * escala));
  const ctx = tela.getContext("2d");
  if (ctx) ctx.setTransform(escala, 0, 0, escala, 0, 0);
  return { tela, ctx };
}

/** Escala das camadas pintadas: nítida o bastante, sem gastar memória à toa. */
export function escalaDaPintura(mini: boolean) {
  if (mini) return 1;
  return Math.min(1.5, typeof window === "undefined" ? 1 : window.devicePixelRatio || 1);
}

let ladrilhoDeGrao: HTMLCanvasElement | null = null;
/** Grão de papel por cima da pintura: tira a cara de "vetor liso". */
export function grao(ctx: CanvasRenderingContext2D, largura: number, altura: number, forca = 0.06) {
  if (!ladrilhoDeGrao) {
    ladrilhoDeGrao = document.createElement("canvas");
    ladrilhoDeGrao.width = ladrilhoDeGrao.height = 160;
    const c = ladrilhoDeGrao.getContext("2d");
    if (c) {
      const img = c.createImageData(160, 160);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.random() * 255;
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      c.putImageData(img, 0, 0);
    }
  }
  const padrao = ctx.createPattern(ladrilhoDeGrao, "repeat");
  if (!padrao) return;
  ctx.save();
  // Só por cima do que já foi pintado (as partes transparentes ficam limpas).
  ctx.globalAlpha = forca;
  ctx.globalCompositeOperation = "source-atop";
  ctx.fillStyle = padrao;
  ctx.fillRect(0, 0, largura, altura);
  ctx.restore();
}

/** Uma copa de árvore (ou moita) feita de dezenas de pinceladas. */
export function copa(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  raio: number,
  cores: string[],
  sorte: (a?: number, b?: number) => number,
  luz = "rgba(225,240,170,0.22)",
) {
  const n = Math.max(14, Math.round(raio * 1.4));
  for (let i = 0; i < n; i++) {
    const ang = sorte(0, Math.PI * 2);
    const dist = Math.sqrt(sorte(0, 1)) * raio;
    const r = raio * sorte(0.22, 0.42);
    ctx.fillStyle = cores[Math.floor(sorte(0, cores.length))] ?? "#3a5a30";
    ctx.beginPath();
    ctx.ellipse(
      x + Math.cos(ang) * dist,
      y + Math.sin(ang) * dist * 0.8,
      r,
      r * 0.85,
      sorte(0, 3),
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  // Luz batendo em cima e à esquerda.
  ctx.fillStyle = luz;
  for (let i = 0; i < n / 3; i++) {
    const ang = sorte(Math.PI * 1.05, Math.PI * 1.7);
    const dist = sorte(0.45, 0.9) * raio;
    const r = raio * sorte(0.08, 0.16);
    ctx.beginPath();
    ctx.ellipse(
      x + Math.cos(ang) * dist,
      y + Math.sin(ang) * dist * 0.8,
      r,
      r * 0.7,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
}

/** Crista de montanha com picos irregulares (deslocamento do ponto médio). */
export function crista(
  largura: number,
  base: number,
  altura: number,
  rugosidade: number,
  sorte: (a?: number, b?: number) => number,
): [number, number][] {
  let pontos: [number, number][] = [
    [-40, base - sorte(0.2, 0.6) * altura],
    [largura + 40, base - sorte(0.2, 0.6) * altura],
  ];
  let desloc = altura * 0.9;
  for (let nivel = 0; nivel < 8; nivel++) {
    const novos: [number, number][] = [];
    for (let i = 0; i < pontos.length - 1; i++) {
      const a = pontos[i];
      const b = pontos[i + 1];
      if (!a || !b) continue;
      novos.push(a);
      const meioY = (a[1] + b[1]) / 2 + sorte(-1, 1) * desloc;
      novos.push([(a[0] + b[0]) / 2, Math.min(base, Math.max(base - altura * 1.2, meioY))]);
    }
    const ultimo = pontos[pontos.length - 1];
    if (ultimo) novos.push(ultimo);
    pontos = novos;
    desloc *= rugosidade;
  }
  return pontos;
}
