/**
 * O arquivo que a pessoa baixa: o retrato com uma faixa discreta embaixo, com o
 * nome e "Unidunedev · 2026". Fica bonito para mandar no grupo.
 */
export async function emoldurarRetrato(retrato: Blob, nome: string): Promise<Blob> {
  const imagem = await createImageBitmap(retrato);
  const largura = 1080;
  const altura = 1440;
  const canvas = document.createElement("canvas");
  canvas.width = largura;
  canvas.height = altura;
  const ctx = canvas.getContext("2d");
  if (!ctx) return retrato;

  // A foto preenche o quadro (3:4), cortando o mínimo se a proporção variar.
  const escala = Math.max(largura / imagem.width, altura / imagem.height);
  const w = imagem.width * escala;
  const h = imagem.height * escala;
  ctx.drawImage(imagem, (largura - w) / 2, (altura - h) / 2, w, h);

  const veu = ctx.createLinearGradient(0, altura * 0.68, 0, altura);
  veu.addColorStop(0, "rgba(20, 12, 18, 0)");
  veu.addColorStop(1, "rgba(20, 12, 18, 0.88)");
  ctx.fillStyle = veu;
  ctx.fillRect(0, altura * 0.68, largura, altura * 0.32);

  try {
    await document.fonts.ready;
  } catch {
    // Sem a fonte, vai a do sistema.
  }
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#fff6e8";
  ctx.font = '700 76px "Fredoka", "DM Sans", sans-serif';
  ctx.fillText(nome, 64, altura - 118);
  ctx.fillStyle = "#f2c46b";
  ctx.font = '600 32px "DM Sans", sans-serif';
  ctx.fillText("Unidunedev · 2026 ☕", 66, altura - 62);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob ?? retrato), "image/jpeg", 0.92);
  });
}

export function baixarArquivo(blob: Blob, nomeDoArquivo: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = nomeDoArquivo;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function nomeDeArquivo(nome: string) {
  const limpo = nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return `retrato-unidunedev-2026${limpo ? "-" + limpo : ""}.jpg`;
}
