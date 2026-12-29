"""Refaz patio-da-praca.jpg: o claustro com o lajedo de pedra no chão.

uso: python3 scripts/praca-patio.py src/assets/escola   (precisa de numpy e pillow)

Assa o lajedo de pedra no chão do claustro, na perspectiva da própria arte.
Ponto de fuga em (700, 207); o chão começa na base da arcada (y = 398)."""
import numpy as np
from PIL import Image, ImageFilter, ImageOps

import sys
BASE = (sys.argv[1] if len(sys.argv) > 1 else "src/assets/escola").rstrip("/") + "/"
fundo = Image.open(BASE + "claustro-da-praca.jpg").convert("RGB")  # 1400 x 933
W, H = fundo.size
VX, VY, CHAO = 700, 207, 398
pedra = Image.open(BASE + "pedra-do-patio.jpg").convert("RGB")  # 768 x 768

# textura grande, com os ladrilhos espelhados para não ter emenda
t = pedra
quad = Image.new("RGB", (1536, 1536))
quad.paste(t, (0, 0)); quad.paste(ImageOps.mirror(t), (768, 0))
quad.paste(ImageOps.flip(t), (0, 768)); quad.paste(ImageOps.flip(ImageOps.mirror(t)), (768, 768))
TW, TH = 9216, 4608
grande = Image.new("RGB", (TW, TH))
for y in range(0, TH, 1536):
    for x in range(0, TW, 1536):
        grande.paste(quad, (x, y))

ESC = 2  # desenha em 2x e reduz (menos serrilhado no fundo)
A = 760.0           # escala lateral (px de textura por unidade de x/(y-VY))
F = 900.0           # foco: quanto a profundidade "anda" por linha
CX, CZ = TW / 2 + 333, -700.0
# saída (x, y) em 2x -> textura: X = CX + A*(x/ESC - VX)/(y/ESC - VY); Z = A*F/(y/ESC - VY) + CZ
# forma projetiva: dividir tudo por D = (y/ESC - VY)/(-VY) = 1 - y/(ESC*VY)
h = -1.0 / (ESC * VY)
a1 = -(A / ESC) / VY
b1 = -(CX / ESC) / VY
c1 = (CX * VY + A * VX) / VY
d1 = 0.0
e1 = -(CZ / ESC) / VY
f1 = CZ - A * F / VY
saida = grande.transform((W * ESC, H * ESC), Image.PERSPECTIVE, (a1, b1, c1, d1, e1, f1, 0.0, h), Image.BICUBIC)
saida = saida.resize((W, H), Image.LANCZOS)

ys = np.arange(H)[:, None].astype(np.float32)
xs = np.arange(W)[None, :].astype(np.float32)
prof = np.clip((ys - CHAO) / (H - CHAO), 0, 1)  # 0 no fundo, 1 na frente

# o fundo da textura é mais fino: suaviza um pouco conforme a distância
borr = np.asarray(saida.filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32)
nit = np.asarray(saida).astype(np.float32)
mist = (1 - prof)[..., None] ** 2
tex = nit * (1 - mist) + borr * mist

# detalhe da pedra (luz relativa) sobre a cor e a luz da arte original
lum = tex.mean(-1, keepdims=True)
media = np.asarray(Image.fromarray(lum[..., 0].astype(np.uint8)).filter(ImageFilter.GaussianBlur(40))).astype(np.float32)[..., None]
detalhe = np.clip(lum / np.maximum(media, 1), 0.35, 1.6)
ori = np.asarray(fundo).astype(np.float32)
# tom da pedra (frio, de noite) misturado ao chão original
tom = np.array([150, 150, 172], np.float32)
pedra_noite = ori * 0.55 + tom * 0.45 * (ori.mean(-1, keepdims=True) / 70)
forca = 0.55 + 0.25 * prof[..., None]
novo = pedra_noite * (1 + (detalhe - 1) * forca)
# luz quente das janelas laterais e do centro (uma luz suave no meio do pátio)
cx_luz = np.exp(-(((xs - 700) / 520) ** 2) - (((ys - 520) / 220) ** 2))[..., None]
novo = novo * (0.86 + 0.22 * cx_luz) + np.array([40, 28, 10], np.float32) * 0.25 * cx_luz
# escurece a frente (a cena termina em sombra)
novo *= (1 - 0.35 * prof[..., None] ** 2.2)

# só no chão: abaixo da arcada e entre as paredes laterais
esq = CHAO + (150 - xs) * (52 / 150)   # base da parede da esquerda
dir_ = CHAO + (xs - 1250) * (52 / 150)
masc = (ys > CHAO + 2) & (ys > np.where(xs < 150, esq, -1)) & (ys > np.where(xs > 1250, dir_, -1))
masc = masc.astype(np.float32)
masc = np.asarray(Image.fromarray((masc * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))).astype(np.float32)[..., None] / 255
final = ori * (1 - masc) + novo * masc
Image.fromarray(np.clip(final, 0, 255).astype(np.uint8)).save(BASE + "patio-da-praca.jpg", quality=88)
print("ok")
