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
 * Para um rosto novo: o PNG em src/assets/plaza/cabecas/<id>.png (o id é o da
 * matrícula, ex.: feminino-07) e uma linha em "heads" do encaixe.json com o tom-base da pele.
 * Para uma roupa nova: roupas/<id>.png, mascaras-pele/<id>.png e uma linha em "outfits".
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

export type Cabeca = { id: string; nome: string; pele: string; imagem: string };
export type Roupa = { id: string; nome: string; tecido: string; mascara: string };

export const CABECAS: Cabeca[] = encaixe.heads.flatMap((h) => {
  const imagem = url(h.path);
  return imagem ? [{ id: h.id, nome: h.name, pele: h.skinBase, imagem }] : [];
});

export const ROUPAS: Roupa[] = encaixe.outfits.flatMap((o) => {
  const tecido = url(o.clothes);
  const mascara = url(o.skinMask);
  return tecido && mascara ? [{ id: o.id, nome: o.name, tecido, mascara }] : [];
});

export function buscarCabeca(id: string | null | undefined) {
  return CABECAS.find((c) => c.id === id) ?? null;
}
export function buscarRoupa(id: string | null | undefined) {
  return ROUPAS.find((r) => r.id === id) ?? null;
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
export function montarCorpo(cabecaId: string, roupaId: string): Promise<string> {
  const chave = `${cabecaId}|${roupaId}`;
  const pronto = CORPOS.get(chave);
  if (pronto) return pronto;
  const promessa = (async () => {
    const cabeca = buscarCabeca(cabecaId);
    const roupa = buscarRoupa(roupaId);
    if (!cabeca || !roupa) throw new Error("Rosto ou roupa desconhecidos.");
    const [mascara, tecido] = await Promise.all([carregar(roupa.mascara), carregar(roupa.tecido)]);
    const tela = document.createElement("canvas");
    tela.width = QUADRO.width;
    tela.height = QUADRO.height;
    const ctx = tela.getContext("2d");
    if (!ctx) throw new Error("Sem canvas.");
    ctx.drawImage(mascara, 0, 0);
    const pele = ctx.getImageData(0, 0, tela.width, tela.height);
    tingirPele(pele.data, cabeca.pele);
    ctx.putImageData(pele, 0, 0);
    ctx.drawImage(tecido, 0, 0);
    return tela.toDataURL("image/png");
  })();
  promessa.catch(() => CORPOS.delete(chave));
  CORPOS.set(chave, promessa);
  return promessa;
}

export function useCorpo(cabecaId: string | null, roupaId: string | null): string | null {
  const [corpo, setCorpo] = useState<{ chave: string; url: string } | null>(null);
  const chave = cabecaId && roupaId ? `${cabecaId}|${roupaId}` : "";
  useEffect(() => {
    if (!cabecaId || !roupaId) return;
    let vivo = true;
    montarCorpo(cabecaId, roupaId)
      .then((u) => vivo && setCorpo({ chave: `${cabecaId}|${roupaId}`, url: u }))
      .catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, [cabecaId, roupaId]);
  return corpo?.chave === chave ? corpo.url : null;
}
