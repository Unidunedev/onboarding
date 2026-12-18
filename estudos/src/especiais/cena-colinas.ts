import {
  aleatorio,
  alturaDaOnda,
  brilho,
  corEntre,
  folha,
  limitar,
  sorteador,
  type Cena,
  type Onda,
  type OpcoesDaCena,
  type Ponteiro,
} from "./motor";

/**
 * Vale das Colinas.
 *
 * O céu segue o relógio de quem está estudando: de manhã, sol e passarinhos;
 * no fim da tarde, tudo dourado; à noite, lua, estrelas, janelas acesas e
 * vaga-lumes. As casinhas soltam fumaça pela chaminé, a grama balança com o
 * vento, e um clique solta um punhado de folhas (ou vaga-lumes, à noite).
 */

type Momento = { h: number; topo: string; baixo: string; luz: number; sol: string };

// O céu ao longo do dia (hora local).
const MOMENTOS: Momento[] = [
  { h: 0, topo: "#0b1430", baixo: "#22305a", luz: 0, sol: "#f4f1d8" },
  { h: 5, topo: "#0f1a3a", baixo: "#2d3a63", luz: 0.05, sol: "#f4f1d8" },
  { h: 6.5, topo: "#5b6fa8", baixo: "#f2b38a", luz: 0.55, sol: "#ffd9a0" },
  { h: 8, topo: "#6fb0e6", baixo: "#cfe8f2", luz: 1, sol: "#fff6d8" },
  { h: 16, topo: "#69a9e0", baixo: "#d2ecf2", luz: 1, sol: "#fff4d0" },
  { h: 18, topo: "#6d78b8", baixo: "#f7b578", luz: 0.7, sol: "#ffb36a" },
  { h: 19.3, topo: "#2c2f63", baixo: "#c8708a", luz: 0.3, sol: "#ff8a5a" },
  { h: 20.5, topo: "#121a3c", baixo: "#3a3768", luz: 0.06, sol: "#f4f1d8" },
  { h: 24, topo: "#0b1430", baixo: "#22305a", luz: 0, sol: "#f4f1d8" },
];

function momentoDe(h: number) {
  for (let i = 0; i < MOMENTOS.length - 1; i++) {
    const a = MOMENTOS[i];
    const b = MOMENTOS[i + 1];
    if (!a || !b) continue;
    if (h >= a.h && h <= b.h) {
      const k = (h - a.h) / (b.h - a.h || 1);
      return {
        topo: corEntre(a.topo, b.topo, k),
        baixo: corEntre(a.baixo, b.baixo, k),
        luz: a.luz + (b.luz - a.luz) * k,
        sol: corEntre(a.sol, b.sol, k),
      };
    }
  }
  return { topo: "#0b1430", baixo: "#22305a", luz: 0, sol: "#f4f1d8" };
}

type Camada = { base: number; ondas: Onda[]; dia: string; noite: string; parallax: number };
type Casa = {
  fx: number;
  escala: number;
  fumaca: { x: number; y: number; r: number; vida: number }[];
  proxima: number;
};
type Tufo = { fx: number; altura: number; fase: number; flor: string | null };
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
  brilha: boolean;
};

export function criarColinas(opcoes: OpcoesDaCena): Cena {
  const sorte = sorteador(1958);
  let L = 0;
  let A = 0;
  let camadas: Camada[] = [];
  let casas: Casa[] = [];
  let tufos: Tufo[] = [];
  let estrelas: { x: number; y: number; a: number; fase: number }[] = [];
  let nuvens: { x: number; y: number; esc: number; vel: number }[] = [];
  let vagalumes: { x: number; y: number; fase: number; vel: number; raio: number }[] = [];
  let passaros: { x: number; y: number; vel: number; fase: number; tam: number }[] = [];
  const soltos: Voador[] = [];
  let proximaFolha = 1;
  let hora = 12;
  let relogio = 0;

  // Três nuvens: branca de dia, rosada no nascer e no pôr do sol, azulada de noite.
  const spriteNuvem = criarNuvem("#ffffff");
  const spriteNuvemRosa = criarNuvem("#ffd2c0");
  const spriteNuvemNoite = criarNuvem("#4f557e");
  const spriteLua = brilho("240,240,220", 128, 0.12);
  const spriteSol = brilho("255,236,190", 256, 0.08);
  const spriteVagalume = brilho("230,255,140", 32, 0.25);
  const spriteJanela = brilho("255,205,120", 48, 0.2);
  const spriteEstrela = brilho("255,255,255", 16);

  function criarNuvem(cor: string) {
    const c = document.createElement("canvas");
    c.width = 220;
    c.height = 90;
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.fillStyle = cor;
      const bolhas: [number, number, number][] = [
        [50, 60, 28],
        [85, 45, 36],
        [125, 40, 40],
        [160, 55, 30],
        [105, 64, 30],
        [140, 66, 24],
      ];
      for (const [x, y, r] of bolhas) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return c;
  }

  function lerHora() {
    const d = opcoes.agora ? opcoes.agora() : new Date();
    hora = d.getHours() + d.getMinutes() / 60;
  }

  function montar() {
    lerHora();
    const estreita = opcoes.estreita;
    // Na tela em pé, as colinas ficam na parte de baixo (o texto vai em cima).
    const chao = estreita ? A - L * 0.62 : A * 0.5;
    const sobra = estreita ? L * 0.62 : A * 0.5;
    camadas = [
      {
        base: chao + sobra * 0.05,
        ondas: ondas(0.012, 0.004, sobra * 0.12),
        dia: "#9cc3a5",
        noite: "#1f3340",
        parallax: 6,
      },
      {
        base: chao + sobra * 0.25,
        ondas: ondas(0.02, 0.006, sobra * 0.1),
        dia: "#7db67b",
        noite: "#1d3a34",
        parallax: 12,
      },
      {
        base: chao + sobra * 0.48,
        ondas: ondas(0.016, 0.005, sobra * 0.09),
        dia: "#5f9f57",
        noite: "#183225",
        parallax: 20,
      },
      {
        base: chao + sobra * 0.78,
        ondas: ondas(0.011, 0.003, sobra * 0.08),
        dia: "#4b8b41",
        noite: "#12291b",
        parallax: 34,
      },
    ];
    casas = (estreita ? [0.35, 0.55, 0.78] : [0.55, 0.65, 0.76, 0.86]).map((fx, i) => ({
      fx,
      escala: (estreita ? L * 0.065 : Math.min(L, A) * 0.06) * (i % 2 ? 0.85 : 1),
      fumaca: [],
      proxima: sorte(0, 1.5),
    }));
    const quantosTufos = opcoes.mini ? 30 : Math.round(L / 14);
    tufos = Array.from({ length: quantosTufos }, () => ({
      fx: sorte(0, 1),
      altura: sorte(0.6, 1.3),
      fase: sorte(0, 6.28),
      flor:
        sorte(0, 1) < 0.3
          ? (["#fff6e8", "#ffd447", "#f4a6c2", "#c9b6ff"][Math.floor(sorte(0, 4))] ?? null)
          : null,
    }));
    estrelas = Array.from({ length: opcoes.mini ? 40 : 140 }, () => ({
      x: sorte(0, L),
      y: sorte(0, chao),
      a: sorte(0.3, 1),
      fase: sorte(0, 6.28),
    }));
    nuvens = Array.from({ length: opcoes.mini ? 3 : 6 }, () => ({
      x: sorte(-0.2, 1.1) * L,
      y: sorte(0.05, 0.45) * chao,
      esc: sorte(0.5, 1.1) * (estreita ? 0.7 : 1),
      vel: sorte(4, 12),
    }));
    vagalumes = Array.from({ length: opcoes.mini ? 10 : estreita ? 18 : 32 }, () => ({
      x: sorte(0.3, 1) * L,
      y: sorte(chao + sobra * 0.25, A - 10),
      fase: sorte(0, 6.28),
      vel: sorte(0.3, 0.9),
      raio: sorte(10, 30),
    }));
    passaros = Array.from({ length: 4 }, () => ({
      x: sorte(0, L),
      y: sorte(0.12, 0.35) * chao,
      vel: sorte(28, 46),
      fase: sorte(0, 6.28),
      tam: sorte(5, 8),
    }));
  }

  function ondas(f1: number, f2: number, amp: number): Onda[] {
    return [
      { amp, freq: f1 / 4, fase: sorte(0, 6.28) },
      { amp: amp * 0.55, freq: f1 / 1.7, fase: sorte(0, 6.28) },
      { amp: amp * 0.2, freq: f2 * 3, fase: sorte(0, 6.28) },
    ];
  }

  function alturaNa(c: Camada, x: number) {
    return alturaDaOnda(c.base, c.ondas, x);
  }

  function soltar(x: number, y: number, noite: boolean, quantos: number) {
    for (let i = 0; i < quantos; i++) {
      const ang = aleatorio(-Math.PI, 0);
      const vel = aleatorio(60, 220);
      soltos.push({
        x,
        y,
        vx: Math.cos(ang) * vel,
        vy: Math.sin(ang) * vel,
        vida: 0,
        total: aleatorio(1.4, 2.6),
        ang: aleatorio(0, 6.28),
        giro: aleatorio(-4, 4),
        cor: noite
          ? "#e8ff8c"
          : (["#6fa84a", "#8cc152", "#c7d96a", "#f4a6c2", "#e9b44c"][Math.floor(aleatorio(0, 5))] ??
            "#8cc152"),
        tam: aleatorio(4, 8),
        brilha: noite,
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
      soltar(x, y, momentoDe(hora).luz < 0.4, 16);
    },

    desenhar(ctx, t, dt, ponteiro: Ponteiro) {
      relogio += dt;
      if (relogio > 30) {
        relogio = 0;
        lerHora();
      }
      const m = momentoDe(hora);
      const noite = 1 - m.luz;
      const estreita = opcoes.estreita;
      const chao = camadas[0]?.base ?? A * 0.5;

      // Céu.
      const ceu = ctx.createLinearGradient(0, 0, 0, chao + 40);
      ceu.addColorStop(0, m.topo);
      ceu.addColorStop(1, m.baixo);
      ctx.fillStyle = ceu;
      ctx.fillRect(0, 0, L, A);

      // Estrelas, só quando escurece.
      if (noite > 0.35) {
        ctx.globalCompositeOperation = "lighter";
        for (const e of estrelas) {
          ctx.globalAlpha = (noite - 0.35) * 1.5 * e.a * (0.6 + 0.4 * Math.sin(t * 1.5 + e.fase));
          ctx.drawImage(spriteEstrela, e.x - 3, e.y - 3, 6, 6);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
      }

      // Sol (de dia) ou lua (de noite), num arco pelo céu.
      const dia = hora >= 6 && hora <= 19.5;
      const k = dia ? (hora - 6) / 13.5 : ((hora + 24 - 19.5) % 24) / 10.5;
      const arcoX = (estreita ? 0.2 : 0.42) * L + k * (estreita ? 0.65 : 0.52) * L;
      const arcoY = chao * (0.85 - Math.sin(k * Math.PI) * 0.7);
      const astroX = arcoX - ponteiro.x * 4;
      const astroY = arcoY - ponteiro.y * 4;
      if (dia) {
        const ts = Math.min(L, A) * 0.42;
        ctx.globalCompositeOperation = "lighter";
        ctx.drawImage(spriteSol, astroX - ts, astroY - ts, ts * 2, ts * 2);
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = m.sol;
        ctx.beginPath();
        ctx.arc(astroX, astroY, Math.min(L, A) * 0.045, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const tl = Math.min(L, A) * 0.22;
        ctx.globalCompositeOperation = "lighter";
        ctx.drawImage(spriteLua, astroX - tl, astroY - tl, tl * 2, tl * 2);
        ctx.globalCompositeOperation = "source-over";
        const rl = Math.min(L, A) * 0.04;
        ctx.fillStyle = "#f4f1dc";
        ctx.beginPath();
        ctx.arc(astroX, astroY, rl, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(170,170,150,0.25)";
        ctx.beginPath();
        ctx.arc(astroX - rl * 0.3, astroY - rl * 0.2, rl * 0.25, 0, Math.PI * 2);
        ctx.arc(astroX + rl * 0.35, astroY + rl * 0.3, rl * 0.18, 0, Math.PI * 2);
        ctx.fill();
      }

      // Nuvens passando.
      for (const n of nuvens) {
        n.x += n.vel * dt;
        if (n.x > L + 60) n.x = -260 * n.esc;
        const w = 220 * n.esc;
        const nx = n.x - ponteiro.x * 3;
        const rosa = limitar(1 - Math.abs(m.luz - 0.45) * 2.6, 0, 1);
        ctx.globalAlpha = 0.85 * m.luz * (1 - rosa);
        ctx.drawImage(spriteNuvem, nx, n.y, w, 90 * n.esc);
        ctx.globalAlpha = 0.85 * rosa;
        ctx.drawImage(spriteNuvemRosa, nx, n.y, w, 90 * n.esc);
        ctx.globalAlpha = 0.7 * (1 - m.luz);
        ctx.drawImage(spriteNuvemNoite, nx, n.y, w, 90 * n.esc);
      }
      ctx.globalAlpha = 1;

      // Passarinhos, de dia.
      if (m.luz > 0.6 && !opcoes.mini) {
        ctx.strokeStyle = "rgba(40,50,60,0.65)";
        ctx.lineWidth = 1.6;
        ctx.lineCap = "round";
        for (const p of passaros) {
          p.x += p.vel * dt;
          if (p.x > L + 20) p.x = -20;
          const bater = Math.sin(t * 9 + p.fase) * p.tam * 0.6;
          const y = p.y + Math.sin(t * 0.8 + p.fase) * 6;
          ctx.beginPath();
          ctx.moveTo(p.x - p.tam, y - bater);
          ctx.quadraticCurveTo(p.x - p.tam * 0.4, y - 1, p.x, y);
          ctx.quadraticCurveTo(p.x + p.tam * 0.4, y - 1, p.x + p.tam, y - bater);
          ctx.stroke();
        }
      }

      // As colinas, da mais longe para a mais perto.
      camadas.forEach((c, i) => {
        const dx = -ponteiro.x * c.parallax;
        const cor = corEntre(c.dia, c.noite, noite * 0.85);
        ctx.fillStyle = cor;
        ctx.beginPath();
        ctx.moveTo(-60, A);
        for (let x = -60; x <= L + 60; x += 8) ctx.lineTo(x, alturaNa(c, x - dx));
        ctx.lineTo(L + 60, A);
        ctx.closePath();
        ctx.save();
        ctx.translate(dx, 0);
        ctx.fill();
        ctx.restore();

        // As casinhas moram na terceira colina.
        if (i === 2) {
          for (const casa of casas) desenharCasa(ctx, casa, c, dx, t, dt, noite);
          if (!opcoes.mini) desenharCerca(ctx, c, dx, noite);
        }
        // A árvore grande, na colina da frente.
        if (i === 3) {
          desenharArvore(
            ctx,
            (estreita ? 0.86 : 0.93) * L + dx,
            alturaNa(c, (estreita ? 0.86 : 0.93) * L) + 6,
            t,
            noite,
          );
          desenharCaminho(ctx, c, dx, noite);
          desenharGrama(ctx, c, dx, t, noite);
        }
      });

      // Folhas soltas de dia, vaga-lumes à noite.
      if (!opcoes.mini && m.luz > 0.35) {
        proximaFolha -= dt;
        if (proximaFolha <= 0) {
          soltos.push({
            x: -10,
            y: aleatorio(0.2, 0.7) * A,
            vx: aleatorio(40, 80),
            vy: aleatorio(10, 30),
            vida: 0,
            total: 12,
            ang: aleatorio(0, 6.28),
            giro: aleatorio(-2, 2),
            cor: ["#6fa84a", "#c7d96a", "#e9b44c"][Math.floor(aleatorio(0, 3))] ?? "#6fa84a",
            tam: aleatorio(4, 7),
            brilha: false,
          });
          proximaFolha = aleatorio(1.2, 3);
        }
      }
      if (noite > 0.45) {
        ctx.globalCompositeOperation = "lighter";
        for (const v of vagalumes) {
          const x = v.x + Math.sin(t * v.vel + v.fase) * v.raio - ponteiro.x * 26;
          const y = v.y + Math.cos(t * v.vel * 1.3 + v.fase) * v.raio * 0.6;
          const piscar = Math.max(0, Math.sin(t * 2.2 + v.fase * 3));
          ctx.globalAlpha = (noite - 0.45) * 1.8 * piscar;
          ctx.drawImage(spriteVagalume, x - 9, y - 9, 18, 18);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
      }

      for (let i = soltos.length - 1; i >= 0; i--) {
        const s = soltos[i];
        if (!s) continue;
        s.vida += dt;
        if (s.vida > s.total || s.y > A + 20 || s.x > L + 20) {
          soltos.splice(i, 1);
          continue;
        }
        s.vy += (s.brilha ? -10 : 70) * dt;
        s.vx *= 0.99;
        s.x += (s.vx + Math.sin(t * 2 + i) * 20) * dt;
        s.y += s.vy * dt;
        s.ang += s.giro * dt;
        const fim = limitar((s.total - s.vida) / 0.6, 0, 1);
        ctx.globalAlpha = fim;
        if (s.brilha) {
          ctx.globalCompositeOperation = "lighter";
          ctx.drawImage(spriteVagalume, s.x - 10, s.y - 10, 20, 20);
          ctx.globalCompositeOperation = "source-over";
        } else {
          folha(ctx, s.x, s.y, s.tam, s.ang, s.cor);
        }
        ctx.globalAlpha = 1;
      }

      // De noite, um véu azul por cima de tudo.
      if (noite > 0.05) {
        ctx.fillStyle = `rgba(10,20,50,${noite * 0.18})`;
        ctx.fillRect(0, 0, L, A);
      }
    },
  };

  function desenharCasa(
    ctx: CanvasRenderingContext2D,
    casa: Casa,
    c: Camada,
    dx: number,
    t: number,
    dt: number,
    noite: number,
  ) {
    const s = casa.escala;
    const x = casa.fx * L + dx;
    const y = alturaNa(c, casa.fx * L) + s * 0.25;
    const parede = corEntre("#f1e2c2", "#4a4a5a", noite * 0.75);
    const telhado = corEntre("#9b4f33", "#3a2530", noite * 0.7);
    // Chaminé e fumaça.
    const cx = x + s * 0.32;
    const cy = y - s * 1.28;
    ctx.fillStyle = corEntre("#8a6a55", "#2e2530", noite * 0.7);
    ctx.fillRect(cx - s * 0.08, cy, s * 0.16, s * 0.4);
    casa.proxima -= dt;
    if (casa.proxima <= 0 && !opcoes.mini) {
      casa.fumaca.push({ x: 0, y: 0, r: s * 0.08, vida: 0 });
      casa.proxima = aleatorio(0.35, 0.7);
    }
    for (let i = casa.fumaca.length - 1; i >= 0; i--) {
      const f = casa.fumaca[i];
      if (!f) continue;
      f.vida += dt;
      f.y -= s * 0.35 * dt;
      f.x += s * 0.18 * dt + Math.sin(t + i) * 0.2;
      f.r += s * 0.06 * dt;
      if (f.vida > 4) {
        casa.fumaca.splice(i, 1);
        continue;
      }
      ctx.fillStyle = `rgba(${noite > 0.5 ? "190,190,210" : "245,245,245"},${0.45 * (1 - f.vida / 4)})`;
      ctx.beginPath();
      ctx.arc(cx + f.x, cy + f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Corpo e telhado.
    ctx.fillStyle = parede;
    ctx.fillRect(x - s * 0.55, y - s * 0.75, s * 1.1, s * 0.75);
    ctx.fillStyle = telhado;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.7, y - s * 0.72);
    ctx.lineTo(x, y - s * 1.32);
    ctx.lineTo(x + s * 0.7, y - s * 0.72);
    ctx.closePath();
    ctx.fill();
    // Porta e janela (acesa de noite, com um brilho que tremula).
    ctx.fillStyle = corEntre("#6b4a32", "#24181a", noite * 0.6);
    ctx.fillRect(x - s * 0.36, y - s * 0.45, s * 0.22, s * 0.45);
    const acesa = limitar((noite - 0.3) * 2, 0, 1);
    ctx.fillStyle = corEntre("#9fc4d8", "#ffce78", acesa);
    ctx.fillRect(x + s * 0.08, y - s * 0.55, s * 0.26, s * 0.22);
    if (acesa > 0) {
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = acesa * (0.75 + Math.sin(t * 6 + casa.fx * 40) * 0.1);
      ctx.drawImage(spriteJanela, x + s * 0.21 - s * 0.6, y - s * 0.44 - s * 0.6, s * 1.2, s * 1.2);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }
  }

  function desenharCerca(ctx: CanvasRenderingContext2D, c: Camada, dx: number, noite: number) {
    const de = (opcoes.estreita ? 0.05 : 0.4) * L;
    const ate = (opcoes.estreita ? 0.3 : 0.52) * L;
    ctx.strokeStyle = corEntre("#8a6a4a", "#2a2228", noite * 0.7);
    ctx.lineWidth = 2;
    const pontos: [number, number][] = [];
    for (let x = de; x <= ate; x += 16) {
      const y = alturaNa(c, x) + 2;
      pontos.push([x + dx, y]);
      ctx.beginPath();
      ctx.moveTo(x + dx, y);
      ctx.lineTo(x + dx, y - 12);
      ctx.stroke();
    }
    for (const altura of [8, 4]) {
      ctx.beginPath();
      pontos.forEach(([x, y], i) => (i ? ctx.lineTo(x, y - altura) : ctx.moveTo(x, y - altura)));
      ctx.stroke();
    }
  }

  function desenharArvore(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    t: number,
    noite: number,
  ) {
    const s = opcoes.estreita ? L * 0.2 : Math.min(L, A) * 0.32;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 0.6) * 0.012);
    ctx.fillStyle = corEntre("#6b4a32", "#1e1618", noite * 0.7);
    ctx.beginPath();
    ctx.moveTo(-s * 0.06, 0);
    ctx.quadraticCurveTo(-s * 0.03, -s * 0.4, -s * 0.09, -s * 0.62);
    ctx.lineTo(s * 0.05, -s * 0.62);
    ctx.quadraticCurveTo(s * 0.02, -s * 0.4, s * 0.08, 0);
    ctx.closePath();
    ctx.fill();
    const copas: [number, number, number, string][] = [
      [-0.18, -0.72, 0.24, "#3f7a36"],
      [0.16, -0.7, 0.22, "#3a7032"],
      [0, -0.88, 0.28, "#4a8a3d"],
      [-0.08, -0.62, 0.2, "#55964a"],
      [0.12, -0.9, 0.18, "#5ea052"],
    ];
    for (const [fx, fy, fr, cor] of copas) {
      ctx.fillStyle = corEntre(cor, "#13261a", noite * 0.8);
      ctx.beginPath();
      ctx.arc(fx * s + Math.sin(t * 0.9 + fx * 10) * 1.5, fy * s, fr * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function desenharCaminho(ctx: CanvasRenderingContext2D, c: Camada, dx: number, noite: number) {
    const inicioX = (opcoes.estreita ? 0.45 : 0.6) * L + dx;
    const topoX = (opcoes.estreita ? 0.55 : 0.68) * L + dx;
    const topoY = alturaNa(c, (opcoes.estreita ? 0.55 : 0.68) * L) + 4;
    ctx.fillStyle = corEntre("#d9c59a", "#3d3a3a", noite * 0.7);
    ctx.beginPath();
    ctx.moveTo(inicioX - L * 0.06, A);
    ctx.bezierCurveTo(
      inicioX - L * 0.02,
      A - (A - topoY) * 0.5,
      topoX + L * 0.05,
      topoY + (A - topoY) * 0.4,
      topoX - 3,
      topoY,
    );
    ctx.lineTo(topoX + 3, topoY);
    ctx.bezierCurveTo(
      topoX + L * 0.07,
      topoY + (A - topoY) * 0.4,
      inicioX + L * 0.03,
      A - (A - topoY) * 0.5,
      inicioX + L * 0.05,
      A,
    );
    ctx.closePath();
    ctx.fill();
  }

  function desenharGrama(
    ctx: CanvasRenderingContext2D,
    c: Camada,
    dx: number,
    t: number,
    noite: number,
  ) {
    ctx.lineWidth = 1.5;
    ctx.lineCap = "round";
    const verde = corEntre("#3c7a33", "#0f2216", noite * 0.8);
    for (const tufo of tufos) {
      const x = tufo.fx * L + dx;
      const y = alturaNa(c, tufo.fx * L) + 3;
      const h = 12 * tufo.altura;
      const vento = Math.sin(t * 1.6 + tufo.fx * 20) * 3;
      ctx.strokeStyle = verde;
      for (const lado of [-3, 0, 3]) {
        ctx.beginPath();
        ctx.moveTo(x + lado, y);
        ctx.quadraticCurveTo(x + lado + vento * 0.3, y - h * 0.5, x + lado * 1.4 + vento, y - h);
        ctx.stroke();
      }
      if (tufo.flor) {
        ctx.fillStyle = corEntre(tufo.flor, "#33334a", noite * 0.6);
        ctx.beginPath();
        ctx.arc(x + vento, y - h - 2, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}
