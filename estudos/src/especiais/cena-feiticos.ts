import {
  aleatorio,
  brilho,
  encaixe,
  faisca,
  limitar,
  sorteador,
  type Cena,
  type OpcoesDaCena,
  type Ponteiro,
} from "./motor";

/**
 * Noite de Feitiços — os efeitos por cima da capa.
 *
 * A imagem já tem o castelo no penhasco, o lago e o grifo. Por cima, ao
 * vivo: neblina passando devagar, a lua respirando, o reflexo dela tremendo
 * no lago, as janelas tremulando, faíscas nas varinhas do pátio e feitiços
 * cruzando entre elas. Um clique lança um feitiço do pátio até onde você
 * clicou.
 */

type Nevoa = { x: number; y: number; r: number; vel: number; alfa: number };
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
type Raio = {
  de: { x: number; y: number };
  para: { x: number; y: number };
  vida: number;
  forca: number;
};

const LUA = { x: 0.189, y: 0.117 };
const LAGO = { x0: 0.0, x1: 0.56, y0: 0.47, y1: 0.95, reflexo: 0.2 };
const JANELAS: [number, number][] = [
  [0.729, 0.392],
  [0.949, 0.636],
  [0.852, 0.765],
  [0.667, 0.884],
  [0.948, 0.288],
  [0.762, 0.27],
];
const VARINHAS: [number, number][] = [
  [0.728, 0.84],
  [0.765, 0.82],
  [0.8, 0.84],
  [0.83, 0.86],
];

export function criarFeiticos(opcoes: OpcoesDaCena): Cena {
  const lua = opcoes.estreita ? { x: 0.22, y: 0.52 } : LUA;
  const lago = opcoes.estreita ? { x0: 0, x1: 0.4, y0: 0.75, y1: 0.95, reflexo: 0.16 } : LAGO;
  const janelas: [number, number][] = opcoes.estreita
    ? [
        [0.673, 0.727],
        [0.822, 0.843],
        [0.929, 0.807],
        [0.597, 0.874],
      ]
    : JANELAS;
  const varinhas: [number, number][] = opcoes.estreita
    ? [
        // As pontas das varinhas erguidas dos cinco feiticeiros do pátio.
        [0.675, 0.852],
        [0.711, 0.859],
        [0.734, 0.869],
        [0.784, 0.867],
        [0.758, 0.884],
      ]
    : VARINHAS;
  // Na capa em pé os feiticeiros ficam bem menores: os feitiços encolhem junto.
  const escala = opcoes.estreita ? 0.42 : 1;
  const sorte = sorteador(1997);
  let L = 0;
  let A = 0;
  let nevoas: Nevoa[] = [];
  let reflexos: { fx: number; fy: number; fase: number; largura: number }[] = [];
  const soltos: Brilho[] = [];
  const raios: Raio[] = [];
  let proximoDuelo = 3;
  let proximaFaisca = 0;

  const spriteLua = brilho("230,235,255", 128, 0.1);
  const spriteJanela = brilho("255,190,110", 48, 0.2);
  const spriteFeitico = brilho("190,220,255", 48, 0.2);
  const spriteOuro = brilho("255,215,130", 32, 0.25);

  function montar() {
    nevoas = Array.from({ length: opcoes.estreita ? 7 : 12 }, () => ({
      x: sorte(-0.2, 1.1),
      y: sorte(0.25, 0.7),
      r: sorte(0.12, 0.26),
      vel: sorte(0.004, 0.012),
      alfa: sorte(0.05, 0.12),
    }));
    reflexos = Array.from({ length: opcoes.estreita ? 30 : 60 }, () => {
      const fy = sorte(lago.y0, lago.y1);
      // Os reflexos se juntam na coluna de luz da lua.
      const espalha = (fy - lago.y0) * 0.35 + 0.03;
      return {
        fx: lago.reflexo + sorte(-espalha, espalha),
        fy,
        fase: sorte(0, 6.28),
        largura: sorte(0.006, 0.02),
      };
    });
  }

  function feitico(
    de: { x: number; y: number },
    para: { x: number; y: number },
    faiscas: number,
    forca = escala,
  ) {
    raios.push({ de, para, vida: 0, forca });
    const cores = ["#ffd782", "#c79bff", "#8fe3ff", "#ffffff"];
    for (let i = 0; i < faiscas; i++) {
      const ang = aleatorio(0, Math.PI * 2);
      const vel = aleatorio(30, 220) * forca;
      soltos.push({
        x: para.x,
        y: para.y,
        vx: Math.cos(ang) * vel,
        vy: Math.sin(ang) * vel,
        vida: -0.16,
        total: aleatorio(0.7, 1.4),
        tam: aleatorio(2.5, 7) * forca,
        cor: cores[Math.floor(aleatorio(0, cores.length))] ?? "#ffd782",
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
      const m = encaixe(L, A, opcoes.estreita);
      const v = varinhas[Math.floor(aleatorio(0, varinhas.length))] ?? [0.8, 0.84];
      // O clique é onde a pessoa tocou: ali o feitiço pode ser um pouco maior.
      feitico({ x: m.x(v[0]), y: m.y(v[1]) }, { x, y }, 24, Math.min(1, escala * 1.5));
    },

    desenhar(ctx, t, dt, ponteiro: Ponteiro) {
      ctx.clearRect(0, 0, L, A);
      const m = encaixe(L, A, opcoes.estreita);

      // A lua e o lago ficam do lado esquerdo da foto. No computador esse lado
      // fica sob o véu do texto, então só animamos quando a lua está à vista.
      const luaAVista = opcoes.estreita || m.x(lua.x) > L * 0.5;

      // A lua respirando.
      ctx.globalCompositeOperation = "lighter";
      if (luaAVista) {
        const tl = m.tam(0.07) * (1 + Math.sin(t * 0.7) * 0.08);
        ctx.globalAlpha = 0.55;
        ctx.drawImage(spriteLua, m.x(lua.x) - tl, m.y(lua.y) - tl, tl * 2, tl * 2);

        // O reflexo da lua tremendo no lago.
        ctx.fillStyle = "rgba(225,232,255,1)";
        for (const r of reflexos) {
          const alfa = Math.max(0, Math.sin(t * 2 + r.fase));
          if (alfa < 0.1) continue;
          ctx.globalAlpha = alfa * 0.4;
          const w = m.tam(r.largura);
          ctx.fillRect(m.x(r.fx) - w / 2 + Math.sin(t + r.fase) * 3, m.y(r.fy), w, 1.4);
        }
      }

      // Janelas tremulando.
      janelas.forEach(([fx, fy], i) => {
        const chama = 0.55 + Math.sin(t * 6 + i * 2) * 0.15 + Math.sin(t * 13 + i) * 0.08;
        const tam = m.tam(0.018);
        ctx.globalAlpha = chama;
        ctx.drawImage(spriteJanela, m.x(fx) - tam, m.y(fy) - tam, tam * 2, tam * 2);
      });

      // Faíscas nas pontas das varinhas e, de vez em quando, um duelo amistoso.
      varinhas.forEach(([fx, fy], i) => {
        const tam = m.tam(opcoes.estreita ? 0.006 : 0.008) * (1 + Math.sin(t * 5 + i) * 0.3);
        ctx.globalAlpha = 0.9;
        ctx.drawImage(spriteFeitico, m.x(fx) - tam, m.y(fy) - tam, tam * 2, tam * 2);
      });
      if (!opcoes.mini) {
        proximoDuelo -= dt;
        if (proximoDuelo <= 0) {
          const a = varinhas[Math.floor(aleatorio(0, varinhas.length))] ?? [0.73, 0.84];
          const b = varinhas[Math.floor(aleatorio(0, varinhas.length))] ?? [0.83, 0.86];
          if (a !== b)
            feitico(
              { x: m.x(a[0]), y: m.y(a[1]) },
              { x: m.x(b[0]), y: m.y(b[1]) - m.tam(0.01) },
              8,
            );
          proximoDuelo = aleatorio(3, 6);
        }
        // Faíscas mágicas subindo do pátio.
        proximaFaisca -= dt;
        if (proximaFaisca <= 0) {
          const v = varinhas[Math.floor(aleatorio(0, varinhas.length))] ?? [0.8, 0.84];
          soltos.push({
            x: m.x(v[0]),
            y: m.y(v[1]),
            vx: aleatorio(-12, 12) * escala,
            vy: -aleatorio(20, 55) * escala,
            vida: 0,
            total: aleatorio(2.5, 5),
            tam: aleatorio(1.5, 3.2) * escala,
            cor: aleatorio(0, 1) < 0.6 ? "#ffd782" : "#c79bff",
          });
          proximaFaisca = 0.25;
        }
      }

      // Neblina passando entre as montanhas e o castelo.
      ctx.globalCompositeOperation = "source-over";
      for (const n of nevoas) {
        n.x += n.vel * dt * (1 + ponteiro.x * 0.2);
        if (n.x > 1.3) n.x = -0.3;
        const x = m.x(n.x);
        const y = m.y(n.y);
        const r = m.tam(n.r);
        // Um círculo suave achatado: sem bordas retas aparecendo.
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(1, 0.4);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
        g.addColorStop(0, `rgba(200,210,225,${n.alfa})`);
        g.addColorStop(1, "rgba(200,210,225,0)");
        ctx.globalAlpha = 1;
        ctx.fillStyle = g;
        ctx.fillRect(-r, -r, r * 2, r * 2);
        ctx.restore();
      }

      // Feitiços: o raio e as faíscas.
      ctx.globalCompositeOperation = "lighter";
      for (let i = raios.length - 1; i >= 0; i--) {
        const r = raios[i];
        if (!r) continue;
        r.vida += dt;
        if (r.vida > 0.55) {
          raios.splice(i, 1);
          continue;
        }
        const k = limitar(r.vida / 0.16, 0, 1);
        const fim = { x: r.de.x + (r.para.x - r.de.x) * k, y: r.de.y + (r.para.y - r.de.y) * k };
        const alfa = r.vida < 0.16 ? 1 : 1 - (r.vida - 0.16) / 0.39;
        ctx.globalAlpha = 1;
        for (const [largura, cor] of [
          [7, `rgba(150,190,255,${0.25 * alfa})`],
          [3, `rgba(220,235,255,${0.7 * alfa})`],
          [1.2, `rgba(255,255,255,${alfa})`],
        ] as const) {
          ctx.strokeStyle = cor;
          ctx.lineWidth = Math.max(0.8, largura * r.forca);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(r.de.x, r.de.y);
          for (let p = 1; p <= 8; p++) {
            const f = p / 8;
            const tremor = p === 8 ? 0 : Math.sin(t * 60 + p * 3) * 4 * r.forca;
            ctx.lineTo(
              r.de.x + (fim.x - r.de.x) * f + tremor,
              r.de.y + (fim.y - r.de.y) * f - tremor,
            );
          }
          ctx.stroke();
        }
        const clarao = 22 * r.forca;
        ctx.drawImage(spriteFeitico, fim.x - clarao, fim.y - clarao, clarao * 2, clarao * 2);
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
