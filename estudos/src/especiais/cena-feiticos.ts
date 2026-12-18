import {
  aleatorio,
  brilho,
  faisca,
  limitar,
  sorteador,
  type Cena,
  type OpcoesDaCena,
  type Ponteiro,
} from "./motor";

/**
 * Noite de Feitiços.
 *
 * Aurora dançando no céu, lua cheia, constelações que se desenham sozinhas,
 * uma torre de pedra no penhasco com as janelas acesas e uma luz pulsando no
 * alto, pinheiros com neve, um caldeirão borbulhando verde e neve caindo em
 * camadas. Faíscas douradas sobem do chão; um clique solta um feitiço.
 */

type Floco = { x: number; y: number; r: number; vy: number; fase: number };
type Brilho = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  vida: number;
  total: number;
  tam: number;
  cor: string;
};
type Estrela = { x: number; y: number; a: number; fase: number };

export function criarFeiticos(opcoes: OpcoesDaCena): Cena {
  const sorte = sorteador(1997);
  let L = 0;
  let A = 0;
  let flocos: Floco[] = [];
  let estrelas: Estrela[] = [];
  let pinheiros: { x: number; h: number; camada: number }[] = [];
  let constelacoes: number[][] = [];
  let qualConstelacao = 0;
  let tempoConstelacao = 0;
  const soltos: Brilho[] = [];
  const bolhas: { x: number; y: number; r: number; vy: number; vida: number }[] = [];
  const vapores: { x: number; y: number; r: number; vida: number; fase: number }[] = [];
  let proximaFaisca = 0;

  const spriteLua = brilho("230,225,255", 256, 0.1);
  const spriteJanela = brilho("255,200,110", 64, 0.2);
  const spriteOrbe = brilho("200,140,255", 128, 0.15);
  const spriteVerde = brilho("120,255,150", 128, 0.12);
  const spriteEstrela = brilho("255,255,255", 16);
  const spriteOuro = brilho("255,215,130", 32, 0.25);

  function geo() {
    const estreita = opcoes.estreita;
    return {
      // A torre no penhasco, à direita (ou embaixo, na tela em pé).
      tx: estreita ? L * 0.72 : L * 0.7,
      chao: estreita ? A - L * 0.16 : A * 0.86,
      th: estreita ? L * 0.72 : A * 0.62,
      tw: estreita ? L * 0.13 : Math.min(L, A) * 0.085,
      lx: estreita ? L * 0.2 : L * 0.5,
      ly: estreita ? A - L * 1.05 : A * 0.22,
      lr: estreita ? L * 0.07 : Math.min(L, A) * 0.065,
      caldeiraoX: estreita ? L * 0.3 : L * 0.9,
    };
  }

  function montar() {
    const fator = opcoes.mini ? 0.35 : opcoes.estreita ? 0.6 : 1;
    flocos = Array.from({ length: Math.round(Math.min(260, (L * A) / 4000) * fator) + 20 }, () => ({
      x: sorte(0, L),
      y: sorte(0, A),
      r: sorte(0.6, 2.6),
      vy: 0,
      fase: sorte(0, 6.28),
    }));
    for (const f of flocos) f.vy = 12 + f.r * 14;
    estrelas = Array.from({ length: opcoes.mini ? 50 : 170 }, () => ({
      x: sorte(0, L),
      y: sorte(0, A * 0.7),
      a: sorte(0.3, 1),
      fase: sorte(0, 6.28),
    }));
    pinheiros = [];
    const g = geo();
    for (let i = 0; i < (opcoes.estreita ? 9 : 16); i++) {
      const camada = i % 2;
      pinheiros.push({
        x: sorte(-0.05, opcoes.estreita ? 1.05 : 0.55) * L,
        h: (camada ? 0.16 : 0.24) * (opcoes.estreita ? L * 0.9 : A) * sorte(0.7, 1.15),
        camada,
      });
    }
    pinheiros.sort((a, b) => a.camada - b.camada);
    // Constelações: grupos de estrelas próximas, ligadas uma de cada vez.
    constelacoes = [];
    const visiveis = estrelas.map((e, i) => ({ e, i })).filter(({ e }) => e.y < g.ly + A * 0.25);
    for (let c = 0; c < 4; c++) {
      const centro = visiveis[Math.floor(sorte(0, visiveis.length))];
      if (!centro) break;
      const perto = visiveis
        .filter(({ e }) => Math.hypot(e.x - centro.e.x, e.y - centro.e.y) < Math.min(L, A) * 0.22)
        .slice(0, 6)
        .map(({ i }) => i);
      if (perto.length >= 4) constelacoes.push(perto);
    }
  }

  function soltarFeitico(x: number, y: number, quantos: number) {
    const cores = ["#ffd782", "#c79bff", "#8fe3ff", "#ffffff"];
    for (let i = 0; i < quantos; i++) {
      const ang = aleatorio(0, Math.PI * 2);
      const vel = aleatorio(40, 260);
      soltos.push({
        x,
        y,
        vx: Math.cos(ang) * vel,
        vy: Math.sin(ang) * vel,
        vida: 0,
        total: aleatorio(0.8, 1.6),
        tam: aleatorio(3, 8),
        cor: cores[Math.floor(aleatorio(0, cores.length))] ?? "#ffd782",
      });
    }
  }

  function desenharTorre(ctx: CanvasRenderingContext2D, t: number, dx: number) {
    const g = geo();
    const x = g.tx + dx;
    const base = g.chao;
    const { th, tw } = g;

    // O penhasco.
    ctx.fillStyle = "#130b26";
    ctx.beginPath();
    ctx.moveTo(x - tw * 3.2, A);
    ctx.lineTo(x - tw * 2.4, base + th * 0.02);
    ctx.lineTo(x - tw * 1.2, base - th * 0.04);
    ctx.lineTo(x + tw * 1.6, base - th * 0.02);
    ctx.lineTo(x + tw * 3.4, base + th * 0.06);
    ctx.lineTo(x + tw * 4.5, A);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(235,240,255,0.85)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - tw * 2.4, base + th * 0.02);
    ctx.lineTo(x - tw * 1.2, base - th * 0.04);
    ctx.lineTo(x + tw * 1.6, base - th * 0.02);
    ctx.stroke();

    const torre = (cx: number, largura: number, altura: number, chaoY: number, janelas: number) => {
      const topo = chaoY - altura;
      const corpo = ctx.createLinearGradient(cx - largura / 2, 0, cx + largura / 2, 0);
      corpo.addColorStop(0, "#2a1d4a");
      corpo.addColorStop(0.5, "#1c1234");
      corpo.addColorStop(1, "#110a22");
      ctx.fillStyle = corpo;
      ctx.beginPath();
      ctx.moveTo(cx - largura * 0.5, chaoY);
      ctx.lineTo(cx - largura * 0.42, topo);
      ctx.lineTo(cx + largura * 0.42, topo);
      ctx.lineTo(cx + largura * 0.5, chaoY);
      ctx.closePath();
      ctx.fill();
      // Ameias e o telhado em cone, com neve na borda.
      ctx.fillStyle = "#1a1030";
      ctx.fillRect(cx - largura * 0.55, topo - largura * 0.12, largura * 1.1, largura * 0.14);
      ctx.fillStyle = "#24164a";
      ctx.beginPath();
      ctx.moveTo(cx - largura * 0.62, topo - largura * 0.1);
      ctx.quadraticCurveTo(
        cx - largura * 0.1,
        topo - altura * 0.25,
        cx + largura * 0.18,
        topo - altura * 0.42,
      );
      ctx.quadraticCurveTo(
        cx + largura * 0.12,
        topo - altura * 0.22,
        cx + largura * 0.62,
        topo - largura * 0.1,
      );
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(240,245,255,0.9)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx - largura * 0.62, topo - largura * 0.1);
      ctx.lineTo(cx + largura * 0.62, topo - largura * 0.1);
      ctx.stroke();
      // Pedras: algumas linhas de leve.
      ctx.strokeStyle = "rgba(120,100,170,0.25)";
      ctx.lineWidth = 1;
      for (let i = 1; i < 9; i++) {
        const y = topo + (altura / 9) * i;
        ctx.beginPath();
        ctx.moveTo(cx - largura * 0.45, y);
        ctx.lineTo(cx + largura * 0.45, y);
        ctx.stroke();
      }
      // Janelas em arco, acesas e tremulando.
      for (let i = 0; i < janelas; i++) {
        const wy = topo + altura * (0.16 + i * (0.68 / janelas));
        const wx = cx + (i % 2 ? largura * 0.12 : -largura * 0.12);
        const ww = largura * 0.16;
        const wh = largura * 0.26;
        const chama = 0.7 + Math.sin(t * 7 + i * 3) * 0.12 + Math.sin(t * 13 + i) * 0.08;
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = chama * 0.8;
        ctx.drawImage(spriteJanela, wx - ww * 2.5, wy - ww * 2.2, ww * 5, ww * 5);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = `rgba(255,${Math.round(190 + chama * 40)},120,1)`;
        ctx.beginPath();
        ctx.moveTo(wx - ww / 2, wy + wh / 2);
        ctx.lineTo(wx - ww / 2, wy - wh / 6);
        ctx.arc(wx, wy - wh / 6, ww / 2, Math.PI, 0);
        ctx.lineTo(wx + ww / 2, wy + wh / 2);
        ctx.closePath();
        ctx.fill();
      }
      return topo;
    };

    torre(x + tw * 1.15, tw * 0.62, th * 0.45, base - th * 0.02, 2);
    const topo = torre(x, tw, th, base - th * 0.03, 4);

    // A luz que pulsa no alto da torre.
    const pulso = 0.75 + Math.sin(t * 1.8) * 0.25;
    const or = tw * 3.2 * pulso;
    ctx.globalCompositeOperation = "lighter";
    ctx.drawImage(spriteOrbe, x - or, topo + tw * 0.28 - or, or * 2, or * 2);
    ctx.globalCompositeOperation = "source-over";
  }

  function desenharCaldeirao(ctx: CanvasRenderingContext2D, t: number, dt: number, dx: number) {
    const g = geo();
    const s = opcoes.estreita ? L * 0.08 : Math.min(L, A) * 0.07;
    const x = g.caldeiraoX + dx;
    const y = A - s * 0.95;
    // Fogo embaixo.
    for (let i = 0; i < 5; i++) {
      const fx = x - s * 0.5 + i * s * 0.25;
      const fh = s * (0.35 + Math.sin(t * 12 + i * 2) * 0.12);
      ctx.fillStyle = i % 2 ? "rgba(255,160,60,0.9)" : "rgba(255,90,40,0.85)";
      ctx.beginPath();
      ctx.moveTo(fx - s * 0.1, y + s * 0.5);
      ctx.quadraticCurveTo(fx, y + s * 0.5 - fh * 1.6, fx + s * 0.1, y + s * 0.5);
      ctx.fill();
    }
    // O brilho verde da poção.
    ctx.globalCompositeOperation = "lighter";
    const gv = s * 3 * (0.85 + Math.sin(t * 2) * 0.1);
    ctx.drawImage(spriteVerde, x - gv, y - s * 0.5 - gv, gv * 2, gv * 2);
    ctx.globalCompositeOperation = "source-over";
    // O caldeirão.
    ctx.fillStyle = "#14101c";
    ctx.beginPath();
    ctx.ellipse(x, y, s * 0.72, s * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x - s * 0.6, y + s * 0.35, s * 0.12, s * 0.28);
    ctx.fillRect(x + s * 0.48, y + s * 0.35, s * 0.12, s * 0.28);
    ctx.fillStyle = "#231b30";
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.48, s * 0.66, s * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#6dff8f";
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.46, s * 0.56, s * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();
    // Bolhas e vapor.
    if (!opcoes.mini && Math.random() < dt * 5) {
      bolhas.push({
        x: x + aleatorio(-0.4, 0.4) * s,
        y: y - s * 0.48,
        r: aleatorio(2, 5),
        vy: aleatorio(8, 20),
        vida: 0,
      });
    }
    if (Math.random() < dt * 3) {
      vapores.push({
        x: x + aleatorio(-0.3, 0.3) * s,
        y: y - s * 0.5,
        r: s * 0.12,
        vida: 0,
        fase: aleatorio(0, 6.28),
      });
    }
    for (let i = bolhas.length - 1; i >= 0; i--) {
      const b = bolhas[i];
      if (!b) continue;
      b.vida += dt;
      b.y -= b.vy * dt;
      if (b.vida > 0.7) {
        bolhas.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = `rgba(170,255,190,${1 - b.vida / 0.7})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * (1 + b.vida), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = "lighter";
    for (let i = vapores.length - 1; i >= 0; i--) {
      const v = vapores[i];
      if (!v) continue;
      v.vida += dt;
      v.y -= s * 0.6 * dt;
      v.r += s * 0.12 * dt;
      if (v.vida > 3) {
        vapores.splice(i, 1);
        continue;
      }
      ctx.fillStyle = `rgba(110,255,150,${0.18 * (1 - v.vida / 3)})`;
      ctx.beginPath();
      ctx.arc(v.x + Math.sin(t * 1.5 + v.fase) * s * 0.3, v.y, v.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }

  return {
    redimensionar(largura, altura) {
      L = largura;
      A = altura;
      montar();
    },

    clicar(x, y) {
      soltarFeitico(x, y, 26);
    },

    desenhar(ctx, t, dt, ponteiro: Ponteiro) {
      const g = geo();

      const ceu = ctx.createLinearGradient(0, 0, 0, A);
      ceu.addColorStop(0, "#060316");
      ceu.addColorStop(0.55, "#1a0f3a");
      ceu.addColorStop(1, "#3a1d55");
      ctx.fillStyle = ceu;
      ctx.fillRect(0, 0, L, A);

      // A aurora: três fitas de luz ondulando.
      ctx.globalCompositeOperation = "lighter";
      const fitas: [number, number, string, number][] = [
        [0.18, 0.12, "90,255,200", 0.22],
        [0.26, 0.09, "150,110,255", 0.18],
        [0.12, 0.07, "255,120,220", 0.1],
      ];
      fitas.forEach(([fy, amp, cor, alfa], i) => {
        const passo = opcoes.mini ? 10 : 5;
        for (let x = 0; x < L; x += passo) {
          const onda =
            Math.sin(x * 0.006 + t * (0.25 + i * 0.07) + i) * amp * A +
            Math.sin(x * 0.017 - t * 0.4) * amp * A * 0.35;
          const y = fy * A + onda - ponteiro.y * 6;
          const h = A * (0.16 + Math.sin(x * 0.01 + t * 0.5 + i) * 0.05);
          const grad = ctx.createLinearGradient(0, y, 0, y + h);
          const forca = alfa * (0.6 + 0.4 * Math.sin(x * 0.02 + t * 0.9 + i * 2));
          grad.addColorStop(0, `rgba(${cor},0)`);
          grad.addColorStop(0.25, `rgba(${cor},${forca})`);
          grad.addColorStop(1, `rgba(${cor},0)`);
          ctx.fillStyle = grad;
          ctx.fillRect(x - ponteiro.x * 8, y, passo + 1, h);
        }
      });

      // Estrelas.
      for (const e of estrelas) {
        ctx.globalAlpha = e.a * (0.55 + 0.45 * Math.sin(t * 1.7 + e.fase));
        ctx.drawImage(spriteEstrela, e.x - 3 - ponteiro.x * 6, e.y - 3 - ponteiro.y * 4, 6, 6);
      }
      ctx.globalAlpha = 1;

      // Uma constelação se desenha, espera e some; depois vem a próxima.
      const atual = constelacoes[qualConstelacao];
      if (atual && !opcoes.mini) {
        tempoConstelacao += dt;
        const desenho = limitar(tempoConstelacao / 3, 0, 1);
        const sumir = tempoConstelacao > 7 ? limitar(1 - (tempoConstelacao - 7) / 2, 0, 1) : 1;
        ctx.strokeStyle = `rgba(255,220,150,${0.5 * sumir})`;
        ctx.lineWidth = 1;
        const pontos = atual.map((i) => estrelas[i]).filter((e): e is Estrela => Boolean(e));
        const segmentos = (pontos.length - 1) * desenho;
        ctx.beginPath();
        for (let i = 0; i < pontos.length - 1; i++) {
          const a = pontos[i];
          const b = pontos[i + 1];
          if (!a || !b) continue;
          const k = limitar(segmentos - i, 0, 1);
          if (k <= 0) break;
          ctx.moveTo(a.x - ponteiro.x * 6, a.y - ponteiro.y * 4);
          ctx.lineTo(
            a.x + (b.x - a.x) * k - ponteiro.x * 6,
            a.y + (b.y - a.y) * k - ponteiro.y * 4,
          );
        }
        ctx.stroke();
        for (const e of pontos) {
          ctx.globalAlpha = sumir * desenho;
          ctx.drawImage(spriteOuro, e.x - 7 - ponteiro.x * 6, e.y - 7 - ponteiro.y * 4, 14, 14);
        }
        ctx.globalAlpha = 1;
        if (tempoConstelacao > 9.5) {
          tempoConstelacao = 0;
          qualConstelacao = (qualConstelacao + 1) % constelacoes.length;
        }
      }

      // A lua.
      const lx = g.lx - ponteiro.x * 10;
      const ly = g.ly - ponteiro.y * 6;
      const halo = g.lr * 6;
      ctx.drawImage(spriteLua, lx - halo, ly - halo, halo * 2, halo * 2);
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#f2efe2";
      ctx.beginPath();
      ctx.arc(lx, ly, g.lr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(160,150,190,0.22)";
      for (const [cx, cy, cr] of [
        [-0.3, -0.2, 0.22],
        [0.32, 0.1, 0.16],
        [-0.05, 0.38, 0.12],
        [0.2, -0.38, 0.09],
      ] as const) {
        ctx.beginPath();
        ctx.arc(lx + cx * g.lr, ly + cy * g.lr, cr * g.lr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Montanhas ao longe, com neve no topo.
      const montanhas = (
        base: number,
        amp: number,
        cor: string,
        desloc: number,
        semente: number,
      ) => {
        ctx.fillStyle = cor;
        ctx.beginPath();
        ctx.moveTo(0, A);
        const cume: [number, number][] = [];
        for (let x = -40; x <= L + 40; x += 30) {
          const y =
            base -
            Math.abs(Math.sin(x * 0.004 + semente)) * amp -
            Math.abs(Math.sin(x * 0.011 + semente * 2)) * amp * 0.4;
          cume.push([x - ponteiro.x * desloc, y]);
          ctx.lineTo(x - ponteiro.x * desloc, y);
        }
        ctx.lineTo(L + 40, A);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(225,230,255,0.26)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        cume.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.stroke();
      };
      montanhas(A * (opcoes.estreita ? 0.78 : 0.7), A * 0.16, "#241542", 6, 1.3);
      montanhas(A * (opcoes.estreita ? 0.86 : 0.82), A * 0.1, "#190e31", 12, 4.1);

      desenharTorre(ctx, t, -ponteiro.x * 18);

      // Pinheiros com neve, em duas camadas.
      for (const p of pinheiros) {
        const x = p.x - ponteiro.x * (p.camada ? 16 : 26);
        const base = A + 4;
        for (let i = 0; i < 3; i++) {
          const largura = p.h * (0.36 - i * 0.08);
          const topo = base - p.h * (0.42 + i * 0.26);
          const baixo = base - p.h * (0.1 + i * 0.26);
          ctx.fillStyle = p.camada ? "#160c2c" : "#0e0820";
          ctx.beginPath();
          ctx.moveTo(x - largura, baixo);
          ctx.lineTo(x, topo);
          ctx.lineTo(x + largura, baixo);
          ctx.closePath();
          ctx.fill();
          // Neve acumulada na ponta de cada andar do pinheiro.
          const k = 0.32;
          ctx.fillStyle = p.camada ? "rgba(225,228,250,0.75)" : "rgba(240,242,255,0.9)";
          ctx.beginPath();
          ctx.moveTo(x, topo);
          ctx.lineTo(x + largura * k, topo + (baixo - topo) * k);
          ctx.quadraticCurveTo(
            x,
            topo + (baixo - topo) * k * 0.7,
            x - largura * k,
            topo + (baixo - topo) * k,
          );
          ctx.closePath();
          ctx.fill();
        }
      }

      desenharCaldeirao(ctx, t, dt, -ponteiro.x * 22);

      // Faíscas mágicas subindo do chão.
      proximaFaisca -= dt;
      if (proximaFaisca <= 0) {
        soltos.push({
          x: aleatorio(0, L),
          y: A + 5,
          vx: aleatorio(-10, 10),
          vy: -aleatorio(20, 50),
          vida: 0,
          total: aleatorio(4, 8),
          tam: aleatorio(2, 4),
          cor: aleatorio(0, 1) < 0.6 ? "#ffd782" : "#c79bff",
        });
        proximaFaisca = opcoes.mini ? 0.6 : 0.18;
      }

      // Neve, em camadas: os flocos grandes estão mais perto e caem mais rápido.
      ctx.fillStyle = "#f4f2ff";
      for (const f of flocos) {
        f.y += f.vy * dt;
        f.x += Math.sin(t * 0.8 + f.fase) * 12 * dt;
        if (f.y > A + 5) {
          f.y = -5;
          f.x = aleatorio(0, L);
        }
        ctx.globalAlpha = 0.45 + f.r * 0.2;
        ctx.beginPath();
        ctx.arc(f.x - ponteiro.x * f.r * 6, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.globalCompositeOperation = "lighter";
      for (let i = soltos.length - 1; i >= 0; i--) {
        const s = soltos[i];
        if (!s) continue;
        s.vida += dt;
        if (s.vida > s.total) {
          soltos.splice(i, 1);
          continue;
        }
        s.vx *= 0.97;
        s.vy = s.vy * 0.97 - 6 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const k = s.vida / s.total;
        ctx.globalAlpha = Math.sin(k * Math.PI) * (0.7 + 0.3 * Math.sin(t * 12 + i));
        ctx.fillStyle = s.cor;
        faisca(ctx, s.x, s.y, s.tam);
        ctx.drawImage(spriteOuro, s.x - s.tam * 2, s.y - s.tam * 2, s.tam * 4, s.tam * 4);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    },
  };
}
