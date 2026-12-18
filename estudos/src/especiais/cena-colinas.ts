import {
  aleatorio,
  brilho,
  encaixe,
  folha,
  limitar,
  sorteador,
  type Cena,
  type OpcoesDaCena,
  type Ponteiro,
} from "./motor";

/**
 * Vale das Colinas — os efeitos por cima da capa.
 *
 * A imagem já tem o vale, as casas na colina e a árvore. Por cima, ao vivo:
 * raios de sol atravessando as nuvens, poeira dourada flutuando na luz,
 * fumaça saindo da chaminé, a janela acesa tremulando, folhas caindo da
 * árvore e passarinhos cruzando o céu. Um clique solta um punhado de folhas.
 */

type Voador = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  vida: number;
  total: number;
  ang: number;
  giro: number;
  cor: string;
  tam: number;
};

const SOL = { x: 0.04, y: 0.02 };
const CHAMINE = { x: 0.664, y: 0.305 };
const JANELA = { x: 0.636, y: 0.466 };
const COPA = { x0: 0.32, x1: 0.98, y0: 0.0, y1: 0.18 };

export function criarColinas(opcoes: OpcoesDaCena): Cena {
  const sol = opcoes.estreita ? { x: 0.03, y: 0.54 } : SOL;
  const chamine = opcoes.estreita ? { x: 0.477, y: 0.611 } : CHAMINE;
  const janela = opcoes.estreita ? { x: 0.436, y: 0.674 } : JANELA;
  const copa = opcoes.estreita ? { x0: 0.06, x1: 0.92, y0: 0.03, y1: 0.21 } : COPA;
  const sorte = sorteador(1958);
  let L = 0;
  let A = 0;
  let poeira: { fx: number; fy: number; fase: number; vel: number; tam: number }[] = [];
  let passaros: { fx: number; fy: number; vel: number; fase: number; tam: number }[] = [];
  const fumaca: { x: number; y: number; r: number; vida: number }[] = [];
  const folhas: Voador[] = [];
  let proximaFumaca = 0;
  let proximaFolha = 1;

  const spritePoeira = brilho("255,236,180", 24, 0.3);
  const spriteJanela = brilho("255,200,110", 48, 0.2);
  const spriteFumaca = brilho("232,232,228", 64, 0.05);

  function montar() {
    poeira = Array.from({ length: opcoes.estreita ? 30 : 60 }, () => ({
      fx: sorte(0, 0.7),
      fy: opcoes.estreita ? sorte(0.58, 0.95) : sorte(0.2, 0.8),
      fase: sorte(0, 6.28),
      vel: sorte(0.2, 0.6),
      tam: sorte(2, 5),
    }));
    passaros = Array.from({ length: 3 }, () => ({
      fx: sorte(0, 1),
      fy: opcoes.estreita ? sorte(0.51, 0.57) : sorte(0.08, 0.22),
      vel: sorte(0.02, 0.035),
      fase: sorte(0, 6.28),
      tam: sorte(0.004, 0.007),
    }));
  }

  function soltarFolhas(x: number, y: number, quantos: number, explosao: boolean) {
    const cores = ["#6f8f3a", "#8aa64a", "#b5b84f", "#c99a3a", "#58782e"];
    for (let i = 0; i < quantos; i++) {
      const ang = explosao ? aleatorio(-Math.PI, 0) : aleatorio(0.2, 1.2);
      const vel = explosao ? aleatorio(60, 220) : aleatorio(20, 50);
      folhas.push({
        x,
        y,
        vx: Math.cos(ang) * vel,
        vy: Math.sin(ang) * vel,
        vida: 0,
        total: explosao ? aleatorio(1.4, 2.4) : aleatorio(6, 10),
        ang: aleatorio(0, 6.28),
        giro: aleatorio(-3, 3),
        cor: cores[Math.floor(aleatorio(0, cores.length))] ?? "#6f8f3a",
        tam: aleatorio(4, 8),
      });
    }
  }

  return {
    redimensionar(largura, altura) {
      L = largura;
      A = altura;
      montar();
    },
    clicar(x, y) {
      soltarFolhas(x, y, 16, true);
    },
    desenhar(ctx, t, dt, ponteiro: Ponteiro) {
      ctx.clearRect(0, 0, L, A);
      const m = encaixe(L, A, opcoes.estreita);

      // Raios de sol atravessando as nuvens.
      ctx.globalCompositeOperation = "lighter";
      const sx = m.x(sol.x);
      const sy = m.y(sol.y);
      for (let i = 0; i < 6; i++) {
        // Na capa em pé o sol está no horizonte: os raios abrem quase na
        // horizontal, mais fracos e sumindo aos poucos, sem riscar o casal.
        const ang = opcoes.estreita ? -0.22 + i * 0.07 : 0.55 + i * 0.12;
        const alfa = (opcoes.estreita ? 0.03 : 0.05) * (0.5 + 0.5 * Math.sin(t * 0.35 + i * 1.9));
        const comprimento = Math.hypot(L, A) * (opcoes.estreita ? 0.8 : 1.2);
        if (opcoes.estreita) {
          const fade = ctx.createRadialGradient(sx, sy, 0, sx, sy, comprimento);
          fade.addColorStop(0, `rgba(255,230,170,${alfa})`);
          fade.addColorStop(1, "rgba(255,230,170,0)");
          ctx.fillStyle = fade;
        } else {
          ctx.fillStyle = `rgba(255,230,170,${alfa})`;
        }
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + Math.cos(ang) * comprimento, sy + Math.sin(ang) * comprimento);
        ctx.lineTo(
          sx + Math.cos(ang + 0.05) * comprimento,
          sy + Math.sin(ang + 0.05) * comprimento,
        );
        ctx.closePath();
        ctx.fill();
      }

      // Poeira dourada flutuando na luz.
      for (const p of poeira) {
        const x = m.x(p.fx) + Math.sin(t * p.vel + p.fase) * 18 - ponteiro.x * 8;
        const y = m.y(p.fy) + Math.cos(t * p.vel * 1.3 + p.fase) * 10;
        ctx.globalAlpha = 0.25 + Math.max(0, Math.sin(t * 1.4 + p.fase)) * 0.45;
        ctx.drawImage(spritePoeira, x - p.tam, y - p.tam, p.tam * 2, p.tam * 2);
      }

      // A janela acesa da casa na colina.
      const tj = m.tam(0.02);
      ctx.globalAlpha = 0.55 + Math.sin(t * 5) * 0.1 + Math.sin(t * 11) * 0.06;
      ctx.drawImage(spriteJanela, m.x(janela.x) - tj, m.y(janela.y) - tj, tj * 2, tj * 2);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      // Fumaça da chaminé.
      const s = m.tam(0.012);
      proximaFumaca -= dt;
      if (proximaFumaca <= 0 && !opcoes.mini) {
        fumaca.push({ x: 0, y: 0, r: s * 0.6, vida: 0 });
        proximaFumaca = aleatorio(0.4, 0.8);
      }
      for (let i = fumaca.length - 1; i >= 0; i--) {
        const f = fumaca[i];
        if (!f) continue;
        f.vida += dt;
        f.y -= s * 1.6 * dt;
        f.x += s * 0.9 * dt + Math.sin(t + i) * 0.1;
        f.r += s * 0.45 * dt;
        if (f.vida > 5) {
          fumaca.splice(i, 1);
          continue;
        }
        // Fumaça é um borrão suave que some aos poucos, nunca uma bolinha.
        const chegada = Math.min(1, f.vida / 0.8);
        ctx.globalAlpha = 0.22 * chegada * (1 - f.vida / 5);
        const rr = f.r * 2.2;
        ctx.drawImage(
          spriteFumaca,
          m.x(chamine.x) + f.x - rr,
          m.y(chamine.y) + f.y - rr,
          rr * 2,
          rr * 2,
        );
      }

      ctx.globalAlpha = 1;

      // Passarinhos.
      if (!opcoes.mini) {
        ctx.strokeStyle = "rgba(40,45,40,0.6)";
        ctx.lineWidth = 1.4;
        ctx.lineCap = "round";
        for (const p of passaros) {
          p.fx += p.vel * dt;
          if (p.fx > 1.05) p.fx = -0.05;
          const x = m.x(p.fx);
          const tam = m.tam(p.tam);
          const y = m.y(p.fy) + Math.sin(t * 0.8 + p.fase) * 6;
          const bater = Math.sin(t * 9 + p.fase) * tam * 0.6;
          ctx.beginPath();
          ctx.moveTo(x - tam, y - bater);
          ctx.quadraticCurveTo(x - tam * 0.4, y - 1, x, y);
          ctx.quadraticCurveTo(x + tam * 0.4, y - 1, x + tam, y - bater);
          ctx.stroke();
        }
      }

      // Folhas caindo da árvore.
      if (!opcoes.mini) {
        proximaFolha -= dt;
        if (proximaFolha <= 0) {
          soltarFolhas(
            m.x(aleatorio(copa.x0, copa.x1)),
            m.y(aleatorio(copa.y0, copa.y1)),
            1,
            false,
          );
          proximaFolha = aleatorio(0.7, 1.8);
        }
      }
      for (let i = folhas.length - 1; i >= 0; i--) {
        const f = folhas[i];
        if (!f) continue;
        f.vida += dt;
        if (f.vida > f.total || f.y > A + 20) {
          folhas.splice(i, 1);
          continue;
        }
        f.vy += 40 * dt;
        f.vy = Math.min(f.vy, 70);
        f.vx *= 0.99;
        f.x += (f.vx + Math.sin(t * 2 + i) * 22) * dt;
        f.y += f.vy * dt;
        f.ang += f.giro * dt;
        ctx.globalAlpha = limitar((f.total - f.vida) / 0.8, 0, 1);
        folha(ctx, f.x, f.y, f.tam, f.ang, f.cor);
      }
      ctx.globalAlpha = 1;
    },
  };
}
