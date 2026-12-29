import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, LoaderCircle } from "lucide-react";

import { escola, useFicha } from "@/escola/api";
import {
  AVATARZINHOS,
  Avatarzinho,
  CATEGORIAS_DO_AVATARZINHO,
  avatarzinhoDoAvatar,
  categoriaDoAvatarzinho,
} from "@/escola/avatarzinhos";
import {
  AvisoDeErro,
  Carregando,
  Palco,
  PrecisaEntrar,
  avatarDoOnboarding,
  nomeDe,
  rostoDe,
} from "@/escola/comum";
import { useConta } from "@/lib/conta/conta";
import { pageHead } from "@/lib/community";

export const Route = createFileRoute("/avatarzinho")({
  head: () =>
    pageHead("O seu avatarzinho", "Escolha como a turma vai te ver na Praça da Escola UniduneDev."),
  component: PaginaAvatarzinho,
});

function PaginaAvatarzinho() {
  const estado = useFicha();
  return (
    <Palco className="escola-palco--avatarzinho" rotulo="Escolha do avatarzinho">
      {estado.fase === "fora" || estado.fase === "indisponivel" ? (
        <PrecisaEntrar
          titulo="O avatarzinho fica no seu perfil"
          texto="Entre com o GitHub para escolher o seu avatarzinho. Ele vai com você para a Praça."
        />
      ) : estado.fase === "erro" ? (
        <AvisoDeErro mensagem={estado.mensagem} />
      ) : estado.fase === "carregando" ? (
        <Carregando />
      ) : (
        <Escolha github={estado.ficha.github} atual={estado.ficha.avatarzinho} />
      )}
    </Palco>
  );
}

function Escolha({ github, atual }: { github: string; atual: string | null }) {
  const conta = useConta();
  const navigate = useNavigate();
  const avatarDaMatricula = avatarDoOnboarding(github);
  const sugerido = avatarzinhoDoAvatar(avatarDaMatricula);
  const rosto = avatarDaMatricula ?? rostoDe(github);
  const nome = nomeDe(github, conta.fase === "dentro" ? conta.conta.nome : undefined);
  const [escolhido, setEscolhido] = useState<string>(atual ?? sugerido ?? "turma-01");
  const [categoria, setCategoria] = useState<string>(
    categoriaDoAvatarzinho(atual ?? sugerido ?? "feminino-01"),
  );
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  // Só as categorias que já têm imagem; o sugerido entra mesmo sem imagem (provisório).
  const porCategoria = useMemo(() => {
    const mapa = new Map<string, string[]>();
    for (const id of Object.keys(AVATARZINHOS).sort()) {
      const cat = categoriaDoAvatarzinho(id);
      mapa.set(cat, [...(mapa.get(cat) ?? []), id]);
    }
    return mapa;
  }, []);
  const categorias = CATEGORIAS_DO_AVATARZINHO.filter((c) => porCategoria.has(c.id));
  const opcoes = porCategoria.get(categoria) ?? [];
  const semImagens = Object.keys(AVATARZINHOS).length === 0;

  const salvar = async () => {
    setSalvando(true);
    setErro("");
    try {
      await escola.salvarAvatarzinho(escolhido);
      void navigate({ to: "/la-fora" });
    } catch {
      setErro("Não deu para guardar agora. Tente de novo em um instante.");
      setSalvando(false);
    }
  };

  return (
    <div className="avz">
      <section className="avz-vitrine" aria-label="Prévia do seu avatarzinho">
        <p className="escola-kicker">O SEU AVATARZINHO</p>
        <h1 className="escola-titulo">É assim que a turma vai te ver.</h1>
        <div className="avz-pedestal">
          <Avatarzinho id={escolhido} rosto={rosto} altura={360} className="escola-respira" />
          <span className="avz-cracha">{nome}</span>
        </div>
        <p className="avz-nota">A cor da sua casa aparece no chão depois que a xícara escolher.</p>
      </section>
      <section className="avz-opcoes" aria-labelledby="avz-titulo">
        <h2 id="avz-titulo" className="escola-subtitulo">
          {semImagens
            ? "Quase lá"
            : sugerido
              ? "Começamos pelo rosto que você escolheu na matrícula"
              : "Escolha o seu"}
        </h2>
        {semImagens ? (
          <p className="avz-aviso">
            Os avatarzinhos desenhados estão chegando. Por enquanto, o seu aparece com o rosto da
            matrícula, e troca sozinho quando a imagem dele entrar no castelo.
          </p>
        ) : (
          <>
            <div className="avz-abas" role="tablist" aria-label="Categorias">
              {categorias.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={categoria === c.id}
                  className={`avz-aba ${categoria === c.id ? "avz-aba--ativa" : ""}`}
                  onClick={() => setCategoria(c.id)}
                >
                  {c.nome}
                </button>
              ))}
            </div>
            <div className="avz-grade">
              {opcoes.map((id) => (
                <button
                  key={id}
                  type="button"
                  className={`avz-opcao ${escolhido === id ? "avz-opcao--ativa" : ""}`}
                  aria-pressed={escolhido === id}
                  aria-label={`Avatarzinho ${id}${id === sugerido ? " (combina com o seu rosto)" : ""}`}
                  onClick={() => setEscolhido(id)}
                >
                  <Avatarzinho id={id} altura={132} />
                  {id === sugerido && <span className="avz-selo">o seu rosto</span>}
                  {escolhido === id && <Check className="avz-check" size={18} aria-hidden="true" />}
                </button>
              ))}
            </div>
          </>
        )}
        {erro && (
          <p className="portao-erro" role="alert">
            {erro}
          </p>
        )}
        <button
          type="button"
          className="portao-botao avz-pronto"
          disabled={salvando}
          onClick={() => void salvar()}
        >
          <span className="portao-botao-titulo">
            {salvando ? (
              <LoaderCircle className="animate-spin" size={18} aria-hidden="true" />
            ) : null}{" "}
            Pronto, ir até o castelo <ArrowRight size={18} aria-hidden="true" />
          </span>
        </button>
      </section>
    </div>
  );
}
