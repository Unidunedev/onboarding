import { useEffect, useState } from "react";

import encaixe from "@/assets/plaza/encaixe.json";
import type { EscolaAvatarCustom } from "@/lib/database.types";

/**
 * O vestuário da Praça (rig humano-v1).
 *
 * Cabeça, roupa e máscara de pele são PNGs transparentes de 512 × 768 com a mesma
 * origem (src/assets/plaza/encaixe.json). O corpo é a pele tingida no tom do rosto,
 * com a roupa por cima; a cabeça vai por cima do corpo. Nada é esticado.
 *
 * Nas roupas de gola fechada ("neckOpening", a boca da gola), o pescoço abaixo da
 * gola só fica por cima da roupa dentro dessa boca; o resto vai para baixo da roupa,
 * senão um pescoço mais grosso que a gola cobre o colarinho e o rosto parece flutuar.
 * A máscara do pescoço de cada rosto fica em pescocos/<id>.png
 * (scripts/plaza-pescocos.py refaz as máscaras e as bocas).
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
export const ENCAIXE = encaixe.anchors;

type Textura = { tecido: string; mascara?: string };
type ArquivosDaTextura = { clothes: string; skinMask?: string };
/** A boca de uma gola fechada: elipse no quadro de 512 × 768. */
export type BocaDaGola = { cx: number; cy: number; rx: number; ry: number };
type RegistroDaRoupa = ArquivosDaTextura & {
  id: string;
  name: string;
  walk?: ArquivosDaTextura;
  neckOpening?: BocaDaGola;
};

export type Cabeca = {
  id: string;
  nome: string;
  pele: string;
  imagem: string;
  github?: string;
  /** A máscara do pescoço (pescocos/<id>.png), quando existe. */
  pescoco?: string;
};
export type Roupa = Textura & {
  id: string;
  nome: string;
  caminhada?: Textura;
  boca?: BocaDaGola;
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
  const cabeca = { id: h.id, nome: h.name, pele: h.skinBase, imagem };
  const pescoco = url(`pescocos/${h.id}.png`);
  return [
    {
      ...cabeca,
      ...("github" in h && h.github ? { github: h.github } : {}),
      ...(pescoco ? { pescoco } : {}),
    },
  ];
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
      ...(o.neckOpening ? { boca: o.neckOpening } : {}),
    },
  ];
});

export function buscarCabeca(id: string | null | undefined) {
  return CABECAS.find((c) => c.id === id) ?? null;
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

// Uma textura por combinação de rosto e roupa, reaproveitada até a próxima troca.
const CORPOS = new Map<string, Promise<string>>();

/** O corpo vestido (pele no tom do rosto + roupa), como imagem pronta para o <img>. */
export function montarCorpo(cabecaId: string, roupaId: string, caminhada = false): Promise<string> {
  const cabeca = buscarCabeca(cabecaId);
  const roupa = buscarRoupa(roupaId);
  const arquivos = caminhada ? roupa?.caminhada : roupa;
  if (!cabeca || !arquivos) return Promise.reject(new Error("Rosto ou roupa desconhecidos."));
  const { tecido, mascara } = arquivos;
  if (!mascara) return Promise.resolve(tecido);

  const chave = `${cabecaId}|${roupaId}|${caminhada}`;
  const pronto = CORPOS.get(chave);
  if (pronto) return pronto;
  const promessa = (async () => {
    const [peleBase, tecidoBase] = await Promise.all([carregar(mascara), carregar(tecido)]);
    const tela = document.createElement("canvas");
    tela.width = tecidoBase.naturalWidth;
    tela.height = tecidoBase.naturalHeight;
    const ctx = tela.getContext("2d");
    if (!ctx) throw new Error("Sem canvas.");
    ctx.drawImage(peleBase, 0, 0);
    const pele = ctx.getImageData(0, 0, tela.width, tela.height);
    tingirPele(pele.data, cabeca.pele);
    ctx.putImageData(pele, 0, 0);
    ctx.drawImage(tecidoBase, 0, 0);
    return tela.toDataURL("image/png");
  })();
  promessa.catch(() => CORPOS.delete(chave));
  CORPOS.set(chave, promessa);
  return promessa;
}

export function useCorpo(
  cabecaId: string | null,
  roupaId: string | null,
  caminhada = false,
): string | null {
  const [corpo, setCorpo] = useState<{ chave: string; url: string } | null>(null);
  const chave = cabecaId && roupaId ? `${cabecaId}|${roupaId}|${caminhada}` : null;
  useEffect(() => {
    if (!chave || !cabecaId || !roupaId) return;
    let vivo = true;
    montarCorpo(cabecaId, roupaId, caminhada)
      .then((u) => vivo && setCorpo({ chave, url: u }))
      .catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, [cabecaId, caminhada, chave, roupaId]);
  return corpo?.chave === chave ? corpo.url : null;
}

/**
 * Tira do rosto (RGBA, no lugar) o pescoço que deve ir para baixo da roupa:
 * o que a máscara marca abaixo da gola e fora da boca dela. Devolve esses pixels,
 * para a camada que fica por baixo do corpo.
 */
export function separarPescoco(
  rosto: Uint8ClampedArray,
  mascara: Uint8ClampedArray,
  largura: number,
  boca: BocaDaGola,
  gola: number,
): Uint8ClampedArray {
  const pescoco = new Uint8ClampedArray(rosto.length);
  const altura = rosto.length / 4 / largura;
  for (let y = Math.max(0, gola); y < altura; y++) {
    const dy = (y - boca.cy) / boca.ry;
    for (let x = 0; x < largura; x++) {
      const i = (y * largura + x) * 4;
      if (mascara[i + 3] === 0 || rosto[i + 3] === 0) continue;
      const dx = (x - boca.cx) / boca.rx;
      if (dx * dx + dy * dy <= 1) continue;
      pescoco.set(rosto.subarray(i, i + 4), i);
      rosto.fill(0, i, i + 4);
    }
  }
  return pescoco;
}

/** A cabeça para uma roupa: o rosto por cima e, se a gola é fechada, o pescoço por baixo. */
export type PartesDaCabeca = { cabeca: string; pescoco: string | null };

const PARTES = new Map<string, Promise<PartesDaCabeca>>();

export function montarCabeca(cabecaId: string, roupaId: string): Promise<PartesDaCabeca> {
  const cabeca = buscarCabeca(cabecaId);
  const roupa = buscarRoupa(roupaId);
  if (!cabeca || !roupa) return Promise.reject(new Error("Rosto ou roupa desconhecidos."));
  const { pescoco: mascara } = cabeca;
  const { boca } = roupa;
  if (!mascara || !boca) return Promise.resolve({ cabeca: cabeca.imagem, pescoco: null });

  const chave = `${cabecaId}|${roupaId}`;
  const pronto = PARTES.get(chave);
  if (pronto) return pronto;
  const promessa = (async () => {
    const [rosto, mascaraBase] = await Promise.all([carregar(cabeca.imagem), carregar(mascara)]);
    const tela = document.createElement("canvas");
    tela.width = rosto.naturalWidth;
    tela.height = rosto.naturalHeight;
    const ctx = tela.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("Sem canvas.");
    ctx.drawImage(mascaraBase, 0, 0);
    const marcas = ctx.getImageData(0, 0, tela.width, tela.height);
    ctx.clearRect(0, 0, tela.width, tela.height);
    ctx.drawImage(rosto, 0, 0);
    const pixels = ctx.getImageData(0, 0, tela.width, tela.height);
    const baixo = separarPescoco(pixels.data, marcas.data, tela.width, boca, ENCAIXE.gola.y);
    ctx.putImageData(pixels, 0, 0);
    const cima = tela.toDataURL("image/png");
    const camada = ctx.createImageData(tela.width, tela.height);
    camada.data.set(baixo);
    ctx.putImageData(camada, 0, 0);
    return { cabeca: cima, pescoco: tela.toDataURL("image/png") };
  })();
  promessa.catch(() => PARTES.delete(chave));
  PARTES.set(chave, promessa);
  return promessa;
}

export function useCabeca(cabecaId: string | null, roupaId: string | null): PartesDaCabeca | null {
  const [partes, setPartes] = useState<{ chave: string; valor: PartesDaCabeca } | null>(null);
  const chave = cabecaId && roupaId ? `${cabecaId}|${roupaId}` : null;
  useEffect(() => {
    if (!chave || !cabecaId || !roupaId) return;
    let vivo = true;
    montarCabeca(cabecaId, roupaId)
      .then((valor) => vivo && setPartes({ chave, valor }))
      .catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, [cabecaId, chave, roupaId]);
  return partes?.chave === chave ? partes.valor : null;
}
