import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Download, Github, Sparkles } from "lucide-react";

import { LacoDoBaile } from "@/components/presente-do-baile";
import { CAMINHO_DO_BAILE, marcarRetratoDoBaileAberto, retratoDoBaileJaAberto } from "@/lib/baile";
import { cliente, entrarComGithub, useConta } from "../conta/conta";
import "./pagina.css";

type Convite = { github: string; nome: string; frase: string };
type Estado =
  | { fase: "carregando" | "sem-sessao" | "sem-retrato" | "erro" }
  | { fase: "carta"; convite: Convite };

async function pedir(acao: "convite" | "retrato", signal: AbortSignal) {
  const supabase = await cliente();
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return new Response(null, { status: 401 });
  return fetch(`/api/baile/${acao}`, {
    cache: "no-store",
    headers: { Authorization: `Bearer ${token}` },
    signal,
  });
}

function VoltarAoCafe() {
  return (
    <a href="/#meu-cantinho" className="baile-voltar">
      <ArrowLeft size={16} aria-hidden="true" /> Voltar ao Café
    </a>
  );
}

function EntrarNoBaile() {
  const [entrando, setEntrando] = useState(false);
  const [erro, setErro] = useState("");
  async function entrar() {
    setEntrando(true);
    setErro("");
    try {
      await entrarComGithub(CAMINHO_DO_BAILE);
    } catch {
      setEntrando(false);
      setErro("Não deu para abrir o login agora. Tente de novo.");
    }
  }
  return (
    <section className="baile-carta">
      <LacoDoBaile />
      <h1>Baile da Escola</h1>
      <p>Entre com o GitHub pra resgatar o seu retrato de Ano Novo.</p>
      <button
        className="baile-acao"
        type="button"
        disabled={entrando}
        onClick={() => void entrar()}
      >
        <Github size={18} aria-hidden="true" />{" "}
        {entrando ? "Abrindo o GitHub…" : "Entrar com GitHub"}
      </button>
      {erro && <p role="alert">{erro}</p>}
      <VoltarAoCafe />
    </section>
  );
}

function ConviteDaConta({ github }: { github: string }) {
  const [estado, setEstado] = useState<Estado>({ fase: "carregando" });
  const [tentativa, setTentativa] = useState(0);
  const [revelando, setRevelando] = useState(false);
  const [erro, setErro] = useState("");
  const [foto, setFoto] = useState<{ url: string; arquivo: string } | null>(null);
  const pedido = useRef<{ abort: AbortController | null; url: string | null }>({
    abort: null,
    url: null,
  });
  const tituloDaFoto = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const abort = new AbortController();
    void pedir("convite", abort.signal)
      .then(async (resposta) => {
        if (abort.signal.aborted) return;
        if (resposta.status === 401) {
          setEstado({ fase: "sem-sessao" });
          return;
        }
        if (resposta.status === 404) {
          setEstado({ fase: "sem-retrato" });
          return;
        }
        if (!resposta.ok) throw new Error("Convite indisponível.");
        const convite = (await resposta.json()) as Convite;
        if (!abort.signal.aborted) setEstado({ fase: "carta", convite });
      })
      .catch(() => {
        if (!abort.signal.aborted) setEstado({ fase: "erro" });
      });
    return () => abort.abort();
  }, [tentativa]);

  useEffect(() => {
    const atual = pedido.current;
    return () => {
      atual.abort?.abort();
      if (atual.url) URL.revokeObjectURL(atual.url);
    };
  }, []);

  useEffect(() => {
    if (foto) tituloDaFoto.current?.focus();
  }, [foto]);

  function revelar(convite: Convite) {
    if (pedido.current.abort) return;
    const abort = new AbortController();
    pedido.current.abort = abort;
    setRevelando(true);
    setErro("");
    void pedir("retrato", abort.signal)
      .then(async (resposta) => {
        if (resposta.status === 401)
          throw new Error("Sua sessão passou do tempo. Entre com o GitHub de novo.");
        if (resposta.status === 404)
          throw new Error("Seu convite está pronto. O retrato ainda está chegando.");
        if (!resposta.ok) throw new Error("Não deu para carregar o retrato. Tente de novo.");
        const imagem = await resposta.blob();
        if (abort.signal.aborted) return;
        if (imagem.type !== "image/png" || !imagem.size)
          throw new Error("O retrato não carregou por inteiro. Tente de novo.");
        const url = URL.createObjectURL(imagem);
        pedido.current.url = url;
        const arquivo = resposta.headers
          .get("Content-Disposition")
          ?.match(/filename="([a-z0-9-]+\.png)"/i)?.[1];
        setFoto({ url, arquivo: arquivo ?? "unidunedev-baile-2027.png" });
        marcarRetratoDoBaileAberto(convite.github);
      })
      .catch((falha: unknown) => {
        if (!abort.signal.aborted)
          setErro(falha instanceof Error ? falha.message : "Não deu para carregar o retrato.");
      })
      .finally(() => {
        if (abort.signal.aborted) return;
        pedido.current.abort = null;
        setRevelando(false);
      });
  }

  if (estado.fase === "sem-sessao") return <EntrarNoBaile />;

  if (estado.fase !== "carta") {
    return (
      <section className="baile-carta">
        <LacoDoBaile />
        <h1>Baile da Escola</h1>
        {estado.fase === "carregando" && <p role="status">Procurando o seu convite…</p>}
        {estado.fase === "sem-retrato" && (
          <p>Ainda não há um retrato do Baile vinculado à conta @{github}.</p>
        )}
        {estado.fase === "erro" && (
          <>
            <p role="alert">Não deu para abrir o convite agora.</p>
            <button
              className="baile-acao"
              type="button"
              onClick={() => {
                setEstado({ fase: "carregando" });
                setTentativa((valor) => valor + 1);
              }}
            >
              Tentar de novo
            </button>
          </>
        )}
        <VoltarAoCafe />
      </section>
    );
  }

  const { convite } = estado;
  if (foto) {
    return (
      <section className="baile-revelado" aria-labelledby="baile-retrato-titulo">
        <figure className="baile-retrato">
          <img
            src={foto.url}
            alt={`${convite.nome} com traje de gala no Baile da Escola`}
            width={1086}
            height={1448}
          />
          <figcaption>{convite.nome} · Baile da Escola 2027</figcaption>
        </figure>
        <div className="baile-carta baile-carta--retrato">
          <h1 ref={tituloDaFoto} tabIndex={-1} id="baile-retrato-titulo">
            Seu retrato do Baile
          </h1>
          <blockquote>{convite.frase}</blockquote>
          <a className="baile-acao" href={foto.url} download={foto.arquivo}>
            <Download size={18} aria-hidden="true" /> Baixar meu retrato
          </a>
          <p>Se quiser, manda o seu no grupo da Unidunedev. Quero ver a turma de gala!</p>
          <VoltarAoCafe />
        </div>
      </section>
    );
  }

  return (
    <section className="baile-carta">
      <LacoDoBaile />
      <h1>{convite.nome}, tem um presente pra você</h1>
      <blockquote>{convite.frase}</blockquote>
      <button
        className="baile-acao"
        type="button"
        disabled={revelando}
        onClick={() => revelar(convite)}
      >
        <Sparkles size={17} aria-hidden="true" />
        {revelando
          ? "Abrindo o presente…"
          : retratoDoBaileJaAberto(convite.github)
            ? "Ver meu retrato"
            : "Revelar meu retrato"}
      </button>
      {erro && <p role="alert">{erro}</p>}
      <VoltarAoCafe />
    </section>
  );
}

export function PaginaBaile() {
  const conta = useConta();
  return (
    <main className="baile-pagina">
      <header className="baile-escola">Escola UniduneDev · 2027</header>
      {conta.fase === "dentro" ? (
        <ConviteDaConta key={conta.conta.id} github={conta.conta.github} />
      ) : conta.fase === "carregando" ? (
        <section className="baile-carta">
          <h1>Baile da Escola</h1>
          <p role="status">Conferindo seu login…</p>
        </section>
      ) : conta.fase === "indisponivel" ? (
        <section className="baile-carta">
          <h1>Baile da Escola</h1>
          <p>O login está indisponível agora. Tente mais tarde.</p>
          <VoltarAoCafe />
        </section>
      ) : (
        <EntrarNoBaile />
      )}
    </main>
  );
}
