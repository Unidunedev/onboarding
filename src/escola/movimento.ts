import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/**
 * Como os avatarzinhos andam na Praça: piso por piso pela grade 12 × 12,
 * desviando da Xícara Seletora, num passo a cada PASSO_MS.
 * A presença só manda o destino; cada navegador anima o caminho sozinho.
 */
export const PASSO_MS = 230;
export const LADO = 12;

export type Piso = [number, number];

/** O caminho mais curto de um piso a outro (sem diagonais), desviando dos ocupados. */
export function caminhoNaGrade(
  de: Piso,
  para: Piso,
  ocupado: (c: number, r: number) => boolean,
): Piso[] {
  const dentro = (c: number, r: number) => c >= 0 && r >= 0 && c < LADO && r < LADO;
  if (!dentro(...para) || ocupado(...para)) return [];
  const chave = (c: number, r: number) => c * LADO + r;
  const veioDe = new Map<number, number>([[chave(...de), -1]]);
  const fila: Piso[] = [de];
  while (fila.length) {
    const [c, r] = fila.shift()!;
    if (c === para[0] && r === para[1]) break;
    // Anda primeiro no eixo em que falta mais, para o caminho parecer natural.
    const vizinhos: Piso[] =
      Math.abs(para[0] - c) >= Math.abs(para[1] - r)
        ? [
            [c + Math.sign(para[0] - c || 1), r],
            [c, r + Math.sign(para[1] - r || 1)],
            [c - Math.sign(para[0] - c || 1), r],
            [c, r - Math.sign(para[1] - r || 1)],
          ]
        : [
            [c, r + Math.sign(para[1] - r || 1)],
            [c + Math.sign(para[0] - c || 1), r],
            [c, r - Math.sign(para[1] - r || 1)],
            [c - Math.sign(para[0] - c || 1), r],
          ];
    for (const [vc, vr] of vizinhos) {
      if (!dentro(vc, vr) || ocupado(vc, vr) || veioDe.has(chave(vc, vr))) continue;
      veioDe.set(chave(vc, vr), chave(c, r));
      fila.push([vc, vr]);
    }
  }
  if (!veioDe.has(chave(...para))) return [];
  const caminho: Piso[] = [];
  for (let k = chave(...para); k !== chave(...de); k = veioDe.get(k)!) {
    caminho.unshift([Math.floor(k / LADO), k % LADO]);
  }
  return caminho;
}

/** Na tela isométrica, andar para c+1 ou r−1 vai para a direita. */
export function ladoNaTela(de: Piso, para: Piso): "esquerda" | "direita" | null {
  const dx = para[0] - de[0] - (para[1] - de[1]);
  return dx > 0 ? "direita" : dx < 0 ? "esquerda" : null;
}

/** Onde o avatarzinho está agora, a caminho do destino. */
export function usePassos(destino: Piso, ocupado: (c: number, r: number) => boolean) {
  const [agora, setAgora] = useState<Piso>(destino);
  const [lado, setLado] = useState<"esquerda" | "direita">("direita");
  const [andando, setAndando] = useState(false);
  const atual = useRef<Piso>(destino);
  const ocupadoRef = useRef(ocupado);
  ocupadoRef.current = ocupado;
  const [dc, dr] = destino;
  useEffect(() => {
    const caminho = caminhoNaGrade(atual.current, [dc, dr], ocupadoRef.current);
    if (!caminho.length) return;
    let i = 0;
    let relogio = 0;
    setAndando(true);
    const passo = () => {
      const proximo = caminho[i]!;
      const virar = ladoNaTela(atual.current, proximo);
      if (virar) setLado(virar);
      atual.current = proximo;
      setAgora(proximo);
      i += 1;
      if (i >= caminho.length) {
        window.clearInterval(relogio);
        window.setTimeout(() => setAndando(false), PASSO_MS);
      }
    };
    relogio = window.setInterval(passo, PASSO_MS);
    passo();
    return () => window.clearInterval(relogio);
  }, [dc, dr]);
  return { agora, lado, andando };
}

const CELULAR = "(max-width: 760px)";

/** Tela de celular? (para minimizar a conversa e deixar a cena rolar de lado) */
export function useEhCelular(): boolean {
  return useSyncExternalStore(
    (avisar) => {
      const m = window.matchMedia(CELULAR);
      m.addEventListener("change", avisar);
      return () => m.removeEventListener("change", avisar);
    },
    () => window.matchMedia(CELULAR).matches,
    () => false,
  );
}
