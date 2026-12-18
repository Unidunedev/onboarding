import {
  aleatorio,
  brilho,
  encaixe,
  sorteador,
  type Cena,
  type OpcoesDaCena,
  type Ponteiro,
} from "./motor";

/**
 * Além das Estrelas — os efeitos por cima da capa.
 *
 * A imagem já tem o buraco negro, o disco e a nave. Por cima, ao vivo:
 * matéria correndo ao longo do disco (mais forte do lado que vem em nossa
 * direção), o anel de luz pulsando, o sol distante cintilando, estrelas
 * piscando, luzinhas na nave e estrelas cadentes — uma a cada clique.
 */

type Grao = { ang: number; raio: number; vel: number; tam: number };
type Cadente = { x: number; y: number; vx: number; vy: number; vida: number; total: number };

// Pontos da imagem original (frações da largura e da altura).
const BURACO = { x: 0.664, y: 0.393, sombra: 0.108 };
const DISCO = { rx: 0.42, ry: 0.06, giro: -0.16 };
const SOL = { x: 0.96, y: 0.136 };
const NAVE: [number, number][] = [
  [0.76, 0.6],
  [0.93, 0.56],
  [0.83, 0.84],
  [0.96, 0.72],
];

export function criarEstrelas(opcoes: OpcoesDaCena): Cena {
  const buraco = opcoes.estreita ? { x: 0.51, y: 0.626, sombra: 0.137 } : BURACO;
  const disco = opcoes.estreita ? { rx: 0.44, ry: 0.073, giro: -0.15 } : DISCO;
  const sol = opcoes.estreita ? { x: 0.862, y: 0.549 } : SOL;
  const nave: [number, number][] = opcoes.estreita
    ? [
        [0.31, 0.826],
        [0.62, 0.767],
        [0.43, 0.91],
        [0.69, 0.828],
      ]
    : NAVE;
  const sorte = sorteador(2027);
  let L = 0;
  let A = 0;
  let graos: Grao[] = [];
  let estrelas: { fx: number; fy: number; fase: number; vel: number; tam: number }[] = [];
  const cadentes: Cadente[] = [];
  let proxima = 3;

  const spriteBranco = brilho("255,255,255");
  const spriteQuente = brilho("255,210,150", 48, 0.25);
  const spriteSol = brilho("255,230,190", 128, 0.08);
  const spriteAzul = brilho("170,200,255", 32, 0.3);

  function montar() {
    const quantos = opcoes.estreita ? 160 : 320;
    graos = Array.from({ length: quantos }, () => ({
      ang: sorte(0, Math.PI * 2),
      raio: 0.55 + Math.pow(sorte(0, 1), 1.4) * 0.45,
      vel: 0,
      tam: sorte(0.6, 1.6),
    }));
    // Devagar: a volta de dentro leva uns 20 s; a de fora, quase um minuto.
    for (const g of graos) g.vel = 0.13 * Math.pow(g.raio, -1.5);
    estrelas = Array.from({ length: opcoes.estreita ? 40 : 80 }, () => ({
      fx: sorte(0, 1),
      fy: sorte(0, 1),
      fase: sorte(0, 6.28),
      vel: sorte(0.8, 2.6),
      tam: sorte(2, 5),
    }));
  }

  function cadente(x?: number, y?: number) {
    const daqui = x !== undefined && y !== undefined;
    const praEsquerda = daqui ? x > L / 2 : true;
    const ang = aleatorio(0.35, 0.7);
    const vel = aleatorio(L * 0.5, L * 0.85);
    cadentes.push({
      x: daqui ? x : aleatorio(L * 0.3, L),
      y: daqui ? y : aleatorio(0, A * 0.35),
      vx: Math.cos(ang) * vel * (praEsquerda ? -1 : 1),
      vy: Math.sin(ang) * vel,
      vida: 0,
      total: aleatorio(0.7, 1.1),
    });
  }

  return {
    redimensionar(largura, altura) {
      L = largura;
      A = altura;
      montar();
    },
    clicar(x, y) {
      cadente(x, y);
    },
    desenhar(ctx, t, dt, ponteiro: Ponteiro) {
      ctx.clearRect(0, 0, L, A);
      const m = encaixe(L, A, opcoes.estreita);
      const dx = -ponteiro.x * 6;
      const dy = -ponteiro.y * 4;
      ctx.globalCompositeOperation = "lighter";

      // Estrelas piscando no céu da imagem.
      for (const e of estrelas) {
        const alfa = Math.max(0, Math.sin(t * e.vel + e.fase)) * 0.7;
        if (alfa < 0.05) continue;
        ctx.globalAlpha = alfa;
        ctx.drawImage(
          spriteBranco,
          m.x(e.fx) + dx - e.tam / 2,
          m.y(e.fy) + dy - e.tam / 2,
          e.tam,
          e.tam,
        );
      }

      // Matéria correndo pelo disco.
      const bx = m.x(buraco.x);
      const by = m.y(buraco.y);
      const rx = m.tam(disco.rx);
      const ry = m.tam(disco.ry);
      const cos = Math.cos(disco.giro);
      const sen = Math.sin(disco.giro);
      const sombra = m.tam(buraco.sombra);
      for (const g of graos) {
        g.ang += g.vel * dt * 0.9;
        const lx = Math.cos(g.ang) * rx * g.raio;
        const ly = Math.sin(g.ang) * ry * g.raio;
        const x = bx + lx * cos - ly * sen;
        const y = by + lx * sen + ly * cos;
        // Atrás da sombra não aparece.
        if (Math.sin(g.ang) < 0 && Math.hypot(x - bx, y - by) < sombra) continue;
        const doppler = 0.35 + 0.65 * Math.max(0, -Math.cos(g.ang));
        const tam = m.tam(0.006) * g.tam * (1.4 - g.raio * 0.6);
        ctx.globalAlpha = doppler * 0.75;
        ctx.drawImage(spriteQuente, x - tam, y - tam, tam * 2, tam * 2);
      }

      // O anel de luz em volta da sombra, pulsando devagar.
      ctx.globalAlpha = 0.25 + Math.sin(t * 1.3) * 0.12;
      ctx.strokeStyle = "rgba(255,225,180,1)";
      ctx.lineWidth = Math.max(1, m.tam(0.003));
      ctx.beginPath();
      ctx.arc(bx, by, sombra * 1.06, 0, Math.PI * 2);
      ctx.stroke();

      // O sol distante cintilando.
      const ts = m.tam(0.05) * (1 + Math.sin(t * 2.1) * 0.15);
      ctx.globalAlpha = 0.85;
      ctx.drawImage(spriteSol, m.x(sol.x) - ts, m.y(sol.y) - ts, ts * 2, ts * 2);
      ctx.globalAlpha = 0.5 + Math.sin(t * 2.1) * 0.25;
      ctx.fillStyle = "rgba(255,240,210,1)";
      ctx.fillRect(m.x(sol.x) - ts * 1.6, m.y(sol.y) - 0.6, ts * 3.2, 1.2);

      // Luzes de navegação da nave.
      nave.forEach(([fx, fy], i) => {
        const pisca = Math.sin(t * 2.4 + i * 1.7) > 0.6 ? 1 : 0.15;
        const tam = m.tam(0.01);
        ctx.globalAlpha = pisca;
        ctx.drawImage(spriteAzul, m.x(fx) - tam, m.y(fy) - tam, tam * 2, tam * 2);
      });

      // Estrelas cadentes.
      if (!opcoes.mini) {
        proxima -= dt;
        if (proxima <= 0) {
          cadente();
          proxima = aleatorio(4, 9);
        }
      }
      for (let i = cadentes.length - 1; i >= 0; i--) {
        const c = cadentes[i];
        if (!c) continue;
        c.vida += dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        const k = c.vida / c.total;
        if (k >= 1) {
          cadentes.splice(i, 1);
          continue;
        }
        const alfa = Math.sin(k * Math.PI);
        const rastro = ctx.createLinearGradient(c.x, c.y, c.x - c.vx * 0.12, c.y - c.vy * 0.12);
        rastro.addColorStop(0, `rgba(255,255,255,${alfa})`);
        rastro.addColorStop(1, "rgba(170,200,255,0)");
        ctx.globalAlpha = 1;
        ctx.strokeStyle = rastro;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(c.x - c.vx * 0.12, c.y - c.vy * 0.12);
        ctx.stroke();
        ctx.globalAlpha = alfa;
        ctx.drawImage(spriteBranco, c.x - 6, c.y - 6, 12, 12);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    },
  };
}
