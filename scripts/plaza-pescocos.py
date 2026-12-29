#!/usr/bin/env python3
"""Pescoços do vestuário da Praça (rig humano-v1).

Os rostos vêm com o pescoço inteiro desenhado, e alguns são mais grossos ou mais
compridos que a gola das roupas fechadas: por cima da roupa, o pescoço cobre a
gola e o rosto parece flutuar. Este script prepara o encaixe:

  1. pescocos/<id>.png — a máscara do pescoço de cada rosto (a pele que sobe da
     base até o contorno do queixo, com o contorno das laterais). O queixo, o
     cabelo e os brincos ficam fora.
  2. "neckOpening" em cada roupa de gola fechada no encaixe.json — a boca da gola,
     uma elipse (cx, cy, rx, ry). No app, abaixo da gola o pescoço só fica por
     cima da roupa dentro dessa boca; o resto vai para baixo da roupa.

Roupas de gola aberta (decote, camisa aberta) não recebem "neckOpening" e
continuam com o rosto inteiro por cima. Para mudar à mão, edite os números no
encaixe.json; para refazer tudo depois de um rosto ou roupa nova, rode de novo:

  python3 scripts/plaza-pescocos.py src/assets/plaza
"""
import json
import sys
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image

CX = 256


def rgba(caminho):
    return np.array(Image.open(caminho).convert("RGBA"))


def tom(hexa):
    return np.array([int(hexa[i:i + 2], 16) for i in (1, 3, 5)], np.float32)


def mascara_do_pescoco(cab, gola, pele_base):
    """A máscara (bool) do pescoço, ou None quando não dá para achar."""
    h, w = cab.shape[:2]
    a = cab[..., 3].astype(np.int32)
    rgb = cab[..., :3].astype(np.float32)
    meio = np.nonzero(a[:, CX] > 200)[0]
    if len(meio) == 0:
        return None
    fundo = int(meio.max())
    ref = tom(pele_base)
    soma = rgb.sum(-1) + 1e-6
    k = soma / ref.sum()
    cro = rgb / soma[..., None]
    pele = (a > 60) & (np.abs(cro - ref / ref.sum()).max(-1) < 0.08) & (k > 0.5) & (k < 1.4)
    # o queixo: subindo pelo meio a partir da base, o primeiro contorno escuro
    lum = rgb.mean(-1)
    teto = gola
    for y in range(fundo - 10, gola - 30, -1):
        if a[y, CX] > 200 and lum[y, CX - 8:CX + 9].mean() < 0.5 * ref.mean():
            teto = max(gola, y + 2)
            break
    m = np.zeros((h, w), bool)
    fila = deque()
    for y in range(gola + 2, fundo - 3):
        for x in range(CX - 8, CX + 9):
            if pele[y, x] and y >= teto:
                m[y, x] = True
                fila.append((y, x))
    while fila:
        y, x = fila.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if ny < teto or ny >= h or abs(nx - CX) > 55:
                continue
            if pele[ny, nx] and not m[ny, nx]:
                m[ny, nx] = True
                fila.append((ny, nx))
    if m.sum() < 200:
        return None
    # fecha cada linha entre as pontas do pescoço inteiro (colar, sombra, barba)
    linhas = np.nonzero(m.any(1))[0]
    colunas = np.nonzero(m.any(0))[0]
    cheio = np.zeros_like(m)
    cheio[linhas.min():linhas.max() + 1, colunas.min():colunas.max() + 1] = True
    cheio &= a > 0
    # o contorno das laterais e da base vai junto (nunca o do queixo, acima)
    junto = cheio.copy()
    for d in range(1, 6):
        junto[:, d:] |= cheio[:, :-d]
        junto[:, :-d] |= cheio[:, d:]
    lados = junto.copy()
    for d in range(1, 6):
        junto[d:, :] |= lados[:-d, :]
    return junto & (a > 0)


def boca_da_gola(roupa, gola):
    """A boca de uma gola fechada: elipse e linha da frente. None se for aberta."""
    a = roupa[..., 3] > 128
    lum = roupa[:, CX - 6:CX + 7, :3].astype(np.float32).mean((1, 2))
    # gola aberta: o meio fica sem tecido logo abaixo da gola
    if not a[gola + 4:gola + 14, CX].all():
        return None
    topo = int(np.nonzero(a[:, CX])[0].min())
    # o fundo escuro de dentro da gola e, logo abaixo, a borda clara da frente
    interior = float(np.median(lum[topo + 4:topo + 8]))
    frente = None
    for y in range(topo + 6, topo + 24):
        if lum[y] > max(interior * 1.25, interior + 20):
            frente = y - 1
            break
    if frente is None:
        return None
    meio_y = (topo + frente) / 2
    linha = a[int(round(meio_y))]
    e = CX
    while e > 0 and linha[e - 1]:
        e -= 1
    d = CX
    while d < linha.shape[0] - 1 and linha[d + 1]:
        d += 1
    rx = max(8, (d - e + 1) / 2 - 4)
    return {
        "cx": CX,
        "cy": round(meio_y, 1),
        "rx": round(rx, 1),
        "ry": round((frente - topo) / 2 + 1, 1),
    }


def main():
    base = Path(sys.argv[1] if len(sys.argv) > 1 else "src/assets/plaza")
    caminho = base / "encaixe.json"
    enc = json.loads(caminho.read_text(encoding="utf-8"))
    gola = enc["anchors"]["gola"]["y"]
    (base / "pescocos").mkdir(exist_ok=True)
    for h in enc["heads"]:
        m = mascara_do_pescoco(rgba(base / h["path"]), gola, h["skinBase"])
        destino = base / "pescocos" / f"{h['id']}.png"
        if m is None:
            print(f"rosto {h['id']}: pescoço não encontrado (fica inteiro por cima)")
            if destino.exists():
                destino.unlink()
            continue
        img = np.zeros(m.shape + (4,), np.uint8)
        img[m] = (255, 255, 255, 255)
        Image.fromarray(img).save(destino, optimize=True)
        print(f"rosto {h['id']}: pescoço com {int(m.sum())} px")
    for o in enc["outfits"]:
        boca = boca_da_gola(rgba(base / o["clothes"]), gola)
        if boca:
            o["neckOpening"] = boca
            print(f"roupa {o['id']}: gola fechada {boca}")
        else:
            o.pop("neckOpening", None)
            print(f"roupa {o['id']}: gola aberta")
    caminho.write_text(json.dumps(enc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
