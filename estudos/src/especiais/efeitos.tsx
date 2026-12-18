import { useEffect, useRef } from "react";

import { ehEspecial, type EspecialId } from "../cantinho/temas";
import { useTema } from "../cantinho/tema-atual";
import { aleatorio, faisca, folha } from "./motor";
import { useMovimentoPausado } from "./movimento";

/**
 * Os efeitos que acompanham o ambiente especial pelo site inteiro.
 *
 * Duas camadas de canvas presas à tela, que nunca recebem clique:
 * - atrás do conteúdo: partículas bem leves (faíscas, folhas, neve);
 * - na frente: o que nasce de um clique e o rastro do mouse.
 * O hero da home tem a cena completa e cuida dos próprios cliques.
 */

type Particula = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  vida: number;
  total: number;
  tam: number;
  cor: string;
  ang: number;
  giro: number;
  tipo: "faisca" | "folha" | "risco" | "anel" | "floco";
};

const CORES: Record<EspecialId, { fundo: string[]; clique: string[] }> = {
  estrelas: {
    fundo: ["#c9973a", "#5b64a8", "#8a7fd0"],
    clique: ["#e0a83c", "#7d86d6", "#ffd27a", "#ffffff"],
  },
  colinas: {
    fundo: ["#7a9a3f", "#a5b84f", "#d9a441", "#e9a3b8"],
    clique: ["#6fa84a", "#9cc45a", "#e9b44c", "#f2a2bd"],
  },
  feiticos: {
    fundo: ["#a99bd6", "#c9b8ef", "#d6a542"],
    clique: ["#d6a542", "#a77ee8", "#6cc9e6", "#ffffff"],
  },
};

export function EfeitosDoTema() {
  const tema = useTema();
  const pausado = useMovimentoPausado();
  if (!ehEspecial(tema) || pausado) return null;
  return <Camadas key={tema} tema={tema} />;
}

function Camadas({ tema }: { tema: EspecialId }) {
  const fundoRef = useRef<HTMLCanvasElement>(null);
  const frenteRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const fundo = fundoRef.current;
    const frente = frenteRef.current;
    const cf = fundo?.getContext("2d");
    const cn = frente?.getContext("2d");
    if (!fundo || !frente || !cf || !cn) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cores = CORES[tema];
    const estreita = window.innerWidth < 760;
    const mouseFino = window.matchMedia("(pointer: fine)").matches;
    let L = 0;
    let A = 0;
    let quadro = 0;
    let anterior = 0;
    let t = 0;
    let proximaCadente = 6;
    const ambiente: Particula[] = [];
    const soltas: Particula[] = [];
    let ultimoRastro: { x: number; y: number } | null = null;

    function medir() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      L = window.innerWidth;
      A = window.innerHeight;
      for (const [c, ctx] of [
        [fundo, cf],
        [frente, cn],
      ] as const) {
        if (!c || !ctx) continue;
        c.width = Math.round(L * dpr);
        c.height = Math.round(A * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }

    function nascer(primeira: boolean): Particula {
      const cor = cores.fundo[Math.floor(aleatorio(0, cores.fundo.length))] ?? "#888";
      if (tema === "colinas") {
        return {
          x: primeira ? aleatorio(0, L) : -20,
          y: aleatorio(-0.1, 0.9) * A,
          vx: aleatorio(18, 40),
          vy: aleatorio(6, 16),
          vida: 0,
          total: 60,
          tam: aleatorio(3.5, 6),
          cor,
          ang: aleatorio(0, 6.28),
          giro: aleatorio(-1.5, 1.5),
          tipo: "folha",
        };
      }
      if (tema === "feiticos" && aleatorio(0, 1) < 0.8) {
        return {
          x: aleatorio(0, L),
          y: primeira ? aleatorio(0, A) : -10,
          vx: 0,
          vy: aleatorio(14, 34),
          vida: 0,
          total: 60,
          tam: aleatorio(1.2, 2.8),
          cor,
          ang: aleatorio(0, 6.28),
          giro: 0,
          tipo: "floco",
        };
      }
      return {
        x: aleatorio(0, L),
        y: aleatorio(0, A),
        vx: aleatorio(-3, 3),
        vy: aleatorio(-3, 3),
        vida: primeira ? aleatorio(0, 8) : 0,
        total: aleatorio(6, 11),
        tam: aleatorio(2, 4.2),
        cor,
        ang: aleatorio(0, 6.28),
        giro: 0,
        tipo: "faisca",
      };
    }

    function povoar() {
      const quantos =
        tema === "colinas"
          ? estreita
            ? 5
            : 9
          : tema === "feiticos"
            ? estreita
              ? 28
              : 55
            : estreita
              ? 22
              : 42;
      ambiente.length = 0;
      for (let i = 0; i < quantos; i++) ambiente.push(nascer(true));
    }

    function explodir(x: number, y: number) {
      const n = tema === "colinas" ? 12 : 16;
      for (let i = 0; i < n; i++) {
        const ang = tema === "colinas" ? aleatorio(-Math.PI, 0) : aleatorio(0, Math.PI * 2);
        const vel = aleatorio(60, 240);
        soltas.push({
          x,
          y,
          vx: Math.cos(ang) * vel,
          vy: Math.sin(ang) * vel,
          vida: 0,
          total: aleatorio(0.7, 1.4),
          tam: tema === "colinas" ? aleatorio(4, 7) : aleatorio(3, 6.5),
          cor: cores.clique[Math.floor(aleatorio(0, cores.clique.length))] ?? "#fff",
          ang: aleatorio(0, 6.28),
          giro: aleatorio(-6, 6),
          tipo: tema === "colinas" ? "folha" : "faisca",
        });
      }
      if (tema === "estrelas") {
        const praEsquerda = x > L / 2;
        soltas.push({
          x,
          y,
          vx: (praEsquerda ? -1 : 1) * aleatorio(500, 700),
          vy: aleatorio(240, 340),
          vida: 0,
          total: 0.7,
          tam: 2,
          cor: "#7d86d6",
          ang: 0,
          giro: 0,
          tipo: "risco",
        });
      }
      if (tema === "feiticos") {
        soltas.push({
          x,
          y,
          vx: 0,
          vy: 0,
          vida: 0,
          total: 0.6,
          tam: 4,
          cor: "#a77ee8",
          ang: 0,
          giro: 0,
          tipo: "anel",
        });
      }
      continuar();
    }

    function desenharParticula(ctx: CanvasRenderingContext2D, p: Particula, alfa: number) {
      ctx.globalAlpha = alfa;
      if (p.tipo === "folha") {
        folha(ctx, p.x, p.y, p.tam, p.ang, p.cor);
      } else if (p.tipo === "floco") {
        ctx.fillStyle = p.cor;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.tam, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.tipo === "risco") {
        const cauda = 0.09;
        const g = ctx.createLinearGradient(p.x, p.y, p.x - p.vx * cauda, p.y - p.vy * cauda);
        g.addColorStop(0, p.cor);
        g.addColorStop(1, "rgba(125,134,214,0)");
        ctx.strokeStyle = g;
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * cauda, p.y - p.vy * cauda);
        ctx.stroke();
      } else if (p.tipo === "anel") {
        ctx.strokeStyle = p.cor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 6 + (p.vida / p.total) * 46, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.cor;
        faisca(ctx, p.x, p.y, p.tam);
      }
    }

    function passo(agora: number) {
      quadro = 0;
      if (!cf || !cn) return;
      const dt = anterior ? Math.min(0.05, (agora - anterior) / 1000) : 1 / 60;
      anterior = agora;
      t += dt;

      // Camada de trás.
      cf.clearRect(0, 0, L, A);
      for (let i = 0; i < ambiente.length; i++) {
        const p = ambiente[i];
        if (!p) continue;
        p.vida += dt;
        if (p.tipo === "folha") {
          p.x += p.vx * dt;
          p.y += (p.vy + Math.sin(t * 1.3 + i) * 14) * dt;
          p.ang += p.giro * dt;
          if (p.x > L + 30 || p.y > A + 30) ambiente[i] = nascer(false);
          desenharParticula(cf, p, 0.5);
        } else if (p.tipo === "floco") {
          p.y += p.vy * dt;
          p.x += Math.sin(t * 0.9 + i) * 10 * dt;
          if (p.y > A + 10) ambiente[i] = nascer(false);
          desenharParticula(cf, p, 0.55);
        } else {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.vida > p.total) ambiente[i] = nascer(false);
          const k = p.vida / p.total;
          desenharParticula(cf, p, Math.sin(k * Math.PI) * 0.55);
        }
      }
      if (tema === "estrelas") {
        proximaCadente -= dt;
        if (proximaCadente <= 0) {
          proximaCadente = aleatorio(9, 16);
          soltas.push({
            x: aleatorio(0.3, 1.05) * L,
            y: aleatorio(-0.05, 0.3) * A,
            vx: -aleatorio(500, 700),
            vy: aleatorio(200, 300),
            vida: 0,
            total: 0.9,
            tam: 2,
            cor: "#7d86d6",
            ang: 0,
            giro: 0,
            tipo: "risco",
          });
        }
      }
      cf.globalAlpha = 1;

      // Camada da frente.
      cn.clearRect(0, 0, L, A);
      for (let i = soltas.length - 1; i >= 0; i--) {
        const p = soltas[i];
        if (!p) continue;
        p.vida += dt;
        if (p.vida > p.total) {
          soltas.splice(i, 1);
          continue;
        }
        if (p.tipo === "folha") {
          p.vy += 260 * dt;
          p.vx *= 0.98;
        } else if (p.tipo === "faisca") {
          p.vx *= 0.93;
          p.vy = p.vy * 0.93 + 30 * dt;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.ang += p.giro * dt;
        const k = p.vida / p.total;
        desenharParticula(cn, p, p.tipo === "anel" ? 1 - k : Math.min(1, (1 - k) * 1.6));
      }
      cn.globalAlpha = 1;

      if (!document.hidden) quadro = requestAnimationFrame(passo);
    }

    function continuar() {
      if (quadro || document.hidden) return;
      anterior = 0;
      quadro = requestAnimationFrame(passo);
    }

    const clicar = (e: PointerEvent) => {
      if (e.target instanceof Element && e.target.closest(".home-hero, .temas-fundo")) return;
      explodir(e.clientX, e.clientY);
    };
    const mexer = (e: PointerEvent) => {
      if (!mouseFino || e.pointerType !== "mouse" || tema === "colinas") return;
      if (ultimoRastro && Math.hypot(e.clientX - ultimoRastro.x, e.clientY - ultimoRastro.y) < 18)
        return;
      ultimoRastro = { x: e.clientX, y: e.clientY };
      if (soltas.length > 80) return;
      soltas.push({
        x: e.clientX + aleatorio(-4, 4),
        y: e.clientY + aleatorio(-4, 4),
        vx: aleatorio(-14, 14),
        vy: aleatorio(-10, 20),
        vida: 0,
        total: aleatorio(0.5, 0.9),
        tam: aleatorio(2, 4),
        cor: cores.clique[Math.floor(aleatorio(0, 3))] ?? "#fff",
        ang: 0,
        giro: 0,
        tipo: "faisca",
      });
    };
    const aba = () => continuar();
    const redimensionar = () => {
      medir();
      povoar();
    };

    medir();
    povoar();
    continuar();
    window.addEventListener("resize", redimensionar);
    window.addEventListener("pointerdown", clicar, { passive: true });
    window.addEventListener("pointermove", mexer, { passive: true });
    document.addEventListener("visibilitychange", aba);
    return () => {
      cancelAnimationFrame(quadro);
      window.removeEventListener("resize", redimensionar);
      window.removeEventListener("pointerdown", clicar);
      window.removeEventListener("pointermove", mexer);
      document.removeEventListener("visibilitychange", aba);
    };
  }, [tema]);

  return (
    <>
      <canvas ref={fundoRef} className="efeitos-fundo" aria-hidden="true" />
      <canvas ref={frenteRef} className="efeitos-frente" aria-hidden="true" />
    </>
  );
}
