import {
  aleatorio,
  brilho,
  grao,
  sorteador,
  type Cena,
  type OpcoesDaCena,
  type Ponteiro,
} from "./motor";

/**
 * Além das Estrelas.
 *
 * Um buraco negro com o disco de matéria girando (o lado que vem em nossa
 * direção brilha mais, como na física de verdade), o anel de luz curvada em
 * volta da sombra, um planeta com a borda da atmosfera acesa, dois sóis e um
 * céu em três camadas que se mexe com o mouse. Estrelas cadentes de vez em
 * quando — e uma a cada clique.
 */

type Estrela = {
  x: number;
  y: number;
  r: number;
  a: number;
  fase: number;
  vel: number;
  cor: number;
};
type Grao = { raio: number; ang: number; vel: number; tam: number; calor: number };
type Cadente = { x: number; y: number; vx: number; vy: number; vida: number; total: number };

export function criarEstrelas(opcoes: OpcoesDaCena): Cena {
  const sorte = sorteador(2027);
  let L = 0;
  let A = 0;
  let camadas: Estrela[][] = [[], [], []];
  let graos: Grao[] = [];
  let nebulosa: HTMLCanvasElement | null = null;
  let fundo: CanvasGradient | null = null;
  const cadentes: Cadente[] = [];
  let proximaCadente = 2.5;

  const spriteEstrela = [brilho("255,255,255"), brilho("190,210,255"), brilho("255,226,180")];
  const spriteQuente = [
    brilho("255,250,235", 48, 0.3),
    brilho("255,196,120", 48, 0.25),
    brilho("255,120,70", 48, 0.2),
  ];
  const spriteSol = brilho("255,236,200", 256, 0.06);
  const spriteSolVermelho = brilho("255,140,90", 128, 0.08);
  const spriteAzul = brilho("120,190,255", 128, 0.05);

  function geometria() {
    const estreita = opcoes.estreita;
    const R = estreita ? L * 0.105 : Math.min(L, A) * 0.12;
    return {
      R,
      bx: estreita ? L * 0.6 : L * 0.67,
      by: estreita ? A - L * 0.42 : A * 0.52,
      // O planeta: um círculo enorme cujo topo vira o horizonte.
      px: estreita ? L * 0.55 : L * 0.66,
      pr: Math.max(L, A) * 1.15,
      horizonte: estreita ? A - L * 0.12 : A * 0.9,
    };
  }

  function montar() {
    const fator = opcoes.mini ? 0.45 : opcoes.estreita ? 0.7 : 1;
    const total = Math.min(520, Math.max(90, (L * A) / 2200)) * fator;
    camadas = [[], [], []];
    for (let i = 0; i < total; i++) {
      const camada = i % 10 < 6 ? 0 : i % 10 < 9 ? 1 : 2;
      camadas[camada]?.push({
        x: sorte(0, L),
        y: sorte(0, A),
        r: [0.6, 1, 1.6][camada] ?? 1,
        a: sorte(0.35, 1),
        fase: sorte(0, Math.PI * 2),
        vel: sorte(0.6, 2.4),
        cor: Math.floor(sorte(0, 3)),
      });
    }

    const quantos = opcoes.mini ? 260 : opcoes.estreita ? 520 : 1100;
    graos = Array.from({ length: quantos }, () => {
      const raio = 1.55 + Math.pow(sorte(0, 1), 1.6) * 2.1;
      return {
        raio,
        ang: sorte(0, Math.PI * 2),
        vel: 1.25 * Math.pow(raio, -1.5),
        tam: sorte(0.6, 1.5),
        calor: 1 - (raio - 1.55) / 2.1,
      };
    });

    // A nebulosa é pintada uma vez só: nuvens de gás em camadas, poeira
    // escura cortando por cima e um grão fino, como foto de telescópio.
    const n = document.createElement("canvas");
    n.width = Math.max(1, Math.round(L / 2));
    n.height = Math.max(1, Math.round(A / 2));
    const c = n.getContext("2d");
    if (c) {
      const W = n.width;
      const H = n.height;
      const nucleos: [number, number, number, string][] = [
        [0.55, 0.28, 0.5, "120,70,190"],
        [0.86, 0.62, 0.42, "40,120,170"],
        [0.3, 0.72, 0.38, "170,60,140"],
        [0.74, 0.18, 0.3, "230,170,90"],
        [0.15, 0.22, 0.3, "60,80,180"],
      ];
      c.globalCompositeOperation = "lighter";
      for (const [fx, fy, fr, cor] of nucleos) {
        // Cada nuvem é feita de muitos sopros menores, para ter forma de verdade.
        for (let i = 0; i < 46; i++) {
          const ang = sorte(0, Math.PI * 2);
          const dist = Math.pow(sorte(0, 1), 0.7) * fr * Math.max(W, H) * 0.6;
          const x = fx * W + Math.cos(ang) * dist * 1.4;
          const y = fy * H + Math.sin(ang) * dist * 0.6;
          const r = sorte(0.05, 0.16) * Math.max(W, H);
          const g = c.createRadialGradient(x, y, 0, x, y, r);
          const forca = sorte(0.03, 0.09);
          g.addColorStop(0, `rgba(${cor},${forca})`);
          g.addColorStop(1, `rgba(${cor},0)`);
          c.fillStyle = g;
          c.fillRect(x - r, y - r, r * 2, r * 2);
        }
      }
      // Poeira escura.
      c.globalCompositeOperation = "destination-out";
      for (let i = 0; i < 30; i++) {
        const x = sorte(0, W);
        const y = sorte(0, H);
        const r = sorte(0.03, 0.09) * Math.max(W, H);
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, "rgba(0,0,0,0.35)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = g;
        c.fillRect(x - r, y - r, r * 2, r * 2);
      }
      c.globalCompositeOperation = "source-over";
      grao(c, W, H, 0.03);
    }
    nebulosa = n;
  }

  function lancarCadente(x?: number, y?: number) {
    const daqui = x !== undefined && y !== undefined;
    // Cai para a esquerda, a não ser que o clique tenha sido na metade esquerda.
    const praEsquerda = daqui ? x > L / 2 : true;
    const ang = aleatorio(0.35, 0.7);
    const vel = aleatorio(L * 0.55, L * 0.9);
    cadentes.push({
      x: daqui ? x : aleatorio(L * 0.35, L * 1.05),
      y: daqui ? y : aleatorio(-10, A * 0.3),
      vx: Math.cos(ang) * vel * (praEsquerda ? -1 : 1),
      vy: Math.sin(ang) * vel,
      vida: 0,
      total: aleatorio(0.7, 1.1),
    });
  }

  function desenharDisco(
    ctx: CanvasRenderingContext2D,
    g: ReturnType<typeof geometria>,
    frente: boolean,
    inclinacao: number,
  ) {
    const { R, bx, by } = g;
    // O disco "liso" por baixo dos grãos: anéis de luz em meia-elipse.
    const de = frente ? 0 : Math.PI;
    const ate = frente ? Math.PI : Math.PI * 2;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(-0.13);
    for (let i = 0; i < 6; i++) {
      const r = R * (1.6 + i * 0.36);
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * inclinacao, 0, de, ate);
      const calor = 1 - i / 6;
      ctx.strokeStyle = `rgba(255,${Math.round(140 + calor * 90)},${Math.round(70 + calor * 120)},${0.06 + calor * 0.1})`;
      ctx.lineWidth = R * 0.32;
      ctx.stroke();
    }
    ctx.restore();

    for (const p of graos) {
      const s = Math.sin(p.ang);
      if (frente ? s < 0 : s >= 0) continue;
      const c = Math.cos(p.ang);
      const r = p.raio * R;
      const lx = r * c;
      const ly = r * s * inclinacao;
      const x = bx + lx * Math.cos(-0.13) - ly * Math.sin(-0.13);
      const y = by + lx * Math.sin(-0.13) + ly * Math.cos(-0.13);
      // O lado que vem em nossa direção (esquerda) fica mais forte.
      const doppler = 0.45 + 0.55 * Math.max(0, -c) + 0.15;
      const sprite = spriteQuente[p.calor > 0.62 ? 0 : p.calor > 0.3 ? 1 : 2];
      if (!sprite) continue;
      const tam = R * 0.09 * p.tam * (0.8 + p.calor);
      ctx.globalAlpha = Math.min(1, doppler * (0.2 + p.calor * 0.42));
      ctx.drawImage(sprite, x - tam, y - tam, tam * 2, tam * 2);
    }
    ctx.globalAlpha = 1;
  }

  return {
    redimensionar(largura, altura) {
      L = largura;
      A = altura;
      fundo = null;
      montar();
    },

    clicar(x, y) {
      lancarCadente(x, y);
    },

    desenhar(ctx, t, dt, ponteiro: Ponteiro) {
      const g = geometria();
      if (!fundo) {
        fundo = ctx.createLinearGradient(0, 0, L * 0.3, A);
        fundo.addColorStop(0, "#04050f");
        fundo.addColorStop(0.55, "#0a0f2c");
        fundo.addColorStop(1, "#1a1036");
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = fundo;
      ctx.fillRect(0, 0, L, A);

      // Nebulosa, derivando devagar.
      if (nebulosa) {
        ctx.globalAlpha = 0.95;
        ctx.drawImage(
          nebulosa,
          -30 + Math.sin(t * 0.03) * 14 - ponteiro.x * 10,
          -30 + Math.cos(t * 0.025) * 10 - ponteiro.y * 8,
          L + 60,
          A + 60,
        );
        ctx.globalAlpha = 1;
      }

      ctx.globalCompositeOperation = "lighter";

      // Três camadas de estrelas, cada uma com seu parallax.
      const desloc = [6, 14, 28];
      camadas.forEach((camada, i) => {
        const dx = -ponteiro.x * (desloc[i] ?? 0);
        const dy = -ponteiro.y * (desloc[i] ?? 0) * 0.6;
        for (const e of camada) {
          const alfa = e.a * (0.55 + 0.45 * Math.sin(t * e.vel + e.fase));
          const tam = e.r * 5;
          let x = e.x + dx;
          let y = e.y + dy;
          if (x < -10) x += L + 20;
          if (x > L + 10) x -= L + 20;
          if (y < -10) y += A + 20;
          const sprite = spriteEstrela[e.cor];
          if (!sprite) continue;
          ctx.globalAlpha = alfa;
          ctx.drawImage(sprite, x - tam / 2, y - tam / 2, tam, tam);
          if (i === 2 && alfa > 0.8) {
            ctx.fillStyle = `rgba(220,230,255,${(alfa - 0.8) * 1.6})`;
            ctx.fillRect(x - tam * 1.2, y - 0.4, tam * 2.4, 0.8);
            ctx.fillRect(x - 0.4, y - tam * 1.2, 0.8, tam * 2.4);
          }
        }
      });
      ctx.globalAlpha = 1;

      // Um sol vermelho, pequeno e distante.
      const s2x = opcoes.estreita ? L * 0.86 : L * 0.42;
      const s2y = opcoes.estreita ? A - L * 0.78 : A * 0.16;
      const s2 = Math.min(L, A) * 0.09;
      ctx.drawImage(spriteSolVermelho, s2x - s2, s2y - s2, s2 * 2, s2 * 2);
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#ffd2a8";
      ctx.beginPath();
      ctx.arc(s2x, s2y, s2 * 0.12, 0, Math.PI * 2);
      ctx.fill();

      // O buraco negro, com o próprio parallax.
      const bh = {
        ...g,
        bx: g.bx - ponteiro.x * 18,
        by: g.by - ponteiro.y * 10,
      };
      const { R, bx, by } = bh;
      for (const p of graos) p.ang += p.vel * dt * 0.55;

      ctx.globalCompositeOperation = "lighter";
      // Halo quente em volta de tudo.
      const halo = ctx.createRadialGradient(bx, by, R * 0.9, bx, by, R * 5);
      halo.addColorStop(0, "rgba(255,170,90,0.22)");
      halo.addColorStop(0.4, "rgba(200,90,60,0.08)");
      halo.addColorStop(1, "rgba(120,40,80,0)");
      ctx.fillStyle = halo;
      ctx.fillRect(bx - R * 5, by - R * 5, R * 10, R * 10);

      desenharDisco(ctx, bh, false, 0.2);

      // A parte de trás do disco, curvada pela gravidade por cima da sombra.
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(-0.13);
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(
          0,
          0,
          R * (1.22 + i * 0.14),
          R * (1.14 + i * 0.12),
          0,
          Math.PI * 1.02,
          Math.PI * 1.98,
        );
        ctx.strokeStyle = `rgba(255,${210 - i * 40},${150 - i * 40},${0.62 - i * 0.16})`;
        ctx.lineWidth = R * (0.2 - i * 0.04);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(
          0,
          0,
          R * (1.18 + i * 0.12),
          R * (1.08 + i * 0.1),
          0,
          Math.PI * 0.08,
          Math.PI * 0.92,
        );
        ctx.strokeStyle = `rgba(255,${190 - i * 40},${130 - i * 40},${0.22 - i * 0.06})`;
        ctx.stroke();
      }
      ctx.restore();

      // O anel de fótons: uma linha fina e muito clara, tremendo de leve.
      ctx.beginPath();
      ctx.arc(bx, by, R * 1.04, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,240,215,${0.75 + Math.sin(t * 3) * 0.12})`;
      ctx.lineWidth = Math.max(1, R * 0.035);
      ctx.stroke();

      // A sombra: preto de verdade.
      ctx.globalCompositeOperation = "source-over";
      const sombra = ctx.createRadialGradient(bx, by, R * 0.7, bx, by, R * 1.02);
      sombra.addColorStop(0, "#000");
      sombra.addColorStop(0.92, "#000");
      sombra.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sombra;
      ctx.beginPath();
      ctx.arc(bx, by, R * 1.02, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalCompositeOperation = "lighter";
      desenharDisco(ctx, bh, true, 0.2);

      // O planeta e a borda acesa da atmosfera.
      ctx.globalCompositeOperation = "source-over";
      const { px, pr, horizonte } = g;
      const pcx = px - ponteiro.x * 30;
      const pcy = horizonte + pr - ponteiro.y * 6;
      const corpo = ctx.createRadialGradient(pcx, pcy - pr * 0.9, pr * 0.2, pcx, pcy, pr);
      corpo.addColorStop(0, "#1b2a55");
      corpo.addColorStop(0.7, "#0a1028");
      corpo.addColorStop(1, "#050813");
      ctx.fillStyle = corpo;
      ctx.beginPath();
      ctx.arc(pcx, pcy, pr, 0, Math.PI * 2);
      ctx.fill();
      // Faixas de nuvem na superfície, curvadas pela esfera.
      ctx.save();
      ctx.beginPath();
      ctx.arc(pcx, pcy, pr, 0, Math.PI * 2);
      ctx.clip();
      for (let i = 0; i < 7; i++) {
        ctx.strokeStyle = i % 2 ? "rgba(90,130,200,0.08)" : "rgba(160,190,240,0.06)";
        ctx.lineWidth = A * (0.012 + (i % 3) * 0.008);
        ctx.beginPath();
        ctx.ellipse(
          pcx,
          pcy,
          pr * (0.985 - i * 0.012),
          pr * (0.985 - i * 0.012),
          0,
          Math.PI * 1.1,
          Math.PI * 1.9,
        );
        ctx.stroke();
      }
      // A parte de trás do planeta, longe do sol, mais escura.
      const sombraDoPlaneta = ctx.createLinearGradient(pcx + pr * 0.4, 0, pcx - pr * 0.6, 0);
      sombraDoPlaneta.addColorStop(0, "rgba(0,0,0,0)");
      sombraDoPlaneta.addColorStop(1, "rgba(0,0,10,0.55)");
      ctx.fillStyle = sombraDoPlaneta;
      ctx.fillRect(pcx - pr, pcy - pr, pr * 2, pr);
      ctx.restore();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(pcx, pcy, pr + i * 2.5, Math.PI * 1.08, Math.PI * 1.92);
        ctx.strokeStyle = `rgba(110,190,255,${0.5 - i * 0.11})`;
        ctx.lineWidth = 2.5 + i * 3;
        ctx.stroke();
      }

      // O sol nascendo na borda do planeta, com o reflexo na lente.
      const sx = opcoes.estreita ? L * 0.9 : L * 0.9 - ponteiro.x * 30;
      const sy = pcy - Math.sqrt(Math.max(0, pr * pr - (sx - pcx) * (sx - pcx))) + 4;
      const pulso = 1 + Math.sin(t * 0.8) * 0.03;
      const ts = Math.min(L, A) * 0.55 * pulso;
      ctx.drawImage(spriteSol, sx - ts, sy - ts, ts * 2, ts * 2);
      ctx.drawImage(spriteAzul, sx - ts * 0.8, sy - ts * 0.2, ts * 1.6, ts * 0.4);
      const raio = ctx.createLinearGradient(sx - L * 0.5, sy, sx + L * 0.5, sy);
      raio.addColorStop(0, "rgba(255,230,200,0)");
      raio.addColorStop(0.5, "rgba(255,240,220,0.55)");
      raio.addColorStop(1, "rgba(255,230,200,0)");
      ctx.fillStyle = raio;
      ctx.fillRect(sx - L * 0.5, sy - 1.2, L, 2.4);
      for (let i = 1; i <= 3; i++) {
        const k = i * 0.22;
        const gx = sx + (L * 0.45 - sx) * k;
        const gy = sy + (A * 0.35 - sy) * k;
        ctx.fillStyle = `rgba(150,200,255,${0.03 - i * 0.006})`;
        ctx.beginPath();
        ctx.arc(gx, gy, 14 + i * 10, 0, Math.PI * 2);
        ctx.fill();
      }

      // Estrelas cadentes.
      if (!opcoes.mini) {
        proximaCadente -= dt;
        if (proximaCadente <= 0) {
          lancarCadente();
          proximaCadente = aleatorio(4, 9);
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
        const cauda = 0.12;
        const rastro = ctx.createLinearGradient(c.x, c.y, c.x - c.vx * cauda, c.y - c.vy * cauda);
        rastro.addColorStop(0, `rgba(255,255,255,${alfa})`);
        rastro.addColorStop(1, "rgba(170,200,255,0)");
        ctx.strokeStyle = rastro;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(c.x - c.vx * cauda, c.y - c.vy * cauda);
        ctx.stroke();
        const sprite = spriteEstrela[0];
        if (sprite) {
          ctx.globalAlpha = alfa;
          ctx.drawImage(sprite, c.x - 6, c.y - 6, 12, 12);
          ctx.globalAlpha = 1;
        }
      }
      ctx.globalCompositeOperation = "source-over";
    },
  };
}
