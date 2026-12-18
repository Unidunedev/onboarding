import {
  aleatorio,
  brilho,
  camada,
  crista,
  escalaDaPintura,
  faisca,
  grao,
  limitar,
  sorteador,
  type Cena,
  type OpcoesDaCena,
  type Ponteiro,
} from "./motor";

/**
 * Noite de Feitiços.
 *
 * Uma cidadela de magos esculpida numa montanha de neve: torres de alturas
 * diferentes ligadas por passarelas, uma escadaria de lanternas subindo a
 * encosta, uma cachoeira congelada e a grande janela da biblioteca no alto.
 * A pintura é feita uma vez; por cima, ao vivo: aurora, lua, constelações,
 * neve, as janelas e lanternas tremulando, runas douradas girando em volta
 * da torre mais alta, um grifo cruzando o céu de vez em quando e uma varinha
 * no canto que lança um feitiço onde você clicar.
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
type Luz = { x: number; y: number; tam: number; fase: number };
type Raio = { de: { x: number; y: number }; para: { x: number; y: number }; vida: number };

const MARGEM = 40;

export function criarFeiticos(opcoes: OpcoesDaCena): Cena {
  let L = 0;
  let A = 0;
  let px0 = 0;
  let py0 = 0;
  let pw = 0;
  let ph = 0;
  const px = (f: number) => px0 + f * pw;
  const py = (f: number) => py0 + f * ph;

  let montanhas: HTMLCanvasElement | null = null;
  let cidadela: HTMLCanvasElement | null = null;
  let frente: HTMLCanvasElement | null = null;
  let janelas: Luz[] = [];
  let lanternas: Luz[] = [];
  let rosacea = { x: 0, y: 0, r: 0 };
  let pinaculo = { x: 0, y: 0, r: 0 };

  let flocos: Floco[] = [];
  let estrelas: Estrela[] = [];
  let constelacoes: number[][] = [];
  let qualConstelacao = 0;
  let tempoConstelacao = 0;
  const soltos: Brilho[] = [];
  const raios: Raio[] = [];
  let proximaFaisca = 0;
  let grifo = { x: -200, y: 0, vel: 0, ativo: false, espera: 6 };

  const spriteLua = brilho("230,225,255", 256, 0.1);
  const spriteJanela = brilho("255,200,110", 64, 0.2);
  const spriteOrbe = brilho("200,150,255", 128, 0.15);
  const spriteEstrela = brilho("255,255,255", 16);
  const spriteOuro = brilho("255,215,130", 32, 0.25);
  const spriteFeitico = brilho("190,220,255", 64, 0.2);

  function palco() {
    if (opcoes.estreita) {
      pw = L;
      ph = Math.min(A, L * 1.05);
      px0 = 0;
      py0 = A - ph;
    } else {
      pw = L;
      ph = A;
      px0 = 0;
      py0 = 0;
    }
  }

  // Na tela larga, a cidadela fica à direita; em pé, no meio.
  const cx = () => px(opcoes.estreita ? 0.6 : 0.66);

  function pintar() {
    const escala = escalaDaPintura(opcoes.mini);
    const s = sorteador(1997);
    const larg = L + MARGEM * 2;
    janelas = [];
    lanternas = [];

    // Montanhas ao fundo, com a luz da lua batendo de um lado.
    {
      const { tela, ctx } = camada(larg, A, escala);
      if (ctx) {
        ctx.translate(MARGEM, 0);
        const faixas: [number, number, string, string][] = [
          [0.66, 0.3, "#3b2a68", "#2a1c4d"],
          [0.78, 0.2, "#2a1b4c", "#1c1236"],
        ];
        for (const [base, altura, topo, baixo] of faixas) {
          const pontos = crista(L, py(base), ph * altura, 0.58, s);
          const g = ctx.createLinearGradient(0, py(base - altura), 0, py(base));
          g.addColorStop(0, topo);
          g.addColorStop(1, baixo);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(-MARGEM, A);
          for (const [x, y] of pontos) ctx.lineTo(x, y);
          ctx.lineTo(L + MARGEM, A);
          ctx.closePath();
          ctx.fill();
          // Luz da lua na crista, como neve fina.
          ctx.strokeStyle = "rgba(225,228,255,0.35)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          pontos.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
          ctx.stroke();
        }
        grao(ctx, larg, A, 0.04);
      }
      montanhas = tela;
    }

    // A cidadela na montanha.
    {
      const { tela, ctx } = camada(larg, A, escala);
      if (ctx) {
        ctx.translate(MARGEM, 0);
        const x0 = cx();
        const base = py(opcoes.estreita ? 0.97 : 0.95);
        const esc = Math.min(pw, ph) * (opcoes.estreita ? 0.82 : 0.7);

        // A montanha da cidadela: um maciço escuro com neve nas saliências.
        const monte: [number, number][] = [
          [x0 - esc * 0.75, A + 10],
          [x0 - esc * 0.62, base - esc * 0.22],
          [x0 - esc * 0.48, base - esc * 0.3],
          [x0 - esc * 0.36, base - esc * 0.46],
          [x0 - esc * 0.18, base - esc * 0.5],
          [x0 + esc * 0.02, base - esc * 0.56],
          [x0 + esc * 0.2, base - esc * 0.5],
          [x0 + esc * 0.36, base - esc * 0.42],
          [x0 + esc * 0.52, base - esc * 0.3],
          [x0 + esc * 0.7, base - esc * 0.18],
          [x0 + esc * 0.85, A + 10],
        ];
        const rocha = ctx.createLinearGradient(x0 - esc * 0.6, 0, x0 + esc * 0.6, 0);
        rocha.addColorStop(0, "#2c2050");
        rocha.addColorStop(0.5, "#1c1338");
        rocha.addColorStop(1, "#120b26");
        ctx.fillStyle = rocha;
        ctx.beginPath();
        monte.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.closePath();
        ctx.fill();
        // Neve nas bordas de cima da montanha.
        ctx.strokeStyle = "rgba(235,238,255,0.45)";
        ctx.lineWidth = 2;
        ctx.lineJoin = "round";
        ctx.beginPath();
        monte.slice(1, -1).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.stroke();
        // Fendas na rocha.
        ctx.strokeStyle = "rgba(10,5,25,0.5)";
        ctx.lineWidth = 1.2;
        for (let i = 0; i < 40; i++) {
          const x = x0 + s(-0.55, 0.65) * esc;
          const y = base - s(0.05, 0.42) * esc;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + s(-10, 10), y + s(8, 22));
          ctx.stroke();
        }

        // A cachoeira congelada, à esquerda da cidadela.
        const cqx = x0 - esc * 0.42;
        const cqTopo = base - esc * 0.42;
        const gelo = ctx.createLinearGradient(0, cqTopo, 0, base);
        gelo.addColorStop(0, "rgba(200,230,255,0.95)");
        gelo.addColorStop(1, "rgba(150,190,240,0.6)");
        ctx.fillStyle = gelo;
        ctx.beginPath();
        ctx.moveTo(cqx - esc * 0.02, cqTopo);
        ctx.quadraticCurveTo(cqx - esc * 0.05, base - esc * 0.15, cqx - esc * 0.07, A + 10);
        ctx.lineTo(cqx + esc * 0.07, A + 10);
        ctx.quadraticCurveTo(cqx + esc * 0.04, base - esc * 0.15, cqx + esc * 0.02, cqTopo);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.6)";
        ctx.lineWidth = 1;
        for (let i = 0; i < 9; i++) {
          const fx = s(-0.04, 0.04);
          ctx.beginPath();
          ctx.moveTo(cqx + fx * esc * 0.5, cqTopo + 4);
          ctx.lineTo(cqx + fx * esc * 1.6, A);
          ctx.stroke();
        }

        // As torres: posição, largura, altura (em relação à montanha).
        const torres: [number, number, number, number][] = [
          [-0.3, 0.06, 0.34, 0.4],
          [-0.17, 0.075, 0.48, 0.47],
          [0.02, 0.1, 0.78, 0.56],
          [0.2, 0.07, 0.52, 0.5],
          [0.34, 0.055, 0.36, 0.42],
          [0.47, 0.05, 0.26, 0.3],
        ];
        const topos: { x: number; y: number; w: number }[] = [];

        // Passarelas entre as torres (desenhadas antes, ficam atrás).
        const passarelas: [number, number, number][] = [
          [0, 1, 0.33],
          [1, 2, 0.42],
          [2, 3, 0.47],
          [3, 4, 0.36],
        ];
        for (const [a, b, alt] of passarelas) {
          const ta = torres[a];
          const tb = torres[b];
          if (!ta || !tb) continue;
          const xa = x0 + ta[0] * esc;
          const xb = x0 + tb[0] * esc;
          const y = base - esc * alt;
          ctx.fillStyle = "#170e2e";
          ctx.fillRect(xa, y - esc * 0.012, xb - xa, esc * 0.022);
          // Arcos embaixo da passarela.
          ctx.strokeStyle = "#170e2e";
          ctx.lineWidth = esc * 0.008;
          const vaos = 3;
          for (let i = 0; i < vaos; i++) {
            const x1 = xa + ((xb - xa) / vaos) * i;
            const x2 = xa + ((xb - xa) / vaos) * (i + 1);
            ctx.beginPath();
            ctx.moveTo(x1, y);
            ctx.quadraticCurveTo((x1 + x2) / 2, y + esc * 0.05, x2, y);
            ctx.stroke();
          }
          ctx.strokeStyle = "rgba(235,238,255,0.7)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(xa, y - esc * 0.012);
          ctx.lineTo(xb, y - esc * 0.012);
          ctx.stroke();
          // Lanternas penduradas.
          for (let i = 1; i < 4; i++) {
            lanternas.push({
              x: xa + ((xb - xa) / 4) * i,
              y: y + esc * 0.012,
              tam: esc * 0.03,
              fase: s(0, 6.28),
            });
          }
        }

        for (const [fx, fw, fh, fbase] of torres) {
          const x = x0 + fx * esc;
          const w = fw * esc;
          const chao = base - esc * fbase + esc * 0.08;
          const topo = base - esc * fh - esc * 0.08;
          const corpo = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
          corpo.addColorStop(0, "#3a2a62");
          corpo.addColorStop(0.35, "#2a1d4c");
          corpo.addColorStop(1, "#140c28");
          ctx.fillStyle = corpo;
          ctx.beginPath();
          ctx.moveTo(x - w * 0.55, chao);
          ctx.lineTo(x - w * 0.5, topo);
          ctx.lineTo(x + w * 0.5, topo);
          ctx.lineTo(x + w * 0.55, chao);
          ctx.closePath();
          ctx.fill();
          // Pedras.
          ctx.strokeStyle = "rgba(140,120,200,0.16)";
          ctx.lineWidth = 1;
          for (let y = topo + 8; y < chao; y += Math.max(6, w * 0.18)) {
            ctx.beginPath();
            ctx.moveTo(x - w * 0.5, y);
            ctx.lineTo(x + w * 0.5, y);
            ctx.stroke();
          }
          // Ameias e beiral com neve.
          ctx.fillStyle = "#1a1132";
          ctx.fillRect(x - w * 0.62, topo - w * 0.14, w * 1.24, w * 0.16);
          for (let i = 0; i < 4; i++)
            ctx.fillRect(x - w * 0.62 + i * w * 0.36, topo - w * 0.28, w * 0.18, w * 0.16);
          ctx.strokeStyle = "rgba(240,242,255,0.85)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x - w * 0.62, topo - w * 0.14);
          ctx.lineTo(x + w * 0.62, topo - w * 0.14);
          ctx.stroke();
          // Telhado em cone alto.
          const alturaTeto = w * (fw > 0.09 ? 2.6 : 2);
          const teto = ctx.createLinearGradient(x - w * 0.6, 0, x + w * 0.6, 0);
          teto.addColorStop(0, "#4a3478");
          teto.addColorStop(0.4, "#2c1d52");
          teto.addColorStop(1, "#160d2c");
          ctx.fillStyle = teto;
          ctx.beginPath();
          ctx.moveTo(x - w * 0.6, topo - w * 0.28);
          ctx.quadraticCurveTo(
            x - w * 0.2,
            topo - alturaTeto * 0.6,
            x + w * 0.04,
            topo - w * 0.28 - alturaTeto,
          );
          ctx.quadraticCurveTo(x + w * 0.12, topo - alturaTeto * 0.5, x + w * 0.6, topo - w * 0.28);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "rgba(230,232,255,0.55)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x - w * 0.6, topo - w * 0.28);
          ctx.quadraticCurveTo(
            x - w * 0.2,
            topo - alturaTeto * 0.6,
            x + w * 0.04,
            topo - w * 0.28 - alturaTeto,
          );
          ctx.stroke();
          topos.push({ x: x + w * 0.04, y: topo - w * 0.28 - alturaTeto, w });
          // Janelas em arco, em andares.
          const andares = Math.max(2, Math.round((chao - topo) / (w * 0.9)));
          for (let i = 0; i < andares; i++) {
            const jy = topo + (chao - topo) * ((i + 0.6) / (andares + 0.4));
            const jx = x + (i % 2 ? w * 0.14 : -w * 0.12);
            const jw = w * 0.2;
            const jh = w * 0.32;
            ctx.fillStyle = "#ffcf7a";
            ctx.beginPath();
            ctx.moveTo(jx - jw / 2, jy + jh / 2);
            ctx.lineTo(jx - jw / 2, jy - jh / 6);
            ctx.arc(jx, jy - jh / 6, jw / 2, Math.PI, 0);
            ctx.lineTo(jx + jw / 2, jy + jh / 2);
            ctx.closePath();
            ctx.fill();
            janelas.push({ x: jx, y: jy, tam: w * 0.7, fase: s(0, 6.28) });
          }
        }

        // A biblioteca: um salão largo no meio da montanha, com a grande janela redonda.
        const bx = x0 + esc * 0.1;
        const by = base - esc * 0.36;
        const bw = esc * 0.3;
        const bh = esc * 0.16;
        ctx.fillStyle = "#22173f";
        ctx.fillRect(bx - bw / 2, by - bh, bw, bh);
        ctx.fillStyle = "#2e2052";
        ctx.beginPath();
        ctx.moveTo(bx - bw * 0.56, by - bh);
        ctx.lineTo(bx, by - bh - bh * 0.55);
        ctx.lineTo(bx + bw * 0.56, by - bh);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(240,242,255,0.8)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx - bw * 0.56, by - bh);
        ctx.lineTo(bx, by - bh - bh * 0.55);
        ctx.lineTo(bx + bw * 0.56, by - bh);
        ctx.stroke();
        rosacea = { x: bx, y: by - bh * 0.55, r: bh * 0.32 };
        ctx.fillStyle = "#ffd88a";
        ctx.beginPath();
        ctx.arc(rosacea.x, rosacea.y, rosacea.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#5a3a2a";
        ctx.lineWidth = Math.max(1, rosacea.r * 0.08);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(rosacea.x, rosacea.y);
          ctx.lineTo(rosacea.x + Math.cos(a) * rosacea.r, rosacea.y + Math.sin(a) * rosacea.r);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(rosacea.x, rosacea.y, rosacea.r * 0.45, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 5; i++) {
          const jx = bx - bw * 0.4 + (bw * 0.8 * i) / 4;
          ctx.fillStyle = "#ffcf7a";
          ctx.fillRect(jx - bw * 0.025, by - bh * 0.32, bw * 0.05, bh * 0.22);
          janelas.push({ x: jx, y: by - bh * 0.22, tam: bw * 0.12, fase: s(0, 6.28) });
        }

        // A escadaria de lanternas subindo a encosta, em zigue-zague.
        ctx.strokeStyle = "rgba(200,190,240,0.35)";
        ctx.lineWidth = Math.max(2, esc * 0.01);
        ctx.beginPath();
        const degraus: [number, number][] = [
          [-0.05, 0.02],
          [0.3, 0.1],
          [-0.12, 0.18],
          [0.2, 0.26],
          [0.05, 0.32],
        ];
        degraus.forEach(([fx, fy], i) => {
          const x = x0 + fx * esc;
          const y = base - fy * esc;
          if (i) ctx.lineTo(x, y);
          else ctx.moveTo(x, y + esc * 0.1);
        });
        ctx.stroke();
        for (let i = 0; i < degraus.length - 1; i++) {
          const a = degraus[i];
          const b = degraus[i + 1];
          if (!a || !b) continue;
          for (let k = 0; k < 4; k++) {
            const f = k / 4;
            lanternas.push({
              x: x0 + (a[0] + (b[0] - a[0]) * f) * esc,
              y: base - (a[1] + (b[1] - a[1]) * f) * esc - esc * 0.012,
              tam: esc * 0.028,
              fase: s(0, 6.28),
            });
          }
        }

        const maisAlto = topos.reduce(
          (m, t) => (t.y < m.y ? t : m),
          topos[0] ?? { x: x0, y: base, w: 10 },
        );
        pinaculo = { x: maisAlto.x, y: maisAlto.y, r: maisAlto.w * 0.6 };
        grao(ctx, larg, A, 0.045);
      }
      cidadela = tela;
    }

    // Frente: pinheiros com neve e um chão branco.
    {
      const { tela, ctx } = camada(larg, A, escala);
      if (ctx) {
        ctx.translate(MARGEM, 0);
        const chao = ctx.createLinearGradient(0, py(0.9), 0, A);
        chao.addColorStop(0, "#d9dcf2");
        chao.addColorStop(1, "#a9a6d0");
        ctx.fillStyle = chao;
        ctx.beginPath();
        ctx.moveTo(-MARGEM, A);
        for (let x = -MARGEM; x <= L + MARGEM; x += 12) {
          ctx.lineTo(
            x,
            py(0.95) - Math.sin(x * 0.004 + 1) * ph * 0.02 - Math.sin(x * 0.013) * ph * 0.008,
          );
        }
        ctx.lineTo(L + MARGEM, A);
        ctx.closePath();
        ctx.fill();
        const quantos = opcoes.estreita ? 10 : 22;
        for (let i = 0; i < quantos; i++) {
          const x = px(s(-0.05, opcoes.estreita ? 1.05 : 0.5));
          const h = ph * s(0.16, 0.34);
          pinheiro(ctx, x, A + 4, h, s);
        }
        for (let i = 0; i < (opcoes.estreita ? 2 : 5); i++) {
          pinheiro(ctx, px(s(0.88, 1.02)), A + 4, ph * s(0.2, 0.3), s);
        }
        grao(ctx, larg, A, 0.04);
      }
      frente = tela;
    }
  }

  function pinheiro(
    ctx: CanvasRenderingContext2D,
    x: number,
    base: number,
    h: number,
    s: (a?: number, b?: number) => number,
  ) {
    const andares = 4;
    for (let i = 0; i < andares; i++) {
      const largura = h * (0.34 - i * 0.06);
      const topo = base - h * (0.3 + i * 0.2) - h * 0.12;
      const baixo = base - h * (0.06 + i * 0.2);
      ctx.fillStyle = "#0e0820";
      ctx.beginPath();
      ctx.moveTo(x - largura, baixo);
      ctx.lineTo(x + s(-2, 2), topo);
      ctx.lineTo(x + largura, baixo);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(235,238,255,0.85)";
      ctx.beginPath();
      ctx.moveTo(x, topo);
      ctx.lineTo(x - largura * 0.4, topo + (baixo - topo) * 0.42);
      ctx.quadraticCurveTo(
        x - largura * 0.1,
        topo + (baixo - topo) * 0.3,
        x + largura * 0.05,
        topo + (baixo - topo) * 0.38,
      );
      ctx.closePath();
      ctx.fill();
    }
  }

  function montar() {
    palco();
    const s = sorteador(41);
    const fator = opcoes.mini ? 0.35 : opcoes.estreita ? 0.6 : 1;
    flocos = Array.from({ length: Math.round(Math.min(260, (L * A) / 4000) * fator) + 20 }, () => ({
      x: s(0, L),
      y: s(0, A),
      r: s(0.6, 2.6),
      vy: 0,
      fase: s(0, 6.28),
    }));
    for (const f of flocos) f.vy = 12 + f.r * 14;
    estrelas = Array.from({ length: opcoes.mini ? 50 : 180 }, () => ({
      x: s(0, L),
      y: s(0, py(0.55)),
      a: s(0.3, 1),
      fase: s(0, 6.28),
    }));
    constelacoes = [];
    const visiveis = estrelas.map((e, i) => ({ e, i })).filter(({ e }) => e.x > L * 0.35);
    for (let c = 0; c < 4; c++) {
      const centro = visiveis[Math.floor(s(0, visiveis.length))];
      if (!centro) break;
      const perto = visiveis
        .filter(({ e }) => Math.hypot(e.x - centro.e.x, e.y - centro.e.y) < Math.min(L, A) * 0.22)
        .slice(0, 6)
        .map(({ i }) => i);
      if (perto.length >= 4) constelacoes.push(perto);
    }
    pintar();
  }

  /** A ponta da varinha (no canto de baixo, à esquerda da cidadela). */
  function pontaDaVarinha() {
    return opcoes.estreita ? { x: px(0.2), y: A - ph * 0.16 } : { x: px(0.47), y: A - ph * 0.17 };
  }

  function lancarFeitico(x: number, y: number) {
    raios.push({ de: pontaDaVarinha(), para: { x, y }, vida: 0 });
    const cores = ["#ffd782", "#c79bff", "#8fe3ff", "#ffffff"];
    for (let i = 0; i < 26; i++) {
      const ang = aleatorio(0, Math.PI * 2);
      const vel = aleatorio(40, 260);
      soltos.push({
        x,
        y,
        vx: Math.cos(ang) * vel,
        vy: Math.sin(ang) * vel,
        vida: -0.18,
        total: aleatorio(0.8, 1.6),
        tam: aleatorio(3, 8),
        cor: cores[Math.floor(aleatorio(0, cores.length))] ?? "#ffd782",
      });
    }
  }

  function desenharGrifo(ctx: CanvasRenderingContext2D, t: number, dt: number) {
    if (opcoes.mini) return;
    if (!grifo.ativo) {
      grifo.espera -= dt;
      if (grifo.espera <= 0)
        grifo = {
          x: -120,
          y: py(aleatorio(0.12, 0.3)),
          vel: aleatorio(70, 110),
          ativo: true,
          espera: 0,
        };
      return;
    }
    grifo.x += grifo.vel * dt;
    if (grifo.x > L + 150) {
      grifo.ativo = false;
      grifo.espera = aleatorio(14, 24);
      return;
    }
    // Uma silhueta de grifo (corpo de leão, asas e cabeça de águia), batendo as asas.
    const s = Math.min(pw, ph) * 0.05;
    const x = grifo.x;
    const y = grifo.y + Math.sin(t * 1.2) * s * 0.4;
    const asa = Math.sin(t * 5) * 0.9;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(14,8,32,0.92)";
    // Corpo.
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 1.1, s * 0.38, -0.05, 0, Math.PI * 2);
    ctx.fill();
    // Cabeça e bico.
    ctx.beginPath();
    ctx.ellipse(s * 1.15, -s * 0.22, s * 0.32, s * 0.26, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(s * 1.4, -s * 0.28);
    ctx.lineTo(s * 1.72, -s * 0.14);
    ctx.lineTo(s * 1.38, -s * 0.08);
    ctx.fill();
    // Patas e cauda com tufo.
    ctx.strokeStyle = "rgba(14,8,32,0.92)";
    ctx.lineWidth = s * 0.14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(s * 0.6, s * 0.25);
    ctx.lineTo(s * 0.9, s * 0.62);
    ctx.moveTo(-s * 0.6, s * 0.25);
    ctx.lineTo(-s * 0.85, s * 0.6);
    ctx.moveTo(-s * 1.05, 0);
    ctx.quadraticCurveTo(-s * 1.7, -s * 0.1, -s * 1.9, s * 0.35);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-s * 1.92, s * 0.4, s * 0.14, 0, Math.PI * 2);
    ctx.fill();
    // Asas grandes de penas.
    for (const lado of [1, -0.55]) {
      ctx.beginPath();
      ctx.moveTo(-s * 0.2, -s * 0.15);
      ctx.quadraticCurveTo(
        s * 0.1,
        -s * (1.4 * asa * lado + 0.2),
        s * 0.9,
        -s * (2.1 * asa * lado + 0.3),
      );
      ctx.lineTo(s * 0.55, -s * (1.5 * asa * lado + 0.1));
      ctx.lineTo(s * 0.7, -s * (1.3 * asa * lado));
      ctx.lineTo(s * 0.35, -s * (0.9 * asa * lado));
      ctx.lineTo(s * 0.45, -s * (0.7 * asa * lado));
      ctx.quadraticCurveTo(s * 0.2, -s * 0.2, s * 0.3, -s * 0.05);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function desenharVarinha(ctx: CanvasRenderingContext2D, t: number) {
    if (opcoes.mini) return;
    const ponta = pontaDaVarinha();
    const s = Math.min(pw, ph) * 0.2;
    const ang = -0.75 + Math.sin(t * 0.8) * 0.04;
    const baseX = ponta.x - Math.cos(ang) * s;
    const baseY = ponta.y - Math.sin(ang) * s;
    // Madeira escura, mais grossa no cabo, com anéis entalhados.
    const g = ctx.createLinearGradient(baseX, baseY, ponta.x, ponta.y);
    g.addColorStop(0, "#3b2418");
    g.addColorStop(0.35, "#6b4630");
    g.addColorStop(1, "#8a6244");
    ctx.strokeStyle = g;
    ctx.lineCap = "round";
    ctx.lineWidth = s * 0.06;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.lineTo(baseX + (ponta.x - baseX) * 0.35, baseY + (ponta.y - baseY) * 0.35);
    ctx.stroke();
    ctx.lineWidth = s * 0.035;
    ctx.beginPath();
    ctx.moveTo(baseX + (ponta.x - baseX) * 0.35, baseY + (ponta.y - baseY) * 0.35);
    ctx.lineTo(ponta.x, ponta.y);
    ctx.stroke();
    ctx.strokeStyle = "#2a1810";
    ctx.lineWidth = s * 0.07;
    for (const f of [0.12, 0.2, 0.34]) {
      const x = baseX + (ponta.x - baseX) * f;
      const y = baseY + (ponta.y - baseY) * f;
      ctx.beginPath();
      ctx.moveTo(x - Math.sin(ang) * s * 0.01, y + Math.cos(ang) * s * 0.01);
      ctx.lineTo(x + Math.sin(ang) * s * 0.01, y - Math.cos(ang) * s * 0.01);
      ctx.stroke();
    }
    // A ponta acesa, sempre pronta.
    ctx.globalCompositeOperation = "lighter";
    const r = s * (0.18 + Math.sin(t * 3) * 0.03);
    ctx.drawImage(spriteFeitico, ponta.x - r, ponta.y - r, r * 2, r * 2);
    ctx.globalCompositeOperation = "source-over";
  }

  return {
    redimensionar(largura, altura) {
      L = largura;
      A = altura;
      montar();
    },

    clicar(x, y) {
      lancarFeitico(x, y);
    },

    desenhar(ctx, t, dt, ponteiro: Ponteiro) {
      const ceu = ctx.createLinearGradient(0, 0, 0, A);
      ceu.addColorStop(0, "#060316");
      ceu.addColorStop(0.55, "#1a0f3a");
      ceu.addColorStop(1, "#3a1d55");
      ctx.fillStyle = ceu;
      ctx.fillRect(0, 0, L, A);

      // A aurora.
      ctx.globalCompositeOperation = "lighter";
      const fitas: [number, number, string, number][] = [
        [0.12, 0.1, "90,255,200", 0.2],
        [0.2, 0.08, "150,110,255", 0.16],
        [0.07, 0.06, "255,120,220", 0.08],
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

      for (const e of estrelas) {
        ctx.globalAlpha = e.a * (0.55 + 0.45 * Math.sin(t * 1.7 + e.fase));
        ctx.drawImage(spriteEstrela, e.x - 3 - ponteiro.x * 6, e.y - 3 - ponteiro.y * 4, 6, 6);
      }
      ctx.globalAlpha = 1;

      // Constelações que se desenham sozinhas.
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
      const lr = Math.min(pw, ph) * 0.06;
      const lx = px(opcoes.estreita ? 0.22 : 0.5) - ponteiro.x * 10;
      const ly = py(opcoes.estreita ? 0.14 : 0.2) - ponteiro.y * 6;
      const halo = lr * 6;
      ctx.drawImage(spriteLua, lx - halo, ly - halo, halo * 2, halo * 2);
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#f2efe2";
      ctx.beginPath();
      ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(160,150,190,0.22)";
      for (const [fx, fy, fr] of [
        [-0.3, -0.2, 0.22],
        [0.32, 0.1, 0.16],
        [-0.05, 0.38, 0.12],
        [0.2, -0.38, 0.09],
      ] as const) {
        ctx.beginPath();
        ctx.arc(lx + fx * lr, ly + fy * lr, fr * lr, 0, Math.PI * 2);
        ctx.fill();
      }

      desenharGrifo(ctx, t, dt);

      // A pintura: montanhas, cidadela e a frente.
      const dM = -ponteiro.x * 6;
      const dC = -ponteiro.x * 16;
      const dF = -ponteiro.x * 28;
      if (montanhas) ctx.drawImage(montanhas, -MARGEM + dM, 0, L + MARGEM * 2, A);
      if (cidadela) ctx.drawImage(cidadela, -MARGEM + dC, 0, L + MARGEM * 2, A);

      // Janelas, lanternas e a grande janela da biblioteca, tremulando.
      ctx.globalCompositeOperation = "lighter";
      for (const j of janelas) {
        ctx.globalAlpha = 0.55 + Math.sin(t * 6 + j.fase) * 0.12 + Math.sin(t * 13 + j.fase) * 0.06;
        ctx.drawImage(spriteJanela, j.x + dC - j.tam, j.y - j.tam, j.tam * 2, j.tam * 2);
      }
      for (const l of lanternas) {
        ctx.globalAlpha = 0.7 + Math.sin(t * 8 + l.fase) * 0.2;
        ctx.drawImage(spriteJanela, l.x + dC - l.tam, l.y - l.tam, l.tam * 2, l.tam * 2);
        ctx.fillStyle = "#ffe3a0";
        ctx.fillRect(l.x + dC - 1.2, l.y - 1.6, 2.4, 3.2);
      }
      const pulso = 0.8 + Math.sin(t * 1.4) * 0.2;
      ctx.globalAlpha = pulso;
      const rr = rosacea.r * 4;
      ctx.drawImage(spriteJanela, rosacea.x + dC - rr, rosacea.y - rr, rr * 2, rr * 2);
      // A luz no alto da torre mais alta.
      const or = pinaculo.r * 5 * (0.85 + Math.sin(t * 1.8) * 0.15);
      ctx.globalAlpha = 0.9;
      ctx.drawImage(spriteOrbe, pinaculo.x + dC - or, pinaculo.y - or, or * 2, or * 2);
      ctx.globalAlpha = 1;

      // Runas douradas girando em volta do alto da torre.
      if (!opcoes.mini) {
        const raio = pinaculo.r * 3.2;
        for (let i = 0; i < 10; i++) {
          const a = t * 0.35 + (i / 10) * Math.PI * 2;
          const x = pinaculo.x + dC + Math.cos(a) * raio;
          const y = pinaculo.y + pinaculo.r * 5.5 + Math.sin(a) * raio * 0.3;
          const naFrente = Math.sin(a) > 0;
          ctx.globalAlpha = naFrente ? 0.9 : 0.3;
          runa(ctx, x, y, pinaculo.r * 0.42, i);
        }
        ctx.globalAlpha = 1;
      }
      ctx.globalCompositeOperation = "source-over";

      if (frente) ctx.drawImage(frente, -MARGEM + dF, 0, L + MARGEM * 2, A);
      desenharVarinha(ctx, t);

      // Faíscas subindo do chão.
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
        proximaFaisca = opcoes.mini ? 0.6 : 0.2;
      }

      // Neve.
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

      // O feitiço: um raio de luz da varinha até onde você clicou.
      ctx.globalCompositeOperation = "lighter";
      for (let i = raios.length - 1; i >= 0; i--) {
        const r = raios[i];
        if (!r) continue;
        r.vida += dt;
        if (r.vida > 0.6) {
          raios.splice(i, 1);
          continue;
        }
        const k = limitar(r.vida / 0.18, 0, 1);
        const fim = { x: r.de.x + (r.para.x - r.de.x) * k, y: r.de.y + (r.para.y - r.de.y) * k };
        const alfa = r.vida < 0.18 ? 1 : 1 - (r.vida - 0.18) / 0.42;
        for (const [largura, cor] of [
          [7, `rgba(150,190,255,${0.25 * alfa})`],
          [3, `rgba(220,235,255,${0.7 * alfa})`],
          [1.2, `rgba(255,255,255,${alfa})`],
        ] as const) {
          ctx.strokeStyle = cor;
          ctx.lineWidth = largura;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(r.de.x, r.de.y);
          // Um zigue-zague leve, como energia.
          const passos = 8;
          for (let p = 1; p <= passos; p++) {
            const f = p / passos;
            const x = r.de.x + (fim.x - r.de.x) * f;
            const y = r.de.y + (fim.y - r.de.y) * f;
            const tremor = p === passos ? 0 : Math.sin(t * 60 + p * 3) * 4;
            ctx.lineTo(x + tremor, y - tremor);
          }
          ctx.stroke();
        }
        ctx.drawImage(spriteFeitico, fim.x - 26, fim.y - 26, 52, 52);
      }
      for (let i = soltos.length - 1; i >= 0; i--) {
        const s = soltos[i];
        if (!s) continue;
        s.vida += dt;
        if (s.vida < 0) continue;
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

/** Runas inventadas, feitas de tracos (nenhum alfabeto de verdade). */
function runa(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, qual: number) {
  const formas: [number, number, number, number][][] = [
    [
      [0, -1, 0, 1],
      [0, -0.3, 0.6, -0.9],
    ],
    [
      [0, -1, 0, 1],
      [0, 0, 0.6, -0.6],
      [0, 0, 0.6, 0.6],
    ],
    [
      [-0.5, -1, 0.5, 1],
      [0.5, -1, -0.5, 1],
    ],
    [
      [0, -1, 0, 1],
      [-0.6, -0.2, 0.6, -0.2],
    ],
    [
      [-0.5, 1, 0, -1],
      [0, -1, 0.5, 1],
      [-0.3, 0.2, 0.3, 0.2],
    ],
    [
      [0, -1, 0, 1],
      [0, -1, 0.6, -0.4],
      [0.6, -0.4, 0, 0.2],
    ],
  ];
  const tracos = formas[qual % formas.length] ?? [];
  ctx.strokeStyle = "#ffd782";
  ctx.lineWidth = Math.max(1, s * 0.22);
  ctx.lineCap = "round";
  ctx.beginPath();
  for (const [x1, y1, x2, y2] of tracos) {
    ctx.moveTo(x + x1 * s, y + y1 * s);
    ctx.lineTo(x + x2 * s, y + y2 * s);
  }
  ctx.stroke();
}
