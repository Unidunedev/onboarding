import {
  aleatorio,
  brilho,
  camada,
  copa,
  corEntre,
  crista,
  escalaDaPintura,
  folha,
  grao,
  limitar,
  sorteador,
  type Cena,
  type OpcoesDaCena,
  type Ponteiro,
} from "./motor";

/**
 * Vale das Colinas.
 *
 * Uma paisagem pintada: montanhas azuladas ao fundo, um rio descendo em
 * curvas, campos de trigo, casas de pedra com telhado de palha entre árvores
 * grandes e um moinho d'água. A pintura é feita uma vez (três camadas, para
 * o parallax) e por cima ficam as coisas vivas: o céu seguindo o relógio,
 * a roda do moinho, o brilho do rio, a fumaça, os pássaros e, à noite, as
 * janelas acesas e os vaga-lumes.
 */

type Momento = { h: number; topo: string; baixo: string; luz: number; sol: string };

const MOMENTOS: Momento[] = [
  { h: 0, topo: "#0a1230", baixo: "#22305a", luz: 0, sol: "#f4f1d8" },
  { h: 5, topo: "#0f1a3a", baixo: "#2d3a63", luz: 0.05, sol: "#f4f1d8" },
  { h: 6.5, topo: "#56679e", baixo: "#f0ae86", luz: 0.55, sol: "#ffd9a0" },
  { h: 8, topo: "#6aa6dc", baixo: "#d8ecf2", luz: 1, sol: "#fff6d8" },
  { h: 16, topo: "#649fd6", baixo: "#dbeef0", luz: 1, sol: "#fff4d0" },
  { h: 17.8, topo: "#6f78b5", baixo: "#f6b878", luz: 0.75, sol: "#ffbe72" },
  { h: 19.2, topo: "#2c2f63", baixo: "#d07a78", luz: 0.3, sol: "#ff8a5a" },
  { h: 20.4, topo: "#121a3c", baixo: "#3a3768", luz: 0.06, sol: "#f4f1d8" },
  { h: 24, topo: "#0a1230", baixo: "#22305a", luz: 0, sol: "#f4f1d8" },
];

function momentoDe(h: number) {
  for (let i = 0; i < MOMENTOS.length - 1; i++) {
    const a = MOMENTOS[i];
    const b = MOMENTOS[i + 1];
    if (!a || !b || h < a.h || h > b.h) continue;
    const k = (h - a.h) / (b.h - a.h || 1);
    return {
      topo: corEntre(a.topo, b.topo, k),
      baixo: corEntre(a.baixo, b.baixo, k),
      luz: a.luz + (b.luz - a.luz) * k,
      sol: corEntre(a.sol, b.sol, k),
    };
  }
  return { topo: "#0a1230", baixo: "#22305a", luz: 0, sol: "#f4f1d8" };
}

type Ponto = { x: number; y: number };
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

const MARGEM = 40;

export function criarColinas(opcoes: OpcoesDaCena): Cena {
  let L = 0;
  let A = 0;
  // O "palco": onde a paisagem mora. Na tela em pé, é a parte de baixo.
  let px0 = 0;
  let py0 = 0;
  let pw = 0;
  let ph = 0;
  const px = (f: number) => px0 + f * pw;
  const py = (f: number) => py0 + f * ph;

  let fundo: HTMLCanvasElement | null = null;
  let meio: HTMLCanvasElement | null = null;
  let frente: HTMLCanvasElement | null = null;
  let luzPintada = -1;

  let rio: { pontos: Ponto[]; largura: number[] } = { pontos: [], largura: [] };
  let janelas: Ponto[] = [];
  let chamines: {
    p: Ponto;
    fumaca: { x: number; y: number; r: number; vida: number }[];
    proxima: number;
  }[] = [];
  let roda = { x: 0, y: 0, r: 0 };
  let estrelas: { x: number; y: number; a: number; fase: number }[] = [];
  let nuvens: { x: number; y: number; esc: number; vel: number }[] = [];
  let vagalumes: { x: number; y: number; fase: number; vel: number; raio: number }[] = [];
  let passaros: { x: number; y: number; vel: number; fase: number; tam: number }[] = [];
  const soltos: Voador[] = [];
  const gotas: { x: number; y: number; vx: number; vy: number; vida: number }[] = [];
  let proximaFolha = 1;
  let hora = 12;
  let relogio = 0;

  const spriteLua = brilho("240,240,220", 128, 0.12);
  const spriteSol = brilho("255,236,190", 256, 0.08);
  const spriteVagalume = brilho("230,255,140", 32, 0.25);
  const spriteJanela = brilho("255,200,110", 48, 0.2);
  const spriteEstrela = brilho("255,255,255", 16);
  const nuvemDia = criarNuvem("#ffffff");
  const nuvemRosa = criarNuvem("#ffd2c0");
  const nuvemNoite = criarNuvem("#4f557e");

  function criarNuvem(cor: string) {
    const c = document.createElement("canvas");
    c.width = 260;
    c.height = 110;
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.filter = "blur(3px)";
      const s = sorteador(cor.length * 97);
      for (let i = 0; i < 26; i++) {
        const x = s(40, 220);
        const y = s(45, 80) - Math.sin(((x - 40) / 180) * Math.PI) * 22;
        const r = s(14, 30);
        ctx.fillStyle = cor;
        ctx.globalAlpha = s(0.5, 0.95);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = "#9aa3b8";
      ctx.fillRect(30, 86, 200, 8);
    }
    return c;
  }

  function lerHora() {
    const d = opcoes.agora ? opcoes.agora() : new Date();
    hora = d.getHours() + d.getMinutes() / 60;
  }

  function palco() {
    if (opcoes.estreita) {
      pw = L;
      ph = Math.min(A, L * 0.95);
      px0 = 0;
      py0 = A - ph;
    } else {
      pw = L;
      ph = A;
      px0 = 0;
      py0 = 0;
    }
  }

  // ---------- A pintura ----------

  function pintar(noite: number, entardecer: number) {
    janelas = [];
    chamines = [];
    const escala = escalaDaPintura(opcoes.mini);
    const s = sorteador(1958);
    const larg = L + MARGEM * 2;
    const tinta = (ctx: CanvasRenderingContext2D, forca: number) => {
      ctx.save();
      ctx.globalCompositeOperation = "source-atop";
      if (entardecer > 0) {
        ctx.fillStyle = `rgba(255,150,80,${entardecer * 0.22})`;
        ctx.fillRect(0, 0, larg, A);
      }
      if (noite > 0) {
        ctx.fillStyle = `rgba(12,22,52,${noite * forca})`;
        ctx.fillRect(0, 0, larg, A);
      }
      ctx.restore();
    };

    // Fundo: duas cordilheiras e a mata distante, azuladas pela distância.
    {
      const { tela, ctx } = camada(larg, A, escala);
      if (ctx) {
        ctx.translate(MARGEM, 0);
        const altas = crista(L, py(0.5), ph * 0.3, 0.6, s);
        const g = ctx.createLinearGradient(0, py(0.26), 0, py(0.5));
        g.addColorStop(0, "#6f86ad");
        g.addColorStop(1, "#a6b8cc");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(-MARGEM, A);
        for (const [x, y] of altas) ctx.lineTo(x, y);
        ctx.lineTo(L + MARGEM, A);
        ctx.closePath();
        ctx.fill();
        // Neve nos picos: só no alto, escorrendo de leve.
        ctx.save();
        ctx.clip();
        const neve = ctx.createLinearGradient(0, py(0.27), 0, py(0.4));
        neve.addColorStop(0, "rgba(255,255,255,0.6)");
        neve.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = neve;
        ctx.fillRect(-MARGEM, 0, larg, py(0.4));
        ctx.restore();

        const baixas = crista(L, py(0.58), ph * 0.13, 0.5, s);
        ctx.fillStyle = "#7f9c94";
        ctx.beginPath();
        ctx.moveTo(-MARGEM, A);
        for (const [x, y] of baixas) ctx.lineTo(x, y);
        ctx.lineTo(L + MARGEM, A);
        ctx.closePath();
        ctx.fill();

        // A mata lá longe: uma faixa de copas pequenas.
        for (let x = -20; x < L + 20; x += pw * 0.012) {
          copa(
            ctx,
            x,
            py(0.585) + s(-4, 4),
            ph * s(0.012, 0.022),
            ["#5f7f6c", "#6a8a74", "#557563"],
            s,
            "rgba(220,235,230,0.18)",
          );
        }
        // Névoa entre as montanhas e o vale.
        const nevoa = ctx.createLinearGradient(0, py(0.46), 0, py(0.64));
        nevoa.addColorStop(0, "rgba(235,242,246,0)");
        nevoa.addColorStop(0.6, "rgba(235,242,246,0.4)");
        nevoa.addColorStop(1, "rgba(235,242,246,0)");
        ctx.fillStyle = nevoa;
        ctx.fillRect(-MARGEM, py(0.46), larg, py(0.64) - py(0.46));
        tinta(ctx, 0.7);
        grao(ctx, larg, A, 0.035);
      }
      fundo = tela;
    }

    // Meio: o vale com os campos, o rio, as casas e o moinho.
    {
      const { tela, ctx } = camada(larg, A, escala);
      if (ctx) {
        ctx.translate(MARGEM, 0);
        // O chão do vale.
        const chao = ctx.createLinearGradient(0, py(0.58), 0, py(0.9));
        chao.addColorStop(0, "#8daf62");
        chao.addColorStop(1, "#6f9a4a");
        ctx.fillStyle = chao;
        ctx.beginPath();
        ctx.moveTo(-MARGEM, A);
        for (let x = -MARGEM; x <= L + MARGEM; x += 10) {
          ctx.lineTo(
            x,
            py(0.6) + Math.sin(x * 0.006) * ph * 0.012 + Math.sin(x * 0.017) * ph * 0.006,
          );
        }
        ctx.lineTo(L + MARGEM, A);
        ctx.closePath();
        ctx.fill();

        // Campos em perspectiva: trigo dourado e verde, com as fileiras riscadas.
        const campos: [number, number, number, number, string][] = [
          [0.2, 0.62, 0.16, 0.05, "#d8b458"],
          [0.38, 0.63, 0.14, 0.045, "#a8c063"],
          [0.52, 0.66, 0.12, 0.05, "#d0a64c"],
          [0.12, 0.68, 0.18, 0.06, "#9ab85a"],
          [0.34, 0.7, 0.16, 0.055, "#dcbb60"],
          [0.86, 0.62, 0.14, 0.04, "#c9a24a"],
          [0.62, 0.62, 0.1, 0.035, "#b5c86a"],
        ];
        for (const [fx, fy, fw, fh, cor] of campos) {
          const x = px(fx);
          const y = py(fy);
          const w = fw * pw;
          const h = fh * ph;
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(x - w / 2 + w * 0.08, y);
          ctx.lineTo(x + w / 2 - w * 0.04, y + s(-2, 2));
          ctx.lineTo(x + w / 2, y + h);
          ctx.lineTo(x - w / 2, y + h);
          ctx.closePath();
          ctx.fillStyle = cor;
          ctx.fill();
          ctx.clip();
          ctx.strokeStyle = "rgba(90,70,30,0.16)";
          ctx.lineWidth = 1;
          for (let i = -10; i < 30; i++) {
            ctx.beginPath();
            ctx.moveTo(x - w / 2 + i * (w / 20), y);
            ctx.lineTo(x - w / 2 + i * (w / 20) - w * 0.25, y + h);
            ctx.stroke();
          }
          ctx.restore();
          // Cerca viva na borda de cima do campo.
          for (let k = 0; k < 6; k++) {
            copa(
              ctx,
              x - w / 2 + (w / 6) * (k + 0.5),
              y - 1,
              ph * 0.008,
              ["#4c6e36", "#577a3c"],
              s,
              "rgba(0,0,0,0)",
            );
          }
        }

        // O rio: uma linha central que desce em curvas e vai alargando.
        const pontos: Ponto[] = [];
        const largura: number[] = [];
        const n = 60;
        for (let i = 0; i <= n; i++) {
          const k = i / n;
          const x = px(0.62 + Math.sin(k * 3.4) * 0.05 + k * 0.2);
          const y = py(0.6 + k * 0.42);
          pontos.push({ x, y });
          largura.push(pw * (0.004 + k * k * 0.11));
        }
        rio = { pontos, largura };
        const margens = (lado: number) =>
          pontos.map((p, i) => ({ x: p.x + lado * (largura[i] ?? 0) * 0.5, y: p.y }));
        const esquerda = margens(-1);
        const direita = margens(1).reverse();
        const agua = ctx.createLinearGradient(0, py(0.6), 0, py(1));
        agua.addColorStop(0, "#c9dde6");
        agua.addColorStop(1, "#6f9fb8");
        ctx.fillStyle = "#4e6b3a";
        ctx.beginPath();
        [...esquerda, ...direita].forEach((p, i) =>
          i ? ctx.lineTo(p.x - 3, p.y + 2) : ctx.moveTo(p.x - 3, p.y + 2),
        );
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = agua;
        ctx.beginPath();
        [...esquerda, ...direita].forEach((p, i) =>
          i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y),
        );
        ctx.closePath();
        ctx.fill();

        // Bosques no meio do vale.
        const bosques: [number, number, number][] = [
          [0.45, 0.64, 0.035],
          [0.5, 0.63, 0.03],
          [0.78, 0.65, 0.04],
          [0.97, 0.66, 0.05],
          [0.28, 0.66, 0.03],
          [0.08, 0.64, 0.035],
        ];
        for (const [fx, fy, fr] of bosques) {
          copa(ctx, px(fx), py(fy), ph * fr, ["#3e6a35", "#4a7a3c", "#5c8a44", "#35592e"], s);
        }

        // O moinho d'água, na beira do rio.
        const mx = px(0.7);
        const my = py(0.8);
        const ms = Math.min(pw, ph) * 0.13;
        casa(ctx, mx, my, ms * 1.1, ms * 0.95, s, true);
        roda = { x: mx + ms * 0.7, y: my - ms * 0.3, r: ms * 0.42 };

        // As casas de pedra, cada uma entre árvores.
        const casas: [number, number, number][] = [
          [0.5, 0.69, 0.07],
          [0.58, 0.665, 0.055],
          [0.82, 0.72, 0.075],
          [0.9, 0.68, 0.06],
        ];
        for (const [fx, fy, fs] of casas) {
          const t = Math.min(pw, ph) * fs * 1.6;
          copa(
            ctx,
            px(fx) + t * 0.9,
            py(fy) - t * 0.5,
            t * 0.75,
            ["#3e6a35", "#4a7a3c", "#2f5229"],
            s,
          );
          casa(ctx, px(fx), py(fy), t, t * 0.7, s, false);
          copa(ctx, px(fx) - t * 0.85, py(fy) + t * 0.05, t * 0.45, ["#4a7a3c", "#5c8a44"], s);
        }
        tinta(ctx, 0.62);
        grao(ctx, larg, A, 0.04);
      }
      meio = tela;
    }

    // Frente: o campo perto de nós, a trilha, a cerca e a árvore grande.
    {
      const { tela, ctx } = camada(larg, A, escala);
      if (ctx) {
        ctx.translate(MARGEM, 0);
        const g = ctx.createLinearGradient(0, py(0.84), 0, A);
        g.addColorStop(0, "#5f8c3e");
        g.addColorStop(1, "#3f6a2c");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(-MARGEM, A);
        for (let x = -MARGEM; x <= L + MARGEM; x += 10) {
          const k = (x - px(0)) / pw;
          ctx.lineTo(
            x,
            py(0.9) -
              Math.sin(k * Math.PI * 1.1 + 0.3) * ph * 0.05 -
              (k > 0.7 ? (k - 0.7) * ph * 0.25 : 0),
          );
        }
        ctx.lineTo(L + MARGEM, A);
        ctx.closePath();
        ctx.fill();

        // A trilha de terra, descendo para fora do quadro.
        ctx.fillStyle = "#cbb487";
        ctx.beginPath();
        ctx.moveTo(px(0.5), A + 2);
        ctx.bezierCurveTo(px(0.55), py(0.95), px(0.63), py(0.9), px(0.64), py(0.8));
        ctx.lineTo(px(0.655), py(0.8));
        ctx.bezierCurveTo(px(0.66), py(0.9), px(0.62), py(0.96), px(0.6), A + 2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "rgba(120,100,70,0.35)";
        for (let i = 0; i < 40; i++) {
          ctx.beginPath();
          ctx.arc(px(s(0.52, 0.62)), py(s(0.9, 1)), s(0.8, 2), 0, Math.PI * 2);
          ctx.fill();
        }

        // Capim em pinceladas finas.
        for (let i = 0; i < (opcoes.mini ? 160 : 900); i++) {
          const x = s(-MARGEM, L + MARGEM);
          const y = s(py(0.86), A);
          const h = s(6, 16) * (0.6 + (y - py(0.86)) / (A - py(0.86) + 1));
          ctx.strokeStyle = s(0, 1) < 0.5 ? "rgba(40,80,30,0.5)" : "rgba(150,190,90,0.45)";
          ctx.lineWidth = s(0.8, 1.6);
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x + s(-3, 3), y - h * 0.6, x + s(-5, 5), y - h);
          ctx.stroke();
        }
        // Flores do campo.
        for (let i = 0; i < (opcoes.mini ? 30 : 160); i++) {
          ctx.fillStyle =
            ["#fff6e8", "#ffd447", "#f4a6c2", "#c9b6ff", "#ff9a6a"][Math.floor(s(0, 5))] ?? "#fff";
          ctx.beginPath();
          ctx.arc(s(-MARGEM, L + MARGEM), s(py(0.88), A), s(1.2, 2.6), 0, Math.PI * 2);
          ctx.fill();
        }

        // A cerca de madeira, já gasta.
        ctx.strokeStyle = "#6b5236";
        ctx.lineCap = "round";
        const cercaY = (x: number) =>
          py(0.885) - Math.sin(((x - px(0)) / pw) * Math.PI * 1.1 + 0.3) * ph * 0.05 + 6;
        for (let x = px(0.3); x < px(0.48); x += pw * 0.018) {
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(x, cercaY(x));
          ctx.lineTo(x + 1, cercaY(x) - ph * 0.04);
          ctx.stroke();
        }
        ctx.lineWidth = 2;
        for (const alto of [0.028, 0.014]) {
          ctx.beginPath();
          for (let x = px(0.3); x < px(0.48); x += 6) ctx.lineTo(x, cercaY(x) - ph * alto);
          ctx.stroke();
        }

        // A árvore grande, com sombra no chão.
        const ax = px(opcoes.estreita ? 0.88 : 0.93);
        const ay = py(0.9);
        const as = Math.min(pw, ph) * (opcoes.estreita ? 0.42 : 0.5);
        ctx.fillStyle = "rgba(20,40,20,0.25)";
        ctx.beginPath();
        ctx.ellipse(ax - as * 0.2, ay + 4, as * 0.45, as * 0.06, 0, 0, Math.PI * 2);
        ctx.fill();
        const tronco = ctx.createLinearGradient(ax - as * 0.08, 0, ax + as * 0.08, 0);
        tronco.addColorStop(0, "#7a5a3c");
        tronco.addColorStop(1, "#3e2c1e");
        ctx.fillStyle = tronco;
        ctx.beginPath();
        ctx.moveTo(ax - as * 0.09, ay);
        ctx.bezierCurveTo(
          ax - as * 0.04,
          ay - as * 0.3,
          ax - as * 0.1,
          ay - as * 0.55,
          ax - as * 0.2,
          ay - as * 0.72,
        );
        ctx.lineTo(ax - as * 0.14, ay - as * 0.74);
        ctx.bezierCurveTo(
          ax - as * 0.02,
          ay - as * 0.6,
          ax + as * 0.02,
          ay - as * 0.62,
          ax + as * 0.12,
          ay - as * 0.78,
        );
        ctx.lineTo(ax + as * 0.16, ay - as * 0.74);
        ctx.bezierCurveTo(
          ax + as * 0.06,
          ay - as * 0.5,
          ax + as * 0.04,
          ay - as * 0.3,
          ax + as * 0.1,
          ay,
        );
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(30,20,10,0.35)";
        ctx.lineWidth = 1;
        for (let i = 0; i < 10; i++) {
          const y = ay - s(0.05, 0.5) * as;
          ctx.beginPath();
          ctx.moveTo(ax - as * 0.05, y);
          ctx.quadraticCurveTo(ax, y - 6, ax + as * 0.04, y - 2);
          ctx.stroke();
        }
        const verdes = ["#2f5a2a", "#3b6a32", "#4a7c3a", "#26491f", "#5a8c44"];
        const copas: [number, number, number][] = [
          [-0.25, -0.78, 0.26],
          [0.12, -0.86, 0.3],
          [-0.05, -1.0, 0.3],
          [0.28, -0.7, 0.22],
          [-0.35, -0.62, 0.18],
          [0.0, -0.72, 0.24],
        ];
        for (const [fx, fy, fr] of copas) copa(ctx, ax + fx * as, ay + fy * as, fr * as, verdes, s);
        tinta(ctx, 0.55);
        grao(ctx, larg, A, 0.045);
      }
      frente = tela;
    }
  }

  /** Casa de pedra com telhado de palha (ou o moinho, mais alto). */
  function casa(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    largura: number,
    altura: number,
    s: (a?: number, b?: number) => number,
    moinho: boolean,
  ) {
    const w = largura;
    const h = altura;
    // Parede de pedra.
    const parede = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    parede.addColorStop(0, "#d9ccb0");
    parede.addColorStop(1, "#a8987c");
    ctx.fillStyle = parede;
    ctx.fillRect(x - w / 2, y - h, w, h);
    ctx.fillStyle = "rgba(90,75,55,0.28)";
    for (let i = 0; i < w * h * 0.02; i++) {
      ctx.fillRect(x - w / 2 + s(0, w - 5), y - h + s(0, h - 3), s(3, 7), s(1.5, 3));
    }
    // Chaminé.
    const cx = x + w * 0.22;
    const topo = y - h - h * (moinho ? 0.75 : 0.62);
    ctx.fillStyle = "#8f8068";
    ctx.fillRect(cx - w * 0.06, topo, w * 0.12, h * 0.6);
    if (!moinho) chamines.push({ p: { x: cx, y: topo }, fumaca: [], proxima: s(0, 1) });
    // Telhado de palha: grosso, com as pontas arredondadas e fiapos.
    const palha = ctx.createLinearGradient(0, y - h - h * 0.7, 0, y - h + 4);
    palha.addColorStop(0, "#c9a35e");
    palha.addColorStop(1, "#8a6a38");
    ctx.fillStyle = palha;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.62, y - h + h * 0.08);
    ctx.quadraticCurveTo(
      x - w * 0.3,
      y - h - h * (moinho ? 0.8 : 0.7),
      x,
      y - h - h * (moinho ? 0.85 : 0.72),
    );
    ctx.quadraticCurveTo(
      x + w * 0.3,
      y - h - h * (moinho ? 0.8 : 0.7),
      x + w * 0.62,
      y - h + h * 0.08,
    );
    ctx.quadraticCurveTo(x, y - h - h * 0.02, x - w * 0.62, y - h + h * 0.08);
    ctx.fill();
    ctx.strokeStyle = "rgba(90,65,30,0.35)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 26; i++) {
      const fx = s(-0.55, 0.55);
      ctx.beginPath();
      ctx.moveTo(x + fx * w, y - h + h * 0.04);
      ctx.lineTo(x + fx * w * 0.5, y - h - h * s(0.3, 0.6));
      ctx.stroke();
    }
    // Porta e janelas (as janelas acendem à noite, na camada viva).
    ctx.fillStyle = "#4a3523";
    ctx.fillRect(x - w * 0.32, y - h * 0.55, w * 0.16, h * 0.55);
    const janelasDaCasa: [number, number][] = moinho
      ? [
          [0.1, 0.55],
          [-0.05, 0.2],
        ]
      : [[0.14, 0.5]];
    for (const [fx, fy] of janelasDaCasa) {
      const jx = x + fx * w;
      const jy = y - h * fy;
      ctx.fillStyle = "#2b2a30";
      ctx.fillRect(jx - w * 0.07, jy - h * 0.12, w * 0.14, h * 0.2);
      ctx.strokeStyle = "#6b5236";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(jx - w * 0.07, jy - h * 0.12, w * 0.14, h * 0.2);
      janelas.push({ x: jx, y: jy - h * 0.02 });
    }
  }

  function montar() {
    lerHora();
    palco();
    luzPintada = -1;
    const s = sorteador(77);
    estrelas = Array.from({ length: opcoes.mini ? 40 : 160 }, () => ({
      x: s(0, L),
      y: s(0, py(0.5)),
      a: s(0.3, 1),
      fase: s(0, 6.28),
    }));
    nuvens = Array.from({ length: opcoes.mini ? 3 : 6 }, () => ({
      x: s(-0.2, 1.1) * L,
      y: py(s(0.04, 0.3)),
      esc: s(0.6, 1.2) * (opcoes.estreita ? 0.7 : 1),
      vel: s(4, 10),
    }));
    vagalumes = Array.from({ length: opcoes.mini ? 10 : opcoes.estreita ? 18 : 36 }, () => ({
      x: px(s(0.3, 1)),
      y: py(s(0.66, 0.98)),
      fase: s(0, 6.28),
      vel: s(0.3, 0.9),
      raio: s(10, 30),
    }));
    passaros = Array.from({ length: 4 }, () => ({
      x: s(0, L),
      y: py(s(0.1, 0.3)),
      vel: s(26, 40),
      fase: s(0, 6.28),
      tam: s(4, 7),
    }));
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
          : (["#6fa84a", "#8cc152", "#c7d96a", "#e9b44c", "#d97a3a"][Math.floor(aleatorio(0, 5))] ??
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
      const entardecer = limitar(1 - Math.abs(m.luz - 0.5) * 2.4, 0, 1) * (hora > 12 ? 1 : 0.6);
      // A pintura muda de cor com a hora; repinta só quando a luz muda de verdade.
      const luzAgora = Math.round(m.luz * 20) / 20;
      if (luzAgora !== luzPintada || !fundo) {
        pintar(noite, entardecer);
        luzPintada = luzAgora;
      }

      // Céu.
      const ceu = ctx.createLinearGradient(0, 0, 0, py(0.62));
      ceu.addColorStop(0, m.topo);
      ceu.addColorStop(1, m.baixo);
      ctx.fillStyle = ceu;
      ctx.fillRect(0, 0, L, A);

      if (noite > 0.35) {
        ctx.globalCompositeOperation = "lighter";
        for (const e of estrelas) {
          ctx.globalAlpha = (noite - 0.35) * 1.5 * e.a * (0.6 + 0.4 * Math.sin(t * 1.5 + e.fase));
          ctx.drawImage(spriteEstrela, e.x - 3, e.y - 3, 6, 6);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
      }

      // Sol ou lua num arco pelo céu.
      const dia = hora >= 6 && hora <= 19.5;
      const k = dia ? (hora - 6) / 13.5 : ((hora + 24 - 19.5) % 24) / 10.5;
      const ax = px(0.42 + k * 0.5) - ponteiro.x * 4;
      const ay = py(0.5 - Math.sin(k * Math.PI) * 0.4) - ponteiro.y * 4;
      if (dia) {
        const ts = Math.min(pw, ph) * 0.3;
        ctx.globalCompositeOperation = "lighter";
        ctx.drawImage(spriteSol, ax - ts, ay - ts, ts * 2, ts * 2);
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = m.sol;
        ctx.beginPath();
        ctx.arc(ax, ay, Math.min(pw, ph) * 0.04, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const tl = Math.min(pw, ph) * 0.25;
        ctx.globalCompositeOperation = "lighter";
        ctx.drawImage(spriteLua, ax - tl, ay - tl, tl * 2, tl * 2);
        ctx.globalCompositeOperation = "source-over";
        const rl = Math.min(pw, ph) * 0.035;
        ctx.fillStyle = "#f4f1dc";
        ctx.beginPath();
        ctx.arc(ax, ay, rl, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(170,170,150,0.25)";
        ctx.beginPath();
        ctx.arc(ax - rl * 0.3, ay - rl * 0.2, rl * 0.25, 0, Math.PI * 2);
        ctx.arc(ax + rl * 0.35, ay + rl * 0.3, rl * 0.18, 0, Math.PI * 2);
        ctx.fill();
      }

      // Nuvens.
      for (const n of nuvens) {
        n.x += n.vel * dt;
        if (n.x > L + 60) n.x = -300 * n.esc;
        const nx = n.x - ponteiro.x * 3;
        const w = 260 * n.esc;
        const h = 110 * n.esc;
        const rosa = limitar(1 - Math.abs(m.luz - 0.45) * 2.6, 0, 1);
        ctx.globalAlpha = 0.85 * m.luz * (1 - rosa);
        ctx.drawImage(nuvemDia, nx, n.y, w, h);
        ctx.globalAlpha = 0.85 * rosa;
        ctx.drawImage(nuvemRosa, nx, n.y, w, h);
        ctx.globalAlpha = 0.7 * (1 - m.luz);
        ctx.drawImage(nuvemNoite, nx, n.y, w, h);
      }
      ctx.globalAlpha = 1;

      // Raios de sol atravessando a névoa (manhã e fim de tarde).
      const raios = dia ? Math.max(entardecer, m.luz > 0.9 && hora < 10 ? 0.5 : 0) : 0;
      if (raios > 0.05 && !opcoes.mini) {
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < 5; i++) {
          const ang = 0.9 + i * 0.16;
          const alfa = raios * 0.07 * (0.6 + 0.4 * Math.sin(t * 0.4 + i * 1.7));
          ctx.fillStyle = `rgba(255,220,160,${alfa})`;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(ax + Math.cos(ang) * L * -1.2 + L * 0.2, ay + Math.sin(ang) * A * 1.4);
          ctx.lineTo(
            ax + Math.cos(ang + 0.06) * L * -1.2 + L * 0.2,
            ay + Math.sin(ang + 0.06) * A * 1.4,
          );
          ctx.closePath();
          ctx.fill();
        }
        ctx.globalCompositeOperation = "source-over";
      }

      // Pássaros, de dia.
      if (m.luz > 0.6 && !opcoes.mini) {
        ctx.strokeStyle = "rgba(40,50,60,0.6)";
        ctx.lineWidth = 1.4;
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

      // A pintura, em três profundidades.
      const dFundo = -ponteiro.x * 6;
      const dMeio = -ponteiro.x * 14;
      const dFrente = -ponteiro.x * 26;
      if (fundo) ctx.drawImage(fundo, -MARGEM + dFundo, 0, L + MARGEM * 2, A);
      if (meio) ctx.drawImage(meio, -MARGEM + dMeio, 0, L + MARGEM * 2, A);

      // O rio brilhando, a roda do moinho e a fumaça das chaminés.
      desenharRio(ctx, t, dMeio, m.luz);
      desenharRoda(ctx, t, dt, dMeio, noite);
      desenharFumaca(ctx, t, dt, dMeio, noite);
      const acesa = limitar((noite - 0.3) * 2, 0, 1);
      if (acesa > 0) {
        ctx.globalCompositeOperation = "lighter";
        const tj = Math.min(pw, ph) * 0.05;
        janelas.forEach((j, i) => {
          ctx.globalAlpha = acesa * (0.8 + Math.sin(t * 5 + i * 2) * 0.12);
          ctx.drawImage(spriteJanela, j.x + dMeio - tj, j.y - tj, tj * 2, tj * 2);
        });
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
      }

      if (frente) ctx.drawImage(frente, -MARGEM + dFrente, 0, L + MARGEM * 2, A);

      // Folhas soltas de dia, vaga-lumes à noite.
      if (!opcoes.mini && m.luz > 0.35) {
        proximaFolha -= dt;
        if (proximaFolha <= 0) {
          soltos.push({
            x: -10,
            y: py(aleatorio(0.3, 0.8)),
            vx: aleatorio(40, 80),
            vy: aleatorio(10, 30),
            vida: 0,
            total: 12,
            ang: aleatorio(0, 6.28),
            giro: aleatorio(-2, 2),
            cor:
              ["#6fa84a", "#c7d96a", "#e9b44c", "#d97a3a"][Math.floor(aleatorio(0, 4))] ??
              "#6fa84a",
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
          ctx.globalAlpha = (noite - 0.45) * 1.8 * Math.max(0, Math.sin(t * 2.2 + v.fase * 3));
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
        ctx.globalAlpha = limitar((s.total - s.vida) / 0.6, 0, 1);
        if (s.brilha) {
          ctx.globalCompositeOperation = "lighter";
          ctx.drawImage(spriteVagalume, s.x - 10, s.y - 10, 20, 20);
          ctx.globalCompositeOperation = "source-over";
        } else {
          folha(ctx, s.x, s.y, s.tam, s.ang, s.cor);
        }
        ctx.globalAlpha = 1;
      }
    },
  };

  function desenharRio(ctx: CanvasRenderingContext2D, t: number, dx: number, luz: number) {
    const { pontos, largura } = rio;
    if (pontos.length < 2) return;
    ctx.globalCompositeOperation = "lighter";
    const quantos = opcoes.mini ? 10 : 34;
    for (let i = 0; i < quantos; i++) {
      // Cada reflexo desce o rio devagar e volta ao começo.
      const k = (i / quantos + t * 0.03) % 1;
      const idx = Math.min(pontos.length - 1, Math.floor(k * (pontos.length - 1)));
      const p = pontos[idx];
      const w = largura[idx] ?? 0;
      if (!p) continue;
      const lado = Math.sin(i * 12.9898) * 0.35;
      const alfa = (0.2 + 0.25 * Math.sin(t * 3 + i)) * (0.4 + luz * 0.6);
      ctx.fillStyle = `rgba(255,255,255,${Math.max(0, alfa)})`;
      ctx.beginPath();
      ctx.ellipse(
        p.x + dx + lado * w,
        p.y,
        Math.max(1, w * 0.18),
        Math.max(0.6, w * 0.02 + 0.6),
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }

  function desenharRoda(
    ctx: CanvasRenderingContext2D,
    t: number,
    dt: number,
    dx: number,
    noite: number,
  ) {
    const { x, y, r } = roda;
    if (r <= 0) return;
    const cx = x + dx;
    const cor = corEntre("#5a4330", "#22192a", noite * 0.7);
    ctx.save();
    ctx.translate(cx, y);
    ctx.rotate(t * 0.6);
    ctx.strokeStyle = cor;
    ctx.lineWidth = Math.max(1.5, r * 0.08);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.7, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
      ctx.fillStyle = cor;
      ctx.fillRect(Math.cos(a) * r - r * 0.09, Math.sin(a) * r - r * 0.06, r * 0.18, r * 0.12);
    }
    ctx.restore();
    // Água caindo da roda.
    if (!opcoes.mini && Math.random() < dt * 14) {
      gotas.push({
        x: cx + aleatorio(-r * 0.6, r * 0.6),
        y: y + r * 0.6,
        vx: aleatorio(-8, 8),
        vy: aleatorio(5, 20),
        vida: 0,
      });
    }
    ctx.fillStyle = "rgba(220,240,255,0.75)";
    for (let i = gotas.length - 1; i >= 0; i--) {
      const g = gotas[i];
      if (!g) continue;
      g.vida += dt;
      g.vy += 300 * dt;
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      if (g.vida > 0.5) {
        gotas.splice(i, 1);
        continue;
      }
      ctx.fillRect(g.x, g.y, 1.5, 3);
    }
  }

  function desenharFumaca(
    ctx: CanvasRenderingContext2D,
    t: number,
    dt: number,
    dx: number,
    noite: number,
  ) {
    const s = Math.min(pw, ph) * 0.06;
    for (const c of chamines) {
      c.proxima -= dt;
      if (c.proxima <= 0 && !opcoes.mini) {
        c.fumaca.push({ x: 0, y: 0, r: s * 0.1, vida: 0 });
        c.proxima = aleatorio(0.35, 0.7);
      }
      for (let i = c.fumaca.length - 1; i >= 0; i--) {
        const f = c.fumaca[i];
        if (!f) continue;
        f.vida += dt;
        f.y -= s * 0.32 * dt;
        f.x += s * 0.2 * dt + Math.sin(t + i) * 0.15;
        f.r += s * 0.07 * dt;
        if (f.vida > 4.5) {
          c.fumaca.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(${noite > 0.5 ? "170,175,200" : "238,238,240"},${0.38 * (1 - f.vida / 4.5)})`;
        ctx.beginPath();
        ctx.arc(c.p.x + dx + f.x, c.p.y + f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}
