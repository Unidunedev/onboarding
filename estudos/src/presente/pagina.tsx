import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Download, Github, RotateCcw, Sparkles } from "lucide-react";

import { idDoPresente, marcarPresenteAberto, presenteJaAberto, presenteNoAr } from "@/lib/presente";
import { entrarComGithub, loginConfigurado, useConta } from "../conta/conta";
import { CaixaDePresente } from "./caixa";
import {
  buscarMeuAno,
  buscarPresente,
  buscarRetrato,
  frasesDoAno,
  type MeuAno,
  type Presente,
} from "./dados";
import { baixarArquivo, emoldurarRetrato, nomeDeArquivo } from "./moldura";

type Etapa = "caixa" | "carta" | "abrindo" | "revelado";

const ILUSTRACAO = "/presente/comunidade-2026.jpg";
const FRASE_RESERVA =
  "Dias ruins passam. Bugs se resolvem. Você continua. Em 2027, que a gente caminhe sem medo, porque ninguém aqui caminha sozinho.";

function prefereMenosMovimento() {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

function primeiroNome(nome: string) {
  return nome.trim().split(/\s+/)[0] ?? "";
}

export function PaginaPresente() {
  const conta = useConta();
  const logado = conta.fase === "dentro";
  const [presente, setPresente] = useState<Presente | null>(null);
  const [ano, setAno] = useState<MeuAno | null>(null);
  const [etapa, setEtapa] = useState<Etapa>("caixa");
  const [retrato, setRetrato] = useState<{ blob: Blob; url: string } | null>(null);
  const [retratoFalhou, setRetratoFalhou] = useState(false);
  const [baixando, setBaixando] = useState(false);
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const [pedindoLogin, setPedindoLogin] = useState(false);
  const [entrando, setEntrando] = useState(false);
  const [erroLogin, setErroLogin] = useState("");
  // Quem não entrou é convidado a entrar antes de abrir: é o login que libera o retrato.
  const podeEntrar = !logado && loginConfigurado && conta.fase !== "carregando";

  function abrirCaixa() {
    if (podeEntrar && !pedindoLogin) {
      setPedindoLogin(true);
      return;
    }
    setEtapa("carta");
  }

  async function entrar() {
    setErroLogin("");
    setEntrando(true);
    try {
      await entrarComGithub();
    } catch {
      setEntrando(false);
      setErroLogin("Não deu para falar com o GitHub agora. Tente de novo em instantes.");
    }
  }

  const idDaConta = () => idDoPresente(conta.fase === "dentro" ? conta.conta.github : null);

  // O que o servidor reservou para esta pessoa.
  useEffect(() => {
    if (conta.fase === "carregando") return;
    let ativo = true;
    buscarPresente(logado)
      .then((p) => {
        if (!ativo) return;
        setPresente(p);
        // Quem já abriu volta direto para o presente (a carta continua a um clique).
        if (p.fase === "aberto" && presenteJaAberto(idDaConta())) setEtapa("revelado");
      })
      .catch(() => {
        if (!ativo) return;
        setPresente({
          fase: "aberto",
          logado,
          nome: logado ? primeiroNome(conta.conta.nome) : null,
          frase: FRASE_RESERVA,
          retrato: false,
          desde: null,
        });
      });
    if (logado) void buscarMeuAno().then((a) => ativo && setAno(a));
    return () => {
      ativo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conta.fase]);

  // O retrato chega por trás, enquanto a pessoa lê a carta.
  useEffect(() => {
    if (presente?.fase !== "aberto" || !presente.retrato) return;
    let url: string | null = null;
    let ativo = true;
    void buscarRetrato().then((blob) => {
      if (!ativo) return;
      if (!blob) {
        setRetratoFalhou(true);
        return;
      }
      url = URL.createObjectURL(blob);
      setRetrato({ blob, url });
    });
    return () => {
      ativo = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [presente]);

  useEffect(() => {
    if (etapa === "carta" || etapa === "revelado") tituloRef.current?.focus();
  }, [etapa]);

  // Aberto uma vez, o cartão dos cantinhos para de pular.
  useEffect(() => {
    if (etapa === "revelado") marcarPresenteAberto(idDaConta());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [etapa]);

  function revelar() {
    if (prefereMenosMovimento()) {
      setEtapa("revelado");
      return;
    }
    setEtapa("abrindo");
    window.setTimeout(() => setEtapa("revelado"), 1500);
  }

  async function baixarRetrato(nome: string) {
    if (!retrato) return;
    setBaixando(true);
    try {
      const pronto = await emoldurarRetrato(retrato.blob, nome);
      baixarArquivo(pronto, nomeDeArquivo(nome));
    } finally {
      setBaixando(false);
    }
  }

  if (!presenteNoAr() || presente?.fase === "encerrado") {
    return (
      <main className="pr-pagina">
        <section className="pr-palco">
          <p className="pr-eyebrow">FIM DE ANO NA UNIDUNEDEV</p>
          <h1 className="pr-titulo">O presente de 2026 já foi entregue.</h1>
          <p className="pr-texto">
            Feliz 2027! Que este ano seja de coragem, paciência e companhia. 💛
          </p>
          <Link to="/" className="pr-botao pr-botao--claro">
            <ArrowLeft size={16} aria-hidden="true" /> Voltar ao Café
          </Link>
        </section>
      </main>
    );
  }

  const aberto = presente?.fase === "aberto" ? presente : null;
  const nome =
    aberto?.nome || (conta.fase === "dentro" ? primeiroNome(conta.conta.nome) : "") || "";
  const comRetrato = Boolean(aberto?.retrato) && !retratoFalhou;
  const agradecimento =
    (nome ? `${nome}, obrigado` : "Obrigado") +
    " pelo esforço e por fazer parte do que construímos juntos na Unidunedev neste ano. Que em 2027 a gente tenha coragem pra começar, paciência pra aprender e companhia pra continuar. 💛";
  const resumo = frasesDoAno(ano, aberto?.desde ?? null);

  return (
    <main className="pr-pagina" data-etapa={etapa}>
      <div className="pr-luzes" aria-hidden="true" />

      {(etapa === "caixa" || etapa === "abrindo") && (
        <section className="pr-palco" aria-live="polite">
          <p className="pr-eyebrow">FIM DE ANO NA UNIDUNEDEV</p>
          <h1 className="pr-titulo">Tem um presente pra você ☕</h1>
          <p className="pr-texto">
            {etapa === "abrindo"
              ? "Abrindo…"
              : nome
                ? `Oi, ${nome}! Toque no presente para abrir.`
                : "Toque no presente para abrir."}
          </p>
          <button
            type="button"
            className="pr-abrir"
            onClick={abrirCaixa}
            disabled={etapa === "abrindo" || !aberto}
            aria-label="Abrir o presente"
          >
            <CaixaDePresente abrindo={etapa === "abrindo"} />
          </button>
          {etapa === "caixa" && podeEntrar && !pedindoLogin && (
            <p className="pr-convite">
              Tem conta no GitHub?{" "}
              <button type="button" className="pr-link" onClick={() => void entrar()}>
                <Github size={14} aria-hidden="true" /> Entre
              </button>{" "}
              e veja se tem algo com o seu nome.
            </p>
          )}
          {etapa === "caixa" && podeEntrar && pedindoLogin && (
            <div className="pr-login" role="group" aria-labelledby="pr-login-titulo">
              <p id="pr-login-titulo" className="pr-login-titulo">
                Entre com o seu GitHub antes de abrir
              </p>
              <p className="pr-login-texto">
                Assim a gente descobre se tem um retrato com o seu nome aqui dentro. Sem senha
                nenhuma: quem confirma que é você é o GitHub.
              </p>
              <div className="pr-login-botoes">
                <button
                  type="button"
                  className="pr-botao"
                  onClick={() => void entrar()}
                  disabled={entrando}
                >
                  <Github size={18} aria-hidden="true" />
                  {entrando ? "Indo pro GitHub…" : "Entrar com GitHub"}
                </button>
                <button
                  type="button"
                  className="pr-botao pr-botao--claro"
                  onClick={() => setEtapa("carta")}
                >
                  Abrir sem entrar
                </button>
              </div>
              <p className="pr-login-erro" aria-live="polite">
                {erroLogin}
              </p>
            </div>
          )}
        </section>
      )}

      {etapa === "carta" && (
        <section className="pr-carta" aria-labelledby="pr-carta-titulo">
          <p className="pr-eyebrow">UMA CARTA PRA VOCÊ</p>
          <h1 id="pr-carta-titulo" className="pr-titulo" tabIndex={-1} ref={tituloRef}>
            Foi bom ter você por aqui ☕
          </h1>
          <p className="pr-carta-texto">{agradecimento}</p>

          {logado && (
            <div className="pr-ano">
              <p className="pr-ano-titulo">O seu 2026 por aqui</p>
              {resumo.length > 0 ? (
                <ul>
                  {resumo.map((frase) => (
                    <li key={frase}>{frase}</li>
                  ))}
                </ul>
              ) : (
                <p className="pr-ano-vazio">
                  O seu 2026 aqui foi de chegada. E chegar já é um começo.
                </p>
              )}
            </div>
          )}

          <button type="button" className="pr-botao" onClick={revelar}>
            <Sparkles size={16} aria-hidden="true" /> Revelar meu presente
          </button>
        </section>
      )}

      {etapa === "revelado" && aberto && (
        <section className="pr-revelado" aria-labelledby="pr-revelado-titulo">
          <span className="pr-confetes pr-confetes--chuva" aria-hidden="true">
            {Array.from({ length: 22 }, (_, i) => (
              <i key={i} style={{ "--i": i } as React.CSSProperties} />
            ))}
          </span>

          <figure className={"pr-polaroid" + (comRetrato ? "" : " pr-polaroid--larga")}>
            <span className="pr-fita" aria-hidden="true" />
            {comRetrato ? (
              retrato ? (
                <img src={retrato.url} alt={`Retrato em anime de ${nome}`} />
              ) : (
                <span className="pr-polaroid-carregando">Revelando o seu retrato…</span>
              )
            ) : (
              <img
                src={ILUSTRACAO}
                alt="A turma da Unidunedev reunida em anime, com café e luzes de Natal"
              />
            )}
            <figcaption>
              <strong>{comRetrato ? nome : "A nossa comunidade"}</strong>
              <span>Unidunedev · 2026</span>
            </figcaption>
          </figure>

          <div className="pr-recado">
            <p className="pr-eyebrow">PARA 2027</p>
            <h1 id="pr-revelado-titulo" className="pr-frase" tabIndex={-1} ref={tituloRef}>
              “{aberto.frase}”
            </h1>
            <p className="pr-texto">
              {comRetrato
                ? "Esse retrato é seu. Baixe e mande no grupo da Unidunedev: a gente quer ver todo mundo junto. 💛"
                : "Essa mesa é de todo mundo que passou por aqui neste ano, inclusive de você. Baixe e guarde de lembrança. 💛"}
            </p>
            <div className="pr-acoes">
              {comRetrato ? (
                <button
                  type="button"
                  className="pr-botao"
                  onClick={() => void baixarRetrato(nome)}
                  disabled={!retrato || baixando}
                >
                  <Download size={16} aria-hidden="true" />{" "}
                  {baixando ? "Preparando…" : "Baixar meu retrato"}
                </button>
              ) : (
                <a className="pr-botao" href={ILUSTRACAO} download="unidunedev-comunidade-2026.jpg">
                  <Download size={16} aria-hidden="true" /> Baixar a ilustração
                </a>
              )}
              <button type="button" className="pr-botao pr-botao--claro" onClick={abrirCaixa}>
                <RotateCcw size={16} aria-hidden="true" /> Ler a carta de novo
              </button>
            </div>
            {!logado && loginConfigurado && (
              <p className="pr-convite">
                Tem conta no GitHub?{" "}
                <button type="button" className="pr-link" onClick={() => void entrarComGithub()}>
                  <Github size={14} aria-hidden="true" /> Entre
                </button>{" "}
                e veja se tem algo com o seu nome.
              </p>
            )}
            <Link to="/" className="pr-voltar">
              <ArrowLeft size={14} aria-hidden="true" /> Voltar ao Café
            </Link>
          </div>
        </section>
      )}
    </main>
  );
}
