import { aleatorio, brilho, encaixe, faisca, folha, type Cena, type OpcoesDaCena } from "./motor";

/**
 * Efeitos por cima das capas dos ambientes mais novos (Beco de Tóquio,
 * Metrópole na Chuva, Orla Neon e Caminho do Samurai).
 *
 * Igual aos especiais: a imagem fica no CSS e aqui só desenhamos o que mexe,
 * num canvas transparente. Os pontos (x, y) são frações da imagem 1672×941;
 * `encaixe` leva cada um para o lugar certo da tela.
 */

type Ponto = readonly [number, number];
type Gota = { x: number; y: number; vel: number; comp: number; alfa: number };
type Onda = { x: number; y: number; r: number; vida: number; total: number };
type Particula = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  vida: number;
  total: number;
  ang: number;
  giro: number;
  tam: number;
  cor: string;
};

// ---------- Peças que os ambientes dividem ----------

/**
 * No computador, o lado esquerdo da capa fica sob o véu do texto. Detalhes
 * pequenos presos à imagem (brilhos, espuma) só aparecem fora dele.
 */
function foraDoTexto(x: number, largura: number) {
  return x > largura * 0.45;
}

/** Chuva em duas camadas (perto e longe), desenhada num traço só por camada. */
function criarChuva(quantas: number, inclinacao: number, cor: string) {
  let gotas: Gota[] = [];
  let L = 0;
  let A = 0;
  return {
    redimensionar(largura: number, altura: number) {
      L = largura;
      A = altura;
      gotas = Array.from({ length: quantas }, () => {
        const perto = Math.random() < 0.35;
        return {
          x: aleatorio(-0.1, 1.1) * L,
          y: aleatorio(0, 1) * A,
          vel: perto ? aleatorio(900, 1200) : aleatorio(520, 720),
          comp: perto ? aleatorio(16, 26) : aleatorio(8, 13),
          alfa: perto ? 0.32 : 0.18,
        };
      });
    },
    desenhar(ctx: CanvasRenderingContext2D, dt: number, vento: number) {
      const inc = inclinacao + vento * 0.08;
      ctx.lineCap = "round";
      for (const camada of [0.18, 0.32]) {
        ctx.strokeStyle = `rgba(${cor},${camada})`;
        ctx.lineWidth = camada > 0.2 ? 1.2 : 0.8;
        ctx.beginPath();
        for (const g of gotas) {
          if (g.alfa !== camada) continue;
          g.y += g.vel * dt;
          g.x += g.vel * inc * dt;
          if (g.y > A + 20) {
            g.y = aleatorio(-40, -5);
            g.x = aleatorio(-0.1, 1.1) * L;
          }
          ctx.moveTo(g.x, g.y);
          ctx.lineTo(g.x - g.comp * inc, g.y - g.comp);
        }
        ctx.stroke();
      }
    },
  };
}

/** Respingos de chuva numa poça (elipses que abrem e somem). */
function criarRespingos(cor: string) {
  const ondas: Onda[] = [];
  let proxima = 0;
  return {
    soltar(x: number, y: number, r = 1) {
      ondas.push({ x, y, r, vida: 0, total: aleatorio(0.5, 0.9) });
    },
    desenhar(
      ctx: CanvasRenderingContext2D,
      dt: number,
      area: () => { x: number; y: number } | null,
      porSegundo: number,
    ) {
      proxima -= dt;
      while (proxima <= 0) {
        proxima += 1 / porSegundo;
        const p = area();
        if (p) ondas.push({ x: p.x, y: p.y, r: 1, vida: 0, total: aleatorio(0.5, 0.9) });
      }
      ctx.lineWidth = 1;
      for (let i = ondas.length - 1; i >= 0; i--) {
        const o = ondas[i];
        if (!o) continue;
        o.vida += dt;
        if (o.vida > o.total) {
          ondas.splice(i, 1);
          continue;
        }
        const k = o.vida / o.total;
        const raio = 2 + k * 14 * o.r;
        ctx.strokeStyle = `rgba(${cor},${0.45 * (1 - k)})`;
        ctx.beginPath();
        ctx.ellipse(o.x, o.y, raio, raio * 0.28, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    },
  };
}

/** Luzes que respiram ou piscam (letreiros, lampiões, janelas). */
function luz(
  ctx: CanvasRenderingContext2D,
  sprite: HTMLCanvasElement,
  x: number,
  y: number,
  raio: number,
  alfa: number,
) {
  ctx.globalAlpha = Math.max(0, Math.min(1, alfa));
  ctx.drawImage(sprite, x - raio, y - raio, raio * 2, raio * 2);
}

/** Uma piscada de letreiro: quase sempre aceso, às vezes falha rapidinho. */
function tremor(t: number, fase: number) {
  const falha = Math.sin(t * 13 + fase * 7) > 0.985 || Math.sin(t * 0.9 + fase) > 0.995;
  return falha ? 0.25 : 0.85 + Math.sin(t * 2.2 + fase) * 0.15;
}

/** Faíscas/folhas soltas com gravidade leve. */
function moverParticulas(lista: Particula[], dt: number, gravidade: number, arrasto: number) {
  for (let i = lista.length - 1; i >= 0; i--) {
    const p = lista[i];
    if (!p) continue;
    p.vida += dt;
    if (p.vida > p.total) {
      lista.splice(i, 1);
      continue;
    }
    p.vx *= 1 - arrasto * dt;
    p.vy += gravidade * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.ang += p.giro * dt;
  }
}

// ---------- Beco de Tóquio ----------

const TOQUIO = {
  poste: [0.523, 0.298] as Ponto,
  posteLonge: [0.413, 0.462] as Ponto,
  maquina: [0.612, 0.53] as Ponto,
  placa: [0.625, 0.4] as Ponto,
  luminarias: [
    [0.921, 0.239],
    [0.834, 0.42],
    [0.876, 0.392],
  ] as Ponto[],
  rua: { x0: 0.34, x1: 0.8, y0: 0.72, y1: 0.98 },
};

export function criarToquio(opcoes: OpcoesDaCena): Cena {
  let L = 0;
  let A = 0;
  const chuva = criarChuva(opcoes.estreita ? 160 : 320, 0.05, "200,215,235");
  const respingos = criarRespingos("210,225,240");
  const spriteQuente = brilho("255,205,140", 64, 0.15);
  const spriteFrio = brilho("170,225,255", 64, 0.15);
  const spritePoste = brilho("230,240,255", 64, 0.12);

  return {
    redimensionar(largura, altura) {
      L = largura;
      A = altura;
      chuva.redimensionar(L, A);
    },
    clicar(x, y) {
      for (let i = 0; i < 4; i++)
        respingos.soltar(x + aleatorio(-14, 14), y + aleatorio(-5, 5), aleatorio(1.4, 2.4));
    },
    desenhar(ctx, t, dt, ponteiro) {
      ctx.clearRect(0, 0, L, A);
      const m = encaixe(L, A);
      ctx.globalCompositeOperation = "lighter";

      // As luzes da rua respirando e a máquina de bebidas piscando.
      const [px, py] = TOQUIO.poste;
      luz(ctx, spritePoste, m.x(px), m.y(py), m.tam(0.05), 0.55 + Math.sin(t * 1.3) * 0.08);
      const [lx, ly] = TOQUIO.posteLonge;
      luz(ctx, spritePoste, m.x(lx), m.y(ly), m.tam(0.03), 0.45);
      const [mx, my] = TOQUIO.maquina;
      luz(ctx, spriteFrio, m.x(mx), m.y(my), m.tam(0.05), 0.4 * tremor(t, 1));
      const [sx, sy] = TOQUIO.placa;
      luz(ctx, spriteQuente, m.x(sx), m.y(sy), m.tam(0.04), 0.45 * tremor(t, 2.5));
      TOQUIO.luminarias.forEach(([x, y], i) =>
        luz(ctx, spriteQuente, m.x(x), m.y(y), m.tam(0.035), 0.5 + Math.sin(t * 1.7 + i) * 0.1),
      );

      // O cone de luz do poste, com a chuva brilhando dentro dele.
      ctx.globalAlpha = 1;
      const cone = ctx.createLinearGradient(m.x(px), m.y(py), m.x(px), m.y(0.75));
      cone.addColorStop(0, "rgba(220,232,255,0.14)");
      cone.addColorStop(1, "rgba(220,232,255,0)");
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(m.x(px) - m.tam(0.006), m.y(py));
      ctx.lineTo(m.x(px) + m.tam(0.006), m.y(py));
      ctx.lineTo(m.x(px) + m.tam(0.07), m.y(0.75));
      ctx.lineTo(m.x(px) - m.tam(0.07), m.y(0.75));
      ctx.closePath();
      ctx.fill();

      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      chuva.desenhar(ctx, dt, ponteiro.x);

      const r = TOQUIO.rua;
      respingos.desenhar(
        ctx,
        dt,
        () => {
          const x = m.x(aleatorio(r.x0, r.x1));
          if (x < 0 || x > L) return null;
          return { x, y: m.y(aleatorio(r.y0, r.y1)) };
        },
        opcoes.estreita ? 6 : 12,
      );
    },
  };
}

// ---------- Metrópole na Chuva ----------

const METROPOLE = {
  neons: [
    { p: [0.843, 0.255] as Ponto, cor: "rosa", r: 0.05 },
    { p: [0.565, 0.31] as Ponto, cor: "rosa", r: 0.035 },
    { p: [0.689, 0.12] as Ponto, cor: "ciano", r: 0.04 },
    { p: [0.45, 0.47] as Ponto, cor: "ciano", r: 0.025 },
  ],
  luminaria: [0.897, 0.345] as Ponto,
  janela: [0.975, 0.42] as Ponto,
  varanda: { x0: 0.7, x1: 0.99, y0: 0.7, y1: 0.97 },
  rotas: [0.27, 0.36, 0.44],
};

export function criarMetropole(opcoes: OpcoesDaCena): Cena {
  let L = 0;
  let A = 0;
  const chuva = criarChuva(opcoes.estreita ? 180 : 360, 0.12, "190,205,230");
  const respingos = criarRespingos("230,190,255");
  const spriteRosa = brilho("255,80,200", 64, 0.12);
  const spriteCiano = brilho("80,220,255", 64, 0.12);
  const spriteQuente = brilho("255,200,130", 64, 0.15);
  const spriteBranco = brilho("255,255,255", 32, 0.3);
  const naves: { rota: number; x: number; vel: number; dir: number }[] = [];
  let proximaNave = 1;
  let relampago = 0;
  let proximoRelampago = aleatorio(10, 18);

  return {
    redimensionar(largura, altura) {
      L = largura;
      A = altura;
      chuva.redimensionar(L, A);
    },
    clicar() {
      relampago = 1;
    },
    desenhar(ctx, t, dt, ponteiro) {
      ctx.clearRect(0, 0, L, A);
      const m = encaixe(L, A);

      // Relâmpago de vez em quando (e no clique): o céu clareia por um instante.
      proximoRelampago -= dt;
      if (proximoRelampago <= 0) {
        relampago = 0.8;
        proximoRelampago = aleatorio(12, 22);
      }
      if (relampago > 0) {
        const piscada = relampago > 0.6 || (relampago > 0.3 && relampago < 0.4) ? 1 : 0.4;
        const ceu = ctx.createLinearGradient(0, 0, 0, A * 0.7);
        ceu.addColorStop(0, `rgba(210,220,255,${0.32 * relampago * piscada})`);
        ceu.addColorStop(1, "rgba(210,220,255,0)");
        ctx.globalAlpha = 1;
        ctx.fillStyle = ceu;
        ctx.fillRect(0, 0, L, A);
        relampago = Math.max(0, relampago - dt * 1.6);
      }

      ctx.globalCompositeOperation = "lighter";
      METROPOLE.neons.forEach(({ p, cor, r }, i) => {
        const sprite = cor === "rosa" ? spriteRosa : spriteCiano;
        luz(ctx, sprite, m.x(p[0]), m.y(p[1]), m.tam(r), 0.6 * tremor(t, i * 1.7));
      });
      const [lx, ly] = METROPOLE.luminaria;
      luz(ctx, spriteQuente, m.x(lx), m.y(ly), m.tam(0.03), 0.6 + Math.sin(t * 2) * 0.08);
      const [jx, jy] = METROPOLE.janela;
      luz(ctx, spriteQuente, m.x(jx), m.y(jy), m.tam(0.06), 0.25 + Math.sin(t * 0.8) * 0.05);

      // Carros voadores cruzando devagar entre os prédios.
      proximaNave -= dt;
      if (proximaNave <= 0 && naves.length < 3) {
        const dir = Math.random() < 0.5 ? 1 : -1;
        naves.push({
          rota: METROPOLE.rotas[Math.floor(aleatorio(0, METROPOLE.rotas.length))] ?? 0.3,
          x: dir > 0 ? -0.05 : 1.05,
          vel: aleatorio(0.025, 0.045),
          dir,
        });
        proximaNave = aleatorio(3, 7);
      }
      for (let i = naves.length - 1; i >= 0; i--) {
        const n = naves[i];
        if (!n) continue;
        n.x += n.vel * n.dir * dt;
        if (n.x < -0.1 || n.x > 1.1) {
          naves.splice(i, 1);
          continue;
        }
        const x = m.x(n.x);
        const y = m.y(n.rota + Math.sin(t * 0.6 + i) * 0.006);
        const rastro = ctx.createLinearGradient(x, y, x - n.dir * m.tam(0.04), y);
        rastro.addColorStop(0, "rgba(150,220,255,0.55)");
        rastro.addColorStop(1, "rgba(150,220,255,0)");
        ctx.globalAlpha = 1;
        ctx.strokeStyle = rastro;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - n.dir * m.tam(0.04), y);
        ctx.stroke();
        luz(ctx, spriteBranco, x, y, 6, 0.9);
        luz(ctx, spriteRosa, x - n.dir * 4, y + 2, 4, Math.sin(t * 8 + i) > 0 ? 0.9 : 0.2);
      }

      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      chuva.desenhar(ctx, dt, ponteiro.x);

      const v = METROPOLE.varanda;
      respingos.desenhar(
        ctx,
        dt,
        () => {
          const x = m.x(aleatorio(v.x0, v.x1));
          if (x < 0 || x > L) return null;
          return { x, y: m.y(aleatorio(v.y0, v.y1)) };
        },
        opcoes.estreita ? 7 : 12,
      );
    },
  };
}

// ---------- Orla Neon ----------

const ORLA = {
  letreiroRosa: [
    [0.87, 0.47],
    [0.9, 0.5],
    [0.84, 0.49],
  ] as Ponto[],
  letreiroCiano: [
    [0.851, 0.17],
    [0.851, 0.27],
    [0.86, 0.36],
  ] as Ponto[],
  postes: [
    [0.556, 0.489],
    [0.61, 0.602],
    [0.623, 0.63],
    [0.636, 0.65],
  ] as Ponto[],
  janelas: [
    [0.762, 0.52],
    [0.995, 0.25],
    [0.73, 0.56],
  ] as Ponto[],
  sol: [0.47, 0.655] as Ponto,
  mar: { x0: 0.0, x1: 0.52, y0: 0.69, y1: 0.78 },
  reflexos: [
    { x: 0.556, cor: "255,190,120" },
    { x: 0.61, cor: "255,190,120" },
    { x: 0.87, cor: "255,90,170" },
    { x: 0.83, cor: "255,120,180" },
  ],
};

export function criarOrla(opcoes: OpcoesDaCena): Cena {
  let L = 0;
  let A = 0;
  const spriteRosa = brilho("255,80,170", 64, 0.12);
  const spriteCiano = brilho("90,240,230", 64, 0.12);
  const spriteQuente = brilho("255,200,120", 64, 0.15);
  const spriteSol = brilho("255,140,120", 128, 0.08);
  const faiscas: Particula[] = [];
  let estrelas: { fx: number; fy: number; fase: number }[] = [];
  let brilhosDoMar: { fx: number; fy: number; fase: number; vel: number }[] = [];

  return {
    redimensionar(largura, altura) {
      L = largura;
      A = altura;
      estrelas = Array.from({ length: opcoes.estreita ? 20 : 45 }, () => ({
        fx: aleatorio(0.02, 0.6),
        fy: aleatorio(0.03, 0.45),
        fase: aleatorio(0, 6.28),
      }));
      brilhosDoMar = Array.from({ length: opcoes.estreita ? 25 : 50 }, () => ({
        fx: aleatorio(ORLA.mar.x0, ORLA.mar.x1),
        fy: aleatorio(ORLA.mar.y0, ORLA.mar.y1),
        fase: aleatorio(0, 6.28),
        vel: aleatorio(1, 2.5),
      }));
    },
    clicar(x, y) {
      const cores = ["#ff5fb7", "#5ff0e6", "#ffd27a", "#ffffff"];
      for (let i = 0; i < 26; i++) {
        const ang = aleatorio(0, Math.PI * 2);
        const vel = aleatorio(40, 200);
        faiscas.push({
          x,
          y,
          vx: Math.cos(ang) * vel,
          vy: Math.sin(ang) * vel,
          vida: 0,
          total: aleatorio(0.6, 1.3),
          ang: 0,
          giro: 0,
          tam: aleatorio(2, 4.5),
          cor: cores[i % cores.length] ?? "#ffffff",
        });
      }
    },
    desenhar(ctx, t, dt) {
      ctx.clearRect(0, 0, L, A);
      const m = encaixe(L, A);
      ctx.globalCompositeOperation = "lighter";

      // Estrelas aparecendo no céu azul.
      ctx.fillStyle = "rgba(255,240,230,1)";
      for (const e of estrelas) {
        const a = Math.max(0, Math.sin(t * 0.8 + e.fase));
        if (a < 0.2 || !foraDoTexto(m.x(e.fx), L)) continue;
        ctx.globalAlpha = a * 0.6;
        ctx.fillRect(m.x(e.fx), m.y(e.fy), 1.4, 1.4);
      }

      // O resto de sol no horizonte e o brilho dele no mar.
      const [sx, sy] = ORLA.sol;
      luz(ctx, spriteSol, m.x(sx), m.y(sy), m.tam(0.12), 0.35 + Math.sin(t * 0.5) * 0.05);
      ctx.fillStyle = "rgba(255,200,190,1)";
      for (const b of brilhosDoMar) {
        const a = Math.max(0, Math.sin(t * b.vel + b.fase));
        if (a < 0.4 || !foraDoTexto(m.x(b.fx), L)) continue;
        ctx.globalAlpha = (a - 0.4) * 0.8;
        ctx.fillRect(m.x(b.fx), m.y(b.fy), m.tam(0.008), 1.2);
      }

      // Neon: rosa e ciano respirando, com uma falha de vez em quando.
      ORLA.letreiroRosa.forEach(([x, y], i) =>
        luz(ctx, spriteRosa, m.x(x), m.y(y), m.tam(0.05), 0.55 * tremor(t, i)),
      );
      ORLA.letreiroCiano.forEach(([x, y], i) =>
        luz(ctx, spriteCiano, m.x(x), m.y(y), m.tam(0.035), 0.5 * tremor(t, 3 + i)),
      );
      ORLA.postes.forEach(([x, y], i) =>
        luz(ctx, spriteQuente, m.x(x), m.y(y), m.tam(0.025), 0.55 + Math.sin(t * 1.5 + i) * 0.1),
      );
      ORLA.janelas.forEach(([x, y], i) =>
        luz(ctx, spriteQuente, m.x(x), m.y(y), m.tam(0.03), 0.25 + Math.sin(t * 0.7 + i) * 0.08),
      );

      // Reflexos tremendo no chão molhado.
      for (const r of ORLA.reflexos) {
        for (let k = 0; k < 6; k++) {
          const fy = 0.76 + k * 0.035;
          const a = 0.18 * (1 - k / 6) * (0.6 + Math.sin(t * 3 + k + r.x * 10) * 0.4);
          ctx.globalAlpha = a;
          ctx.fillStyle = `rgba(${r.cor},1)`;
          const w = m.tam(0.012 + k * 0.002);
          ctx.fillRect(m.x(r.x) - w / 2 + Math.sin(t * 2 + k) * 2, m.y(fy), w, 2);
        }
      }

      // Faíscas do clique.
      moverParticulas(faiscas, dt, 60, 1.6);
      for (const p of faiscas) {
        ctx.globalAlpha = 1 - p.vida / p.total;
        ctx.fillStyle = p.cor;
        faisca(ctx, p.x, p.y, p.tam);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    },
  };
}

// ---------- Caminho do Samurai ----------

const SAMURAI = {
  lua: [0.694, 0.077] as Ponto,
  lanterna: [0.938, 0.565] as Ponto,
  velas: [
    [0.819, 0.573],
    [0.861, 0.58],
  ] as Ponto[],
  galhos: { x0: 0.38, x1: 1.0, y0: 0.0, y1: 0.28 },
  riacho: [
    [0.257, 0.82],
    [0.209, 0.885],
  ] as Ponto[],
  chao: { x0: 0.55, x1: 0.85, y0: 0.82, y1: 0.98 },
};

export function criarSamurai(opcoes: OpcoesDaCena): Cena {
  let L = 0;
  let A = 0;
  const chuva = criarChuva(opcoes.estreita ? 70 : 140, 0.03, "200,210,225");
  const respingos = criarRespingos("220,225,235");
  const spriteLua = brilho("225,232,255", 128, 0.08);
  const spriteFogo = brilho("255,180,90", 64, 0.15);
  const spriteVagalume = brilho("220,255,160", 24, 0.3);
  const folhas: Particula[] = [];
  let proximaFolha = 0;
  let vagalumes: { fx: number; fy: number; fase: number; vel: number }[] = [];
  const cores = ["#8e1a1f", "#b3242b", "#c8402e", "#6f1418", "#d4553a"];

  function soltarFolha(x: number, y: number, explosao: boolean) {
    const ang = explosao ? aleatorio(-Math.PI, 0) : aleatorio(0.3, 1.2);
    const vel = explosao ? aleatorio(60, 220) : aleatorio(15, 40);
    folhas.push({
      x,
      y,
      vx: Math.cos(ang) * vel * (explosao ? 1 : -1),
      vy: Math.sin(ang) * vel,
      vida: 0,
      total: explosao ? aleatorio(1.6, 2.6) : aleatorio(7, 11),
      ang: aleatorio(0, 6.28),
      giro: aleatorio(-2.5, 2.5),
      tam: aleatorio(4, 7),
      cor: cores[Math.floor(aleatorio(0, cores.length))] ?? "#b3242b",
    });
  }

  return {
    redimensionar(largura, altura) {
      L = largura;
      A = altura;
      chuva.redimensionar(L, A);
      vagalumes = Array.from({ length: opcoes.estreita ? 10 : 18 }, () => ({
        fx: aleatorio(0.45, 0.98),
        fy: aleatorio(0.55, 0.85),
        fase: aleatorio(0, 6.28),
        vel: aleatorio(0.3, 0.7),
      }));
    },
    clicar(x, y) {
      for (let i = 0; i < 16; i++) soltarFolha(x, y, true);
    },
    desenhar(ctx, t, dt, ponteiro) {
      ctx.clearRect(0, 0, L, A);
      const m = encaixe(L, A);
      ctx.globalCompositeOperation = "lighter";

      const [ux, uy] = SAMURAI.lua;
      luz(ctx, spriteLua, m.x(ux), m.y(uy), m.tam(0.09), 0.5 + Math.sin(t * 0.6) * 0.06);
      const [lx, ly] = SAMURAI.lanterna;
      const chama = 0.65 + Math.sin(t * 9) * 0.08 + Math.sin(t * 23) * 0.05;
      luz(ctx, spriteFogo, m.x(lx), m.y(ly), m.tam(0.045), chama);
      SAMURAI.velas.forEach(([x, y], i) =>
        luz(ctx, spriteFogo, m.x(x), m.y(y), m.tam(0.03), 0.5 + Math.sin(t * 11 + i * 2) * 0.12),
      );
      for (const v of vagalumes) {
        const a = Math.max(0, Math.sin(t * v.vel * 2 + v.fase));
        if (a < 0.15) continue;
        const x = m.x(v.fx + Math.sin(t * v.vel + v.fase) * 0.015);
        const y = m.y(v.fy + Math.cos(t * v.vel * 0.8 + v.fase) * 0.02);
        luz(ctx, spriteVagalume, x, y, 7, a * 0.8);
      }

      // Espuma das cachoeirinhas do riacho.
      ctx.fillStyle = "rgba(230,240,255,1)";
      SAMURAI.riacho.forEach(([x, y], i) => {
        if (!foraDoTexto(m.x(x), L)) return;
        for (let k = 0; k < 5; k++) {
          ctx.globalAlpha = 0.12 + Math.max(0, Math.sin(t * 6 + k * 1.3 + i)) * 0.18;
          ctx.fillRect(m.x(x) + (k - 2) * 3, m.y(y) + Math.sin(t * 5 + k) * 2, 2, m.tam(0.01));
        }
      });

      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      chuva.desenhar(ctx, dt, ponteiro.x);
      const c = SAMURAI.chao;
      respingos.desenhar(
        ctx,
        dt,
        () => {
          const x = m.x(aleatorio(c.x0, c.x1));
          if (x < 0 || x > L) return null;
          return { x, y: m.y(aleatorio(c.y0, c.y1)) };
        },
        opcoes.estreita ? 3 : 6,
      );

      // Folhas de bordo vermelhas caindo dos galhos.
      proximaFolha -= dt;
      if (proximaFolha <= 0 && folhas.length < (opcoes.estreita ? 14 : 26)) {
        const g = SAMURAI.galhos;
        soltarFolha(m.x(aleatorio(g.x0, g.x1)), m.y(aleatorio(g.y0, g.y1)), false);
        proximaFolha = aleatorio(0.4, 1.1);
      }
      moverParticulas(folhas, dt, 14, 0.4);
      for (const f of folhas) {
        f.x += Math.sin(t * 1.3 + f.ang) * 12 * dt + ponteiro.x * 6 * dt;
        const fim = f.total - f.vida;
        ctx.globalAlpha = Math.min(1, f.vida * 2, fim) * 0.9;
        folha(ctx, f.x, f.y, f.tam, f.ang, f.cor);
      }
      ctx.globalAlpha = 1;
    },
  };
}
