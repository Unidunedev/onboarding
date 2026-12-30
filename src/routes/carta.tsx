import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, LoaderCircle, Star } from "lucide-react";

import { escola, useFicha } from "@/escola/api";
import { Brasao } from "@/escola/brasao";
import {
  CASAS,
  ORDEM_DAS_CASAS,
  PERGUNTAS_DA_XICARA,
  borraRala,
  casaDosPontos,
  falasDaXicara,
  pontosDaLeitura,
} from "@/escola/casas";
import { PassaroDePapel } from "@/escola/cenario";
import { METAS, metaDe } from "@/escola/metas";
import { AvisoDeErro, Carregando, Palco, PrecisaEntrar, nomeDe } from "@/escola/comum";
import { ESTUDOS_URL } from "@/config";
import { useConta } from "@/lib/conta/conta";
import { pageHead } from "@/lib/community";
import type { EscolaCasa, EscolaFicha, EscolaNumeros } from "@/lib/database.types";

export const Route = createFileRoute("/carta")({
  head: () =>
    pageHead("A sua carta de 2027", "Uma vaga reservada na Turma de 2027 da Escola UniduneDev."),
  component: PaginaCarta,
});

type Tela = "chega" | "lacre" | "carta" | "xicara" | "casa" | "juramento" | "estrela";

function telaInicial(ficha: EscolaFicha): Tela {
  if (ficha.juramento) return "estrela";
  if (ficha.casa) return "juramento";
  if (ficha.carta_aberta_em) return "carta";
  return "chega";
}

function PaginaCarta() {
  const estado = useFicha();
  return (
    <Palco className="escola-palco--carta" rotulo="A carta de 2027">
      {estado.fase === "fora" || estado.fase === "indisponivel" ? (
        <PrecisaEntrar
          titulo="Esta carta tem nome"
          texto="Entre com o GitHub para abrir a sua carta da Turma de 2027."
        />
      ) : estado.fase === "erro" ? (
        <AvisoDeErro mensagem={estado.mensagem} />
      ) : estado.fase === "carregando" ? (
        <Carregando texto="O passarinho está chegando…" />
      ) : !estado.ficha.avatarzinho ? (
        <div className="escola-aviso escola-aviso--cartao">
          <h1>Antes da carta, o avatarzinho</h1>
          <p>A carta chega para quem está esperando do lado de fora do castelo.</p>
          <Link className="portao-botao" to="/avatarzinho">
            <span className="portao-botao-titulo">Montar o meu avatarzinho</span>
          </Link>
        </div>
      ) : (
        <Fluxo ficha={estado.ficha} atualizar={estado.atualizar} />
      )}
    </Palco>
  );
}

function Fluxo({ ficha, atualizar }: { ficha: EscolaFicha; atualizar: (f: EscolaFicha) => void }) {
  const conta = useConta();
  const nome = nomeDe(ficha.github, conta.fase === "dentro" ? conta.conta.nome : undefined);
  const [tela, setTela] = useState<Tela>(() => telaInicial(ficha));
  const ir = (t: Tela) => {
    setTela(t);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  return (
    <div className="carta-fluxo" key={tela}>
      {tela === "chega" && <Chega nome={nome} onAbrir={() => ir("lacre")} />}
      {tela === "lacre" && (
        <Lacre
          nome={nome}
          onQuebrou={() =>
            void escola
              .abrirCarta()
              .then(atualizar)
              .catch(() => undefined)
          }
          onDesdobrar={() => ir("carta")}
        />
      )}
      {tela === "carta" && <Carta nome={nome} onAceitar={() => ir("xicara")} />}
      {tela === "xicara" && (
        <Xicara
          onRevelada={(f) => {
            atualizar(f);
            ir("casa");
          }}
        />
      )}
      {tela === "casa" && ficha.casa && (
        <Revelacao casa={ficha.casa} ficha={ficha} onJurar={() => ir("juramento")} />
      )}
      {tela === "juramento" && ficha.casa && (
        <Juramento
          nome={nome}
          ficha={ficha}
          onJurou={(f) => {
            atualizar(f);
            ir("estrela");
          }}
        />
      )}
      {tela === "estrela" && <Estrela ficha={ficha} />}
    </div>
  );
}

function Chega({ nome, onAbrir }: { nome: string; onAbrir: () => void }) {
  return (
    <section className="carta-chega">
      <div className="carta-chega-texto">
        <p className="escola-kicker">1º DE JANEIRO DE 2027 · SEU CANTINHO</p>
        <h1 className="escola-titulo escola-titulo--grande">Chegou uma carta para você.</h1>
        <p className="escola-texto">
          Um passarinho de papel atravessou o Café e pousou na porta do castelo. O envelope tem o
          lacre da escola e o seu nome escrito à mão.
        </p>
        <button type="button" className="portao-botao" onClick={onAbrir}>
          <span className="portao-botao-titulo">Abrir a carta</span>
        </button>
      </div>
      <div className="carta-voo" aria-hidden="true">
        <div className="escola-flutua">
          <PassaroDePapel comCarta largura={300} />
          <span className="carta-voo-nome">para {nome}</span>
        </div>
      </div>
    </section>
  );
}

function Lacre({
  nome,
  onQuebrou,
  onDesdobrar,
}: {
  nome: string;
  onQuebrou: () => void;
  onDesdobrar: () => void;
}) {
  const [quebrado, setQuebrado] = useState(false);
  return (
    <section className="carta-lacre">
      <div className="carta-envelope escola-flutua">
        <svg viewBox="0 0 560 340" aria-hidden="true">
          <polygon points="0,0 280,190 560,0" fill="#e6d5b0" />
          <polygon points="0,340 280,170 560,340" fill="#efe0bf" />
        </svg>
        <p className="carta-envelope-nome">para {nome} · Turma de 2027</p>
        <button
          type="button"
          className="carta-selo"
          aria-label="Quebrar o lacre"
          disabled={quebrado}
          onClick={() => {
            setQuebrado(true);
            onQuebrou();
          }}
        >
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <g className={quebrado ? "escola-racha-e" : ""}>
              <path d="M50 6 A44 44 0 0 0 50 94 L44 70 L54 52 L42 34 Z" fill="#9b2d2a" />
            </g>
            <g className={quebrado ? "escola-racha-d" : ""}>
              <path d="M50 6 A44 44 0 0 1 50 94 L44 70 L54 52 L42 34 Z" fill="#8a2522" />
            </g>
            <g opacity={quebrado ? 0 : 1}>
              <circle cx={50} cy={50} r={31} fill="none" stroke="#c8524c" strokeWidth={2.5} />
              <path d="M38 42h22v9a9 9 0 0 1-9 9h-4a9 9 0 0 1-9-9z" fill="#f3e6c8" />
              <path d="M60 45h3a4 4 0 0 1 0 8h-3" fill="none" stroke="#f3e6c8" strokeWidth={2.5} />
            </g>
          </svg>
        </button>
      </div>
      <p className="escola-texto">
        {quebrado ? "O lacre quebrou. A carta é sua." : "Toque no lacre para quebrar."}
      </p>
      {quebrado && (
        <button type="button" className="portao-botao" onClick={onDesdobrar}>
          <span className="portao-botao-titulo">Desdobrar a carta</span>
        </button>
      )}
    </section>
  );
}

function Carta({ nome, onAceitar }: { nome: string; onAceitar: () => void }) {
  return (
    <section className="carta-pergaminho escola-abre">
      <header className="carta-cabecalho">
        <div>
          <p className="carta-escola">Escola UniduneDev de Código e Encantamentos</p>
          <p className="carta-diretoria">Diretoria do Café de Estudos · desde 2026</p>
        </div>
        <span className="carta-brasao-cafe" aria-hidden="true">
          <svg viewBox="0 0 40 40" width={56} height={56}>
            <circle cx={20} cy={20} r={19} fill="#9b2d2a" />
            <path d="M12 17h14v7a6 6 0 0 1-6 6h-2a6 6 0 0 1-6-6z" fill="#f3e6c8" />
            <path d="M26 19h2a3 3 0 0 1 0 6h-2" fill="none" stroke="#f3e6c8" strokeWidth={2} />
          </svg>
        </span>
      </header>
      <p className="carta-ola">Olá, {nome},</p>
      <p>
        Temos o prazer de informar que há uma vaga reservada para você na <b>Turma de 2027</b> da
        Escola UniduneDev de Código e Encantamentos.
      </p>
      <p>
        Em 2026 você aprendeu que a magia daqui é de outro tipo: voltar no dia seguinte, abrir o
        terminal mesmo cansado, perguntar sem medo. As aulas recomeçam em 2 de janeiro, com café
        quente e a porta aberta.
      </p>
      <div className="carta-listas">
        <div>
          <p className="carta-lista-titulo">LISTA DE MATERIAIS</p>
          <ul>
            <li>uma xícara de café (ou chá, sem julgamentos)</li>
            <li>um terminal aberto</li>
            <li>paciência para o primeiro bug do ano</li>
            <li>coragem para o primeiro pull request</li>
          </ul>
        </div>
        <div>
          <p className="carta-lista-titulo">FEITIÇOS DO PRIMEIRO ANO</p>
          <ul>
            <li>
              <code>git commit</code>: guardar o que aprendeu
            </li>
            <li>
              <code>git push</code>: mostrar para o mundo
            </li>
            <li>
              <code>console.log</code>: perguntar ao código
            </li>
            <li>
              <code>--help</code>: o feitiço mais subestimado
            </li>
          </ul>
        </div>
      </div>
      <p>
        Ao aceitar, você promete estar pronto para as <strong>novidades e os desafios</strong> que
        vamos desenvolver juntos em 2027. Antes do juramento, a xícara vai ler a sua borra e
        escolher a sua casa.
      </p>
      <footer className="carta-rodape">
        <p className="carta-assinatura">
          Com carinho,
          <br />a Diretoria do Café
        </p>
        <button type="button" className="carta-aceitar" onClick={onAceitar}>
          Aceitar o convite
        </button>
      </footer>
    </section>
  );
}

function Xicara({ onRevelada }: { onRevelada: (f: EscolaFicha) => void }) {
  const [numeros, setNumeros] = useState<EscolaNumeros | null>(null);
  const [carregou, setCarregou] = useState(false);
  const [respostas, setRespostas] = useState<(EscolaCasa | null)[]>(
    PERGUNTAS_DA_XICARA.map(() => null),
  );
  const [sussurro, setSussurro] = useState<EscolaCasa | null>(null);
  const [revelando, setRevelando] = useState(false);
  const [erro, setErro] = useState("");
  useEffect(() => {
    let vivo = true;
    escola
      .lerBorra()
      .then((n) => vivo && setNumeros(n))
      .catch(() => undefined)
      .finally(() => vivo && setCarregou(true));
    return () => {
      vivo = false;
    };
  }, []);
  const rala = borraRala(numeros);
  const respondidas = respostas.filter((r): r is EscolaCasa => !!r);
  const falta = rala && respondidas.length < PERGUNTAS_DA_XICARA.length;
  const base: EscolaNumeros = numeros ?? {
    dias: 0,
    dias_completos: 0,
    aulas: 0,
    trilhas: 0,
    noite: 0,
    bolos: 0,
    comecou_do_zero: false,
  };
  const pontos = pontosDaLeitura(base, respondidas, sussurro);
  const maior = Math.max(1, ...Object.values(pontos));
  const falas = useMemo(() => falasDaXicara(numeros), [numeros]);
  const dados = numeros
    ? [
        [numeros.dias, "dias de estudo"],
        [numeros.dias_completos, "dias com a meta cheia"],
        [numeros.aulas, "aulas diferentes"],
        [numeros.bolos, "bolos do forno"],
      ]
    : [];
  const borra = useMemo(
    () =>
      Array.from({ length: 46 }, (_, i) => {
        const ang = i * 0.55;
        const raio = 8 + i * 2.3;
        return {
          x: raio * Math.cos(ang),
          y: raio * Math.sin(ang),
          r: 3 + (i % 4) * 1.6,
          cor: i % 3 ? "#1f120a" : "#7a5636",
        };
      }),
    [],
  );
  const revelar = async () => {
    if (falta) {
      setErro("Responda às perguntas da xícara primeiro.");
      return;
    }
    setRevelando(true);
    setErro("");
    try {
      onRevelada(await escola.escolherCasa(respondidas, sussurro));
    } catch {
      setErro("A xícara se distraiu. Tente de novo.");
      setRevelando(false);
    }
  };
  if (!carregou) return <Carregando texto="A xícara está esquentando…" />;
  return (
    <section className="xicara">
      <div className="xicara-lado">
        <svg
          className="xicara-svg"
          viewBox="0 0 440 340"
          role="img"
          aria-label="Xícara de café vista de cima, com a borra girando no fundo"
        >
          <defs>
            <clipPath id="clip-borra">
              <circle cx={0} cy={0} r={122} />
            </clipPath>
          </defs>
          <g fill="none" stroke="#f3e6c8" strokeWidth={5} strokeLinecap="round" opacity={0.7}>
            <path className="escola-vapor" d="M180 92 C168 72 196 62 184 40" />
            <path
              className="escola-vapor"
              d="M220 86 C208 62 236 54 224 28"
              style={{ animationDelay: "1s" }}
            />
            <path
              className="escola-vapor"
              d="M260 92 C248 72 276 62 264 40"
              style={{ animationDelay: "2s" }}
            />
          </g>
          <ellipse cx={220} cy={246} rx={206} ry={74} fill="#d9c8a3" />
          <ellipse cx={220} cy={240} rx={156} ry={50} fill="#c9b78e" />
          <path
            d="M352 176 C428 166 430 254 336 252"
            fill="none"
            stroke="#e6d5b0"
            strokeWidth={18}
          />
          <path d="M78 166 C82 250 138 296 220 296 C302 296 358 250 362 166 Z" fill="#f3e6c8" />
          <path d="M300 166 C302 236 270 284 220 294 C292 292 356 250 362 166 Z" fill="#e6d5b0" />
          <ellipse cx={220} cy={166} rx={142} ry={64} fill="#fbf3e2" />
          <ellipse cx={220} cy={168} rx={126} ry={54} fill="#3a2416" />
          <g transform="translate(220 168) scale(1 .43)">
            <g className="escola-gira" clipPath="url(#clip-borra)">
              <circle cx={0} cy={0} r={122} fill="#4a2e1f" />
              {borra.map((b, i) => (
                <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={b.cor} />
              ))}
            </g>
          </g>
          <ellipse cx={180} cy={150} rx={46} ry={12} fill="#fff" opacity={0.07} />
        </svg>
        {dados.length > 0 && (
          <div className="xicara-dados">
            {dados.map(([valor, rotulo], i) => (
              <span
                key={String(rotulo)}
                className="escola-aparece"
                style={{ animationDelay: `${0.4 + i * 1.1}s` }}
              >
                <b>{valor}</b> {rotulo}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="xicara-leitura">
        <p className="escola-kicker">A LEITURA DA BORRA</p>
        <h1 className="escola-titulo">A xícara está lendo você.</h1>
        <div className="xicara-falas" aria-live="polite">
          {falas.map((f, i) => (
            <p key={f} className="escola-aparece" style={{ animationDelay: `${0.4 + i * 1.1}s` }}>
              {f}
            </p>
          ))}
        </div>
        {rala && (
          <div className="xicara-perguntas">
            {PERGUNTAS_DA_XICARA.map((p, i) => (
              <fieldset key={p.pergunta} className="xicara-pergunta">
                <legend>{p.pergunta}</legend>
                <div>
                  {p.respostas.map((r) => (
                    <button
                      key={r.texto}
                      type="button"
                      aria-pressed={respostas[i] === r.casa}
                      className={`xicara-chip ${respostas[i] === r.casa ? "xicara-chip--ativo" : ""}`}
                      onClick={() =>
                        setRespostas((atual) => atual.map((v, j) => (j === i ? r.casa : v)))
                      }
                    >
                      {r.texto}
                    </button>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
        )}
        <div className="xicara-barras">
          {ORDEM_DAS_CASAS.map((id) => (
            <div key={id}>
              <span style={{ color: CASAS[id].texto }}>{CASAS[id].nome}</span>
              <span className="xicara-trilho">
                <span
                  className="escola-hesita"
                  style={
                    {
                      "--f": (pontos[id] / maior).toFixed(2),
                      "--a": ((id.length % 4) / 5 + 0.3).toFixed(2),
                      "--b": (((id.length + 2) % 4) / 5 + 0.2).toFixed(2),
                      background: CASAS[id].cor,
                    } as CSSProperties
                  }
                />
              </span>
            </div>
          ))}
        </div>
        <div
          className="escola-aparece xicara-sussurro"
          style={{ animationDelay: `${0.4 + falas.length * 1.1}s` }}
        >
          <p>Se quiser, sussurre para a xícara a casa que você prefere:</p>
          <div>
            <button
              type="button"
              aria-pressed={sussurro === null}
              className={`xicara-chip ${sussurro === null ? "xicara-chip--ativo" : ""}`}
              onClick={() => setSussurro(null)}
            >
              Deixa a borra decidir
            </button>
            {ORDEM_DAS_CASAS.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={sussurro === id}
                className={`xicara-chip ${sussurro === id ? "xicara-chip--ativo" : ""}`}
                onClick={() => setSussurro(id)}
              >
                <span
                  className="xicara-ponto"
                  style={{ background: CASAS[id].cor }}
                  aria-hidden="true"
                />
                {CASAS[id].curto}
              </button>
            ))}
          </div>
          {erro && (
            <p className="portao-erro" role="alert">
              {erro}
            </p>
          )}
          <button
            type="button"
            className="portao-botao"
            disabled={revelando}
            onClick={() => void revelar()}
          >
            <span className="portao-botao-titulo">
              {revelando && <LoaderCircle className="animate-spin" size={18} aria-hidden="true" />}{" "}
              Revelar a minha casa
            </span>
          </button>
          <p className="xicara-previa" aria-hidden="true">
            {falta
              ? ""
              : `A borra está pendendo para a ${CASAS[casaDosPontos(pontos, sussurro)].nome}…`}
          </p>
        </div>
      </div>
    </section>
  );
}

function Revelacao({
  casa,
  ficha,
  onJurar,
}: {
  casa: EscolaCasa;
  ficha: EscolaFicha;
  onJurar: () => void;
}) {
  const c = CASAS[casa];
  const lida = ficha.leitura ? casaDosPontos(ficha.leitura.pontos) : null;
  const ouviu = ficha.leitura?.sussurro && lida && lida !== casa;
  const particulas = Array.from({ length: 18 }, (_, i) => {
    const ang = (Math.PI * 2 * i) / 18;
    const dist = 150 + (i % 3) * 40;
    return {
      dx: Math.round(dist * Math.cos(ang)),
      dy: Math.round(dist * Math.sin(ang)),
      t: 6 + (i % 3) * 4,
      cor: i % 2 ? c.cor : "#f6dc9a",
    };
  });
  const numeros = ficha.leitura?.numeros;
  const motivos = [
    numeros && numeros.dias > 0 ? `${numeros.dias} dias de estudo no Café.` : null,
    numeros && numeros.aulas > 0 ? `${numeros.aulas} aulas diferentes.` : null,
    numeros && numeros.dias_completos > 0
      ? `${numeros.dias_completos} dias com a meta cheia.`
      : null,
    ficha.leitura && ficha.leitura.respostas.length > 0 ? "As suas respostas para a xícara." : null,
  ].filter(Boolean) as string[];
  return (
    <section className="revelacao">
      <div
        className="revelacao-aura escola-aura"
        style={{ background: `radial-gradient(circle at 30% 45%, ${c.aura} 0%, transparent 50%)` }}
      />
      <div className="revelacao-brasao">
        {particulas.map((p, i) => (
          <span
            key={i}
            className="escola-explode"
            style={
              {
                "--dx": `${p.dx}px`,
                "--dy": `${p.dy}px`,
                width: p.t,
                height: p.t,
                background: p.cor,
              } as CSSProperties
            }
          />
        ))}
        <div className="escola-revela">
          <Brasao
            casa={casa}
            largura={260}
            rotulo={`Brasão da ${c.nome}`}
            className="escola-pulsa"
          />
        </div>
      </div>
      <div className="revelacao-texto escola-aparece" style={{ animationDelay: "1.2s" }}>
        <p className="escola-kicker">A BORRA DECIDIU</p>
        <h1 className="revelacao-nome" style={{ color: c.texto }}>
          {c.nome}
        </h1>
        <p className="revelacao-lema">“{c.lema}”</p>
        <p className="escola-texto">{c.traco}</p>
        {motivos.length > 0 && (
          <>
            <p className="revelacao-subtitulo">O QUE A BORRA VIU EM VOCÊ</p>
            <ul>
              {motivos.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </>
        )}
        {ouviu && (
          <p className="revelacao-sussurro">
            A borra queria {CASAS[lida].nome}, mas ouviu o seu pedido.
          </p>
        )}
        <button type="button" className="portao-botao" onClick={onJurar}>
          <span className="portao-botao-titulo">
            Fazer o juramento pela {c.nome} <ArrowRight size={18} aria-hidden="true" />
          </span>
        </button>
      </div>
    </section>
  );
}

function Juramento({
  nome,
  ficha,
  onJurou,
}: {
  nome: string;
  ficha: EscolaFicha;
  onJurou: (f: EscolaFicha) => void;
}) {
  const [trilha, setTrilha] = useState(metaDe(ficha.trilha)?.id ?? "base");
  const meta = metaDe(trilha) ?? METAS[0]!;
  const [texto, setTexto] = useState(ficha.juramento ?? "");
  const [publico, setPublico] = useState(ficha.juramento_publico);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const casa = CASAS[ficha.casa ?? "deploy"];
  const jurar = async () => {
    if (texto.trim().length < 3) {
      setErro("Escreva o seu juramento (pelo menos 3 letras).");
      return;
    }
    setSalvando(true);
    setErro("");
    try {
      onJurou(await escola.jurar(texto.trim(), trilha, publico));
    } catch {
      setErro("O juramento não foi guardado. Tente de novo.");
      setSalvando(false);
    }
  };
  return (
    <section className="juramento">
      <div className="juramento-form">
        <p className="escola-kicker">O JURAMENTO · {casa.nome.toUpperCase()}</p>
        <h1 className="escola-titulo">Qual vai ser a sua meta em 2027?</h1>
        <p className="escola-texto juramento-intro">
          Não é escolher uma área: é escolher o que você quer conseguir fazer até o fim do ano. São
          as metas que a UniduneDev recomenda para 2027.
        </p>
        <div className="juramento-trilhas" role="group" aria-label="Metas de 2027">
          {METAS.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={trilha === m.id}
              className={`xicara-chip ${trilha === m.id ? "xicara-chip--ativo" : ""}`}
              onClick={() => setTrilha(m.id)}
            >
              <span aria-hidden="true">{m.emoji}</span> {m.nome}
            </button>
          ))}
        </div>
        <div className="juramento-meta" aria-live="polite">
          <p className="juramento-meta-texto">
            <b>{meta.texto}</b> {meta.porque}
          </p>
          <p className="juramento-meta-cafe">
            <span>No Café:</span>
            {meta.cafe.map(([id, nomeNoCafe]) => (
              <a key={id} href={`${ESTUDOS_URL}/${id}`} target="_blank" rel="noreferrer">
                {nomeNoCafe}
              </a>
            ))}
          </p>
        </div>
        <label htmlFor="juramento" className="juramento-rotulo">
          Eu, {nome}, prometo que em 2027…
        </label>
        <textarea
          id="juramento"
          maxLength={120}
          rows={3}
          value={texto}
          aria-describedby="juramento-ajuda juramento-erro"
          onChange={(e) => {
            setTexto(e.target.value);
            setErro("");
          }}
        />
        <p id="juramento-ajuda" className="juramento-ajuda">
          <span>Até 120 letras. Ela vira a sua frase mágica.</span>
          <span>{texto.length}/120</span>
        </p>
        <button
          type="button"
          className="juramento-chave"
          aria-pressed={publico}
          onClick={() => setPublico((p) => !p)}
        >
          <span
            className={`juramento-chave-trilho ${publico ? "juramento-chave-trilho--on" : ""}`}
            aria-hidden="true"
          >
            <span />
          </span>
          Mostrar a minha promessa no Livro da Turma
        </button>
        <p className="juramento-ajuda">
          Começa desligado: a promessa é sua, e só a turma vê se você quiser.
        </p>
        <p id="juramento-erro" className="portao-erro" role="alert" aria-live="polite">
          {erro}
        </p>
        <button
          type="button"
          className="portao-botao"
          disabled={salvando}
          onClick={() => void jurar()}
        >
          <span className="portao-botao-titulo">
            {salvando ? (
              <LoaderCircle className="animate-spin" size={18} aria-hidden="true" />
            ) : (
              <Star size={18} aria-hidden="true" />
            )}{" "}
            Fazer o juramento
          </span>
        </button>
      </div>
      <aside className="juramento-previa" aria-label="Como a frase vai aparecer">
        <p className="escola-kicker">ASSIM ELA VAI BRILHAR</p>
        <p className="juramento-frase escola-brilho">
          “{texto.trim() || "vou estudar um pouco todo dia, mesmo nos dias difíceis."}”
        </p>
        <p className="escola-texto">
          Meta: <b>{meta.nome}</b> · <b style={{ color: casa.texto }}>{casa.nome}</b>. A estrela
          fica no mapa, perto da sua meta.
        </p>
      </aside>
    </section>
  );
}

// O mapa das metas: estações na ordem do caminho, da base até a vaga.
const ESTACOES: [string, number, number][] = [
  ["base", 90, 612],
  ["arquiteto", 230, 548],
  ["seguranca", 250, 420],
  ["ia", 400, 360],
  ["legado", 470, 250],
  ["produto", 600, 232],
  ["vaga", 680, 118],
];
const NOME_NO_MAPA = (id: string) => METAS.find((m) => m.id === id)?.curto ?? id;

function Estrela({ ficha }: { ficha: EscolaFicha }) {
  const navigate = useNavigate();
  const trilha = metaDe(ficha.trilha)?.id ?? "base";
  const [, x, y] = ESTACOES.find((e) => e[0] === trilha) ?? ESTACOES[3]!;
  const caminho = ESTACOES.reduce((d, [, ex, ey], i) => {
    if (!i) return `M${ex} ${ey}`;
    const pts = ESTACOES.map((e) => [e[1], e[2]] as const);
    const a = pts[i - 2] ?? pts[i - 1]!;
    const b = pts[i - 1]!;
    const e = pts[i + 1] ?? [ex, ey];
    const c1 = [Math.round(b[0] + (ex - a[0]) / 6), Math.round(b[1] + (ey - a[1]) / 6)];
    const c2 = [Math.round(ex - (e[0] - b[0]) / 6), Math.round(ey - (e[1] - b[1]) / 6)];
    return `${d} C${c1.join(" ")}, ${c2.join(" ")}, ${ex} ${ey}`;
  }, "");
  const esquerda = x > 470;
  const casa = CASAS[ficha.casa ?? "deploy"];
  return (
    <section className="estrela">
      <div
        className="estrela-mapa"
        role="img"
        aria-label={`Mapa das metas com a sua estrela perto de ${metaDe(trilha)?.nome}`}
      >
        <svg viewBox="0 0 840 690" aria-hidden="true">
          <path
            d={caminho}
            fill="none"
            stroke="#3b4270"
            strokeWidth={5}
            strokeLinecap="round"
            strokeDasharray="2 13"
          />
          {ESTACOES.map(([id, ex, ey]) => (
            <g key={id}>
              <circle
                cx={ex}
                cy={ey}
                r={9}
                fill={id === trilha ? "#e8c26a" : "#5b6399"}
                stroke="#0e1226"
                strokeWidth={3}
              />
              <text
                x={ex + 16}
                y={ey + 5}
                fill={id === trilha ? "#f6dc9a" : "#b9b2d6"}
                fontSize={15}
                fontWeight={500}
              >
                {NOME_NO_MAPA(id)}
              </text>
            </g>
          ))}
        </svg>
        <div
          className="estrela-balao escola-sobe"
          style={{
            left: `${((esquerda ? x - 350 : x + 34) / 840) * 100}%`,
            top: `${((y > 520 ? y - 150 : y + 30) / 690) * 100}%`,
          }}
        >
          <Star size={30} fill="#f6dc9a" color="#f6dc9a" aria-hidden="true" />
          <p>“{ficha.juramento}”</p>
        </div>
      </div>
      <aside className="estrela-lado">
        <p className="escola-kicker">JURAMENTO FEITO</p>
        <h1 className="escola-titulo">Sua frase mágica ficou no mapa.</h1>
        <p className="escola-texto">
          Cada dia de estudo alimenta o bolo e acende um pouco mais a sua estrela. Se você sumir,
          ela fica fraquinha, sem bronca nenhuma: é só um convite para voltar.
        </p>
        <div className="estrela-casa">
          <Brasao casa={ficha.casa ?? "deploy"} largura={44} />
          <span>
            <b style={{ color: casa.texto }}>{casa.nome}</b>
            <br />
            Turma de 2027
          </span>
        </div>
        <button
          type="button"
          className="portao-botao"
          onClick={() => void navigate({ to: "/jornada", hash: "escola" })}
        >
          <span className="portao-botao-titulo">
            Entrar no castelo <ArrowRight size={18} aria-hidden="true" />
          </span>
        </button>
      </aside>
    </section>
  );
}
