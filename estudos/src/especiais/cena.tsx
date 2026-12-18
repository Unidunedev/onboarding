import { useEffect, useRef } from "react";

import type { EspecialId } from "../cantinho/temas";
import { criarColinas } from "./cena-colinas";
import { criarEstrelas } from "./cena-estrelas";
import { criarFeiticos } from "./cena-feiticos";
import type { Cena, OpcoesDaCena } from "./motor";
import { useMovimentoPausado } from "./movimento";

/**
 * Um canvas transparente com os efeitos animados por cima da capa de um
 * ambiente especial (a imagem fica no CSS, atrás).
 *
 * Cuidados para não pesar:
 * - só anima enquanto aparece na tela e a aba está aberta;
 * - em telas estreitas e nas miniaturas, menos partículas;
 * - quem pediu menos movimento no sistema vê um quadro parado;
 * - a resolução do canvas vai até 2× (ou 1,5× nas miniaturas).
 */

const FABRICAS: Record<EspecialId, (o: OpcoesDaCena) => Cena> = {
  estrelas: criarEstrelas,
  colinas: criarColinas,
  feiticos: criarFeiticos,
};

export function CenaViva({
  tema,
  mini = false,
  className,
  /** Elemento que recebe os cliques (o hero inteiro, por exemplo). */
  alvoDosCliques,
}: {
  tema: EspecialId;
  mini?: boolean;
  className?: string;
  alvoDosCliques?: React.RefObject<HTMLElement | null>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausado = useMovimentoPausado();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    if (pausado) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cena: Cena | null = null;
    let largura = 0;
    let altura = 0;
    let visivel = true;
    let quadro = 0;
    let anterior = 0;
    let tempo = mini ? Math.random() * 20 : 0;
    const ponteiro = { x: 0, y: 0 };
    const alvo = { x: 0, y: 0 };

    function medir() {
      if (!canvas || !ctx) return;
      const caixa = canvas.getBoundingClientRect();
      if (caixa.width === 0 || caixa.height === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, mini ? 1.5 : 2);
      largura = caixa.width;
      altura = caixa.height;
      canvas.width = Math.round(largura * dpr);
      canvas.height = Math.round(altura * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const estreita = !mini && largura < 760 && altura > largura;
      if (!cena) cena = FABRICAS[tema]({ mini, estreita });
      cena.redimensionar(largura, altura);
      // Um passo rápido de "aquecimento" para a cena já nascer viva.
      for (let i = 0; i < (parado ? 90 : 20); i++) {
        tempo += 1 / 30;
        cena.desenhar(ctx, tempo, 1 / 30, ponteiro);
      }
    }

    function passo(agora: number) {
      quadro = 0;
      if (!cena || !ctx) return;
      const dt = anterior ? Math.min(0.05, (agora - anterior) / 1000) : 1 / 60;
      anterior = agora;
      tempo += dt;
      ponteiro.x += (alvo.x - ponteiro.x) * Math.min(1, dt * 3);
      ponteiro.y += (alvo.y - ponteiro.y) * Math.min(1, dt * 3);
      cena.desenhar(ctx, tempo, dt, ponteiro);
      if (visivel && !document.hidden && !parado) quadro = requestAnimationFrame(passo);
    }

    function continuar() {
      if (quadro || parado || !visivel || document.hidden) return;
      anterior = 0;
      quadro = requestAnimationFrame(passo);
    }

    const tamanho = new ResizeObserver(() => {
      const antes = cena;
      medir();
      if (!antes) continuar();
    });
    tamanho.observe(canvas);

    const vista = new IntersectionObserver(([entrada]) => {
      visivel = Boolean(entrada?.isIntersecting);
      continuar();
    });
    vista.observe(canvas);
    const aba = () => continuar();
    document.addEventListener("visibilitychange", aba);

    // O mouse mexe a cena de leve (parallax). Na miniatura, não.
    const mexer = (e: PointerEvent) => {
      if (mini || e.pointerType !== "mouse") return;
      alvo.x = (e.clientX / window.innerWidth) * 2 - 1;
      alvo.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", mexer, { passive: true });

    const receptor = alvoDosCliques?.current;
    const clicar = (e: PointerEvent) => {
      if (!cena || !canvas) return;
      if (e.target instanceof Element && e.target.closest("a, button, input, textarea, select"))
        return;
      const caixa = canvas.getBoundingClientRect();
      cena.clicar?.(e.clientX - caixa.left, e.clientY - caixa.top);
      if (parado && ctx) {
        // Sem animação contínua, mostra só o resultado do clique por um instante.
        for (let i = 0; i < 12; i++) {
          tempo += 1 / 30;
          cena.desenhar(ctx, tempo, 1 / 30, ponteiro);
        }
      }
    };
    receptor?.addEventListener("pointerdown", clicar);

    return () => {
      cancelAnimationFrame(quadro);
      tamanho.disconnect();
      vista.disconnect();
      document.removeEventListener("visibilitychange", aba);
      window.removeEventListener("pointermove", mexer);
      receptor?.removeEventListener("pointerdown", clicar);
    };
  }, [tema, mini, alvoDosCliques, pausado]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
