import { useEffect, useState } from "react";

import encaixeCustom from "@/assets/plaza/custom/encaixe.json";
import encaixe from "@/assets/plaza/encaixe.json";
import type { EscolaAvatarCustom } from "@/lib/database.types";
import { CABELOS, CORES_CABELO, PELES, ROUPAS_CUSTOM, pecasValidas } from "./boneco-custom";

/**
 * O vestuário da Praça (rig humano-v1).
 *
 * Cabeça, roupa e máscara de pele são PNGs transparentes de 512 × 768 com a mesma
 * origem (src/assets/plaza/encaixe.json). O corpo é a pele tingida no tom do rosto,
 * com a roupa por cima; a cabeça vai por cima do corpo. Nada é esticado.
 *
 * "jaw" recorta o pescoço original e marca a mandíbula. "neck" posiciona
 * a base tingível da roupa. Cabeça e base são compostas na mesma textura,
 * tanto na pose parada como em cada quadro da caminhada.
 *
 * Para um rosto novo, registre o PNG e o tom-base da pele em "heads". Use o ID
 * da matrícula para um rosto de catálogo, ou "github" para um retrato pessoal.
 * Se a roupa expõe pele, registre também a máscara correspondente em "outfits".
 * "walk" usa 5 colunas de 160 × 240 por direção (direita acima, esquerda abaixo).
 * A coluna 0 é a pose parada, e as colunas 1–4 formam o ciclo de 110 ms por quadro.
 */
const URLS = import.meta.glob<string>("../assets/plaza/**/*.png", {
  eager: true,
  query: "?url",
  import: "default",
});

function url(caminho: string): string | undefined {
  return URLS[`../assets/plaza/${caminho}`];
}

export const QUADRO = encaixe.frame;
type Textura = { tecido: string; mascara?: string };
type ArquivosDaTextura = { clothes: string; skinMask?: string };
type Mandibula = { x: number; y: number; cut: string };
type Ponto = { x: number; y: number };
type EncaixeCustom = { olhoEsquerdo: Ponto; olhoDireito: Ponto; laco: Ponto };
type EncaixeDaGola = {
  x: number;
  y: number;
  width: number;
  opening?: { cy: number; rx: number; ry: number };
};
type RegistroDaRoupa = ArquivosDaTextura & {
  id: string;
  name: string;
  walk?: ArquivosDaTextura;
  neck: EncaixeDaGola;
};

export type Cabeca = {
  id: string;
  nome: string;
  pele: string;
  imagem: string;
  github?: string;
  mandibula: Mandibula;
  custom?: EncaixeCustom;
};
export type Roupa = Textura & {
  id: string;
  nome: string;
  caminhada?: Textura;
  gola: EncaixeDaGola;
};

function textura(arquivos: ArquivosDaTextura): Textura | null {
  const tecido = url(arquivos.clothes);
  if (!tecido) return null;
  if (!arquivos.skinMask) return { tecido };
  const mascara = url(arquivos.skinMask);
  return mascara ? { tecido, mascara } : null;
}

export const CABECAS: Cabeca[] = encaixe.heads.flatMap((h) => {
  const imagem = url(h.path);
  if (!imagem) return [];
  const cabeca = { id: h.id, nome: h.name, pele: h.skinBase, imagem, mandibula: h.jaw };
  return [
    {
      ...cabeca,
      ...("github" in h && h.github ? { github: h.github } : {}),
    },
  ];
});

export const CABECAS_CUSTOM: Cabeca[] = encaixeCustom.flatMap((h) => {
  const imagem = url(`custom/${h.id}.png`);
  const nome = CABELOS[h.id as keyof typeof CABELOS];
  return imagem && nome
    ? [
        {
          id: `custom-${h.id}`,
          nome,
          pele: h.pele,
          imagem,
          mandibula: { ...h.mandibula, cut: "" },
          custom: { olhoEsquerdo: h.olhoEsquerdo, olhoDireito: h.olhoDireito, laco: h.laco },
        },
      ]
    : [];
});

export const ROUPAS: Roupa[] = encaixe.outfits.flatMap((o: RegistroDaRoupa) => {
  const parada = textura(o);
  if (!parada) return [];
  const caminhada = o.walk && textura(o.walk);
  return [
    {
      id: o.id,
      nome: o.name,
      ...parada,
      ...(caminhada ? { caminhada } : {}),
      gola: o.neck,
    },
  ];
});

export function buscarCabeca(id: string | null | undefined) {
  return (id?.startsWith("custom-") ? CABECAS_CUSTOM : CABECAS).find((c) => c.id === id) ?? null;
}
export function buscarRoupa(id: string | null | undefined) {
  return ROUPAS.find((r) => r.id === id) ?? null;
}

/** O mesmo avatar da matrícula pode ser escolhido por várias pessoas. */
export function sugestaoDeCabeca(github: string, idDaMatricula: string | null): string | null {
  return CABECAS.find((c) => c.github === github.toLowerCase())?.id ?? idDaMatricula;
}

/** Como o avatarzinho de alguém aparece: pronto (rosto + roupa) ou customizado. */
export type Aparencia =
  { tipo: "pronto"; cabeca: string; roupa: string } | { tipo: "custom"; pecas: EscolaAvatarCustom };

type Personalizacao = { pele: string; cabelo: string; detalhe: string; corDoLaco: string };

export function montarPecas(pecas: EscolaAvatarCustom, corDaCasa?: string) {
  const p = pecasValidas(pecas);
  return {
    cabeca: `custom-${p.cabelo}`,
    roupa: ROUPAS_CUSTOM[p.roupa]!,
    personalizacao: {
      pele: PELES[p.pele]!,
      cabelo: CORES_CABELO[p.cor]!,
      detalhe: p.detalhe,
      corDoLaco: p.detalhe === "laco" ? (corDaCasa ?? "#cbb8e6") : "",
    },
  };
}

/** A aparência guardada na ficha (ou na turma). Sem nada válido, null (o provisório). */
export function aparenciaDe(dados: {
  avatarzinho: string | null;
  roupa?: string | null;
  avatar_custom?: EscolaAvatarCustom | null;
}): Aparencia | null {
  if (dados.avatarzinho === "custom" && dados.avatar_custom)
    return { tipo: "custom", pecas: dados.avatar_custom };
  const cabeca = buscarCabeca(dados.avatarzinho);
  if (!cabeca) return null;
  const roupa = buscarRoupa(dados.roupa) ?? ROUPAS[0];
  return roupa ? { tipo: "pronto", cabeca: cabeca.id, roupa: roupa.id } : null;
}

/**
 * Quanto a luz da máscara escurece ou clareia o tom da pele (mesma conta da prévia):
 * cinza < 84 é contorno; o resto é a luz da pele.
 */
export function fatorDaPele(cinza: number): number {
  return cinza < 84 ? 0.18 + (0.61 * cinza) / 84 : 0.64 + (0.46 * cinza) / 255;
}

export function hexParaRgb(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Pinta a máscara de pele no tom do rosto (RGBA, no lugar). */
export function tingirPele(pixels: Uint8ClampedArray, pele: string) {
  const [r, g, b] = hexParaRgb(pele);
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] === 0) continue;
    const f = fatorDaPele(pixels[i]!);
    pixels[i] = Math.min(255, r * f);
    pixels[i + 1] = Math.min(255, g * f);
    pixels[i + 2] = Math.min(255, b * f);
  }
}

function carregar(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

const QUADROS = 5;
const LINHAS = 2;
// A mesma subida que os troncos já têm nas colunas 2 e 4 dos atlases.
const SUBIDA = [0, 0, -7.68, 0, -7.68] as const;
const CABECAS_RECORTADAS = new Map<string, Promise<HTMLCanvasElement>>();
const SPRITES = new Map<string, Promise<string>>();

function recortarCabeca(cabeca: Cabeca): Promise<HTMLCanvasElement> {
  const pronto = CABECAS_RECORTADAS.get(cabeca.id);
  if (pronto) return pronto;
  const recorte = carregar(cabeca.imagem).then((imagem) => {
    const tela = document.createElement("canvas");
    tela.width = QUADRO.width;
    tela.height = QUADRO.height;
    const ctx = tela.getContext("2d");
    if (!ctx) throw new Error("Sem canvas.");
    ctx.drawImage(imagem, 0, 0, tela.width, tela.height);
    if (cabeca.mandibula.cut) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.fill(new Path2D(cabeca.mandibula.cut));
    }
    return tela;
  });
  CABECAS_RECORTADAS.set(cabeca.id, recorte);
  recorte.catch(() => CABECAS_RECORTADAS.delete(cabeca.id));
  return recorte;
}

function colorirCabeca(recorte: HTMLCanvasElement, cabeca: Cabeca, cores: Personalizacao) {
  const encaixe = cabeca.custom;
  if (!encaixe) return recorte;
  const tela = document.createElement("canvas");
  tela.width = recorte.width;
  tela.height = recorte.height;
  const ctx = tela.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Sem canvas.");
  ctx.drawImage(recorte, 0, 0);
  const imagem = ctx.getImageData(0, 0, tela.width, tela.height);
  const pele = hexParaRgb(cores.pele);
  const cabelo = hexParaRgb(cores.cabelo);
  const [pr, pg, pb] = hexParaRgb(cabeca.pele);
  const luzBase = pr * 0.3 + pg * 0.59 + pb * 0.11;
  const pixels = imagem.data;
  // A arte separa a pele quente do cabelo em tons frios. A luminância mantém o sombreado.
  for (let i = 0; i < pixels.length; i += 4) {
    if (!pixels[i + 3]) continue;
    const r = pixels[i]!;
    const g = pixels[i + 1]!;
    const b = pixels[i + 2]!;
    const luz = r * 0.3 + g * 0.59 + b * 0.11;
    const ePele = r - g >= 13 && g - b >= 12;
    const eCabelo = b - r >= 7;
    if (!ePele && !eCabelo) continue;
    const tom = ePele ? pele : cabelo;
    const fator = ePele ? luz / luzBase : 0.26 + luz / 150;
    for (let canal = 0; canal < 3; canal++) pixels[i + canal] = Math.round(tom[canal]! * fator);
  }
  ctx.putImageData(imagem, 0, 0);
  desenharDetalhe(ctx, encaixe, cores);
  return tela;
}

function desenharDetalhe(
  ctx: CanvasRenderingContext2D,
  { olhoEsquerdo, olhoDireito, laco }: EncaixeCustom,
  { detalhe, corDoLaco }: Personalizacao,
) {
  ctx.strokeStyle = "#241b21";
  ctx.lineWidth = 5;
  if (detalhe === "oculos") {
    const raio = (olhoDireito.x - olhoEsquerdo.x) * 0.42;
    ctx.beginPath();
    ctx.moveTo(olhoEsquerdo.x + raio, olhoEsquerdo.y);
    ctx.lineTo(olhoDireito.x - raio, olhoDireito.y);
    ctx.stroke();
    ctx.fillStyle = "#ffecd521";
    for (const olho of [olhoEsquerdo, olhoDireito]) {
      ctx.beginPath();
      ctx.ellipse(olho.x, olho.y, raio, raio * 0.83, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (detalhe === "laco") {
    ctx.translate(laco.x, laco.y);
    ctx.rotate(-0.22);
    ctx.fillStyle = corDoLaco;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-29, -33, -33, -13);
    ctx.quadraticCurveTo(-37, 14, 0, 0);
    ctx.quadraticCurveTo(28, -30, 32, -11);
    ctx.quadraticCurveTo(35, 14, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, -1, 8, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

/** Um recorte por rosto, reaproveitado no seletor e em qualquer roupa. */
export function useMiniaturaDaCabeca(cabeca: Cabeca): string | null {
  const [miniatura, setMiniatura] = useState<string | null>(null);
  useEffect(() => {
    let vivo = true;
    recortarCabeca(cabeca)
      .then((recorte) => vivo && setMiniatura(recorte.toDataURL("image/png")))
      .catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, [cabeca]);
  return miniatura;
}

function desenharBase(ctx: CanvasRenderingContext2D, gola: EncaixeDaGola, pele: string) {
  const { x, y, width } = gola;
  const raio = width / 2;
  const sombreado = hexParaRgb(pele).map((canal) => Math.round(canal * 0.74));
  const luz = ctx.createLinearGradient(x, y - 22, x, y + 10);
  luz.addColorStop(0, "rgb(" + sombreado.join(" ") + ")");
  luz.addColorStop(0.65, pele);
  luz.addColorStop(1, pele);

  ctx.beginPath();
  ctx.moveTo(x - raio, y - 28);
  ctx.lineTo(x + raio, y - 28);
  ctx.bezierCurveTo(x + raio, y - 12, x + raio - 4, y - 3, x + raio - 1, y + 7);
  ctx.quadraticCurveTo(x, y + 15, x - raio + 1, y + 7);
  ctx.bezierCurveTo(x - raio + 4, y - 3, x - raio, y - 12, x - raio, y - 28);
  ctx.fillStyle = luz;
  ctx.fill();
}

function montarPose(
  ctx: CanvasRenderingContext2D,
  recorte: HTMLCanvasElement,
  mandibula: Mandibula,
  gola: EncaixeDaGola,
  pele: string,
) {
  // Na gola alta, a base também ocupa o miolo da abertura pintada.
  const boca = gola.opening;
  if (boca) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(gola.x, boca.cy - 1, boca.rx - 2, boca.ry, 0, 0, Math.PI * 2);
    ctx.clip();
    desenharBase(ctx, gola, pele);
    ctx.restore();
  }

  ctx.drawImage(recorte, gola.x - mandibula.x, gola.y - 10 - mandibula.y);
}

function emCadaQuadro(ctx: CanvasRenderingContext2D, caminhada: boolean, desenhar: () => void) {
  const colunas = caminhada ? QUADROS : 1;
  const linhas = caminhada ? LINHAS : 1;
  const largura = ctx.canvas.width / colunas;
  const altura = ctx.canvas.height / linhas;
  for (let linha = 0; linha < linhas; linha++) {
    for (let coluna = 0; coluna < colunas; coluna++) {
      const x = coluna * largura;
      const y = linha * altura;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, largura, altura);
      ctx.clip();
      ctx.translate(x, y);
      ctx.scale(largura / QUADRO.width, altura / QUADRO.height);
      if (linha === 1) {
        ctx.translate(QUADRO.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.translate(0, SUBIDA[coluna]!);
      desenhar();
      ctx.restore();
    }
  }
}

/** A roupa e o rosto na mesma imagem, para os dois se moverem no mesmo quadro. */
export function montarAvatar(
  cabecaId: string,
  roupaId: string,
  caminhada = false,
  personalizacao?: Personalizacao,
): Promise<string> {
  const cabeca = buscarCabeca(cabecaId);
  const roupa = buscarRoupa(roupaId);
  const arquivos = caminhada ? roupa?.caminhada : roupa;
  if (!cabeca || !roupa || !arquivos) {
    return Promise.reject(new Error("Rosto ou roupa desconhecidos."));
  }

  const chave = chaveDoSprite(cabecaId, roupaId, caminhada, personalizacao);
  const pronto = SPRITES.get(chave);
  if (pronto) return pronto;
  const promessa = (async () => {
    const { tecido, mascara } = arquivos;
    const [tecidoBase, peleBase, rosto] = await Promise.all([
      carregar(tecido),
      mascara ? carregar(mascara) : null,
      recortarCabeca(cabeca),
    ]);
    const peleDoAvatar = personalizacao?.pele ?? cabeca.pele;
    const recorte = personalizacao ? colorirCabeca(rosto, cabeca, personalizacao) : rosto;
    const tela = document.createElement("canvas");
    tela.width = tecidoBase.naturalWidth;
    tela.height = tecidoBase.naturalHeight;
    const ctx = tela.getContext("2d", { willReadFrequently: !!peleBase });
    if (!ctx) throw new Error("Sem canvas.");
    if (peleBase) {
      ctx.drawImage(peleBase, 0, 0);
      const pele = ctx.getImageData(0, 0, tela.width, tela.height);
      tingirPele(pele.data, peleDoAvatar);
      ctx.putImageData(pele, 0, 0);
    }
    emCadaQuadro(ctx, caminhada, () => desenharBase(ctx, roupa.gola, peleDoAvatar));
    ctx.drawImage(tecidoBase, 0, 0);
    emCadaQuadro(ctx, caminhada, () =>
      montarPose(ctx, recorte, cabeca.mandibula, roupa.gola, peleDoAvatar),
    );
    return tela.toDataURL("image/png");
  })();
  SPRITES.set(chave, promessa);
  if (SPRITES.size > 64) SPRITES.delete(SPRITES.keys().next().value!);
  promessa.catch(() => {
    if (SPRITES.get(chave) === promessa) SPRITES.delete(chave);
  });
  return promessa;
}

function chaveDoSprite(cabeca: string, roupa: string, caminhada: boolean, p?: Personalizacao) {
  return [cabeca, roupa, caminhada, p?.pele, p?.cabelo, p?.detalhe, p?.corDoLaco].join("|");
}

export function useSprite(
  cabecaId: string | null,
  roupaId: string | null,
  caminhada = false,
  personalizacao?: Personalizacao,
): string | null {
  const [sprite, setSprite] = useState<{ chave: string; url: string } | null>(null);
  const { pele, cabelo, detalhe, corDoLaco } = personalizacao ?? {};
  const chave =
    cabecaId && roupaId ? chaveDoSprite(cabecaId, roupaId, caminhada, personalizacao) : null;
  useEffect(() => {
    if (!chave || !cabecaId || !roupaId) return;
    let vivo = true;
    const cores =
      pele && cabelo
        ? { pele, cabelo, detalhe: detalhe ?? "", corDoLaco: corDoLaco ?? "" }
        : undefined;
    montarAvatar(cabecaId, roupaId, caminhada, cores)
      .then((url) => vivo && setSprite({ chave, url }))
      .catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, [cabecaId, cabelo, caminhada, chave, corDoLaco, detalhe, pele, roupaId]);
  return sprite?.chave === chave ? sprite.url : null;
}
