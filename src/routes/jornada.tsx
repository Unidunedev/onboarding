import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Coffee } from "lucide-react";

import {
  AjudaMutua,
  Carimbos,
  MesaAgora,
  NaoEstaSozinho,
  Passaporte,
  ProximoPasso,
  Turma,
} from "@/components/cantinho";
import { EntradaGitHub } from "@/components/entrada-github";
import { EscolaNoCantinho } from "@/components/escola-no-cantinho";
import { EncomendaNaComunidade } from "@/components/fermento/encomenda-comunidade";
import { PresenteDoBaile } from "@/components/presente-do-baile";
import { aulasDaMissao } from "@/lib/aulas-missoes";
import { carimbosDo, diasNaComunidade, numeroDoMembro, pulsoDa, saudacao } from "@/lib/cantinho";
import { loadMembers, pageHead } from "@/lib/community";
import { useConta } from "@/lib/conta/conta";
import { sair, useMembroAtual } from "@/lib/identidade";
import { lerMeusMedos } from "@/lib/medos";
import { LINGUAGENS_MISSAO, lerEscolhasMissoes, procurarMissao } from "@/lib/missoes";

export const Route = createFileRoute("/jornada")({
  head: () =>
    pageHead(
      "Meu cantinho",
      "O seu cantinho na comunidade Unidunedev: o seu passaporte, o seu próximo passo e a sua turma.",
    ),
  component: Cantinho,
});

const MEMBROS = loadMembers();

function Cantinho() {
  const membro = useMembroAtual();
  const conta = useConta();
  const [escolhas] = useState(lerEscolhasMissoes);
  const [contouMedos, setContouMedos] = useState(() => Boolean(lerMeusMedos()));
  const pulso = useMemo(() => pulsoDa(MEMBROS), []);

  // Entrou pelo GitHub mas o card ainda não chegou no mural: a Escola já é dela.
  if (!membro && conta.fase === "dentro") {
    return (
      <main className="cantinho">
        <EscolaNoCantinho />
        <section className="ct-hero ct-hero--curto">
          <div className="ct-hero-texto">
            <p className="ct-kicker">
              <Coffee size={13} aria-hidden="true" /> Meu cantinho
            </p>
            <h1>
              {saudacao(new Date().getHours())}, <em>{conta.conta.nome.split(" ")[0]}</em>.
            </h1>
            <p className="ct-hero-sub">
              O seu card ainda não apareceu no mural. Assim que o seu PR entrar, o passaporte, os
              carimbos e a sua turma aparecem aqui. A Escola já é sua.
            </p>
            <div className="ct-hero-perfil">
              <p className="ct-hero-eu">@{conta.conta.github}</p>
              <PresenteDoBaile github={conta.conta.github} naComunidade />
            </div>
          </div>
        </section>
      </main>
    );
  }

  if (!membro) {
    return (
      <main className="content-page jornada">
        <p className="section-kicker">MEU CANTINHO</p>
        <h1 className="page-title">Primeiro, quem é você?</h1>
        <p className="section-subtitle">
          Digite o seu GitHub. Se você já está no mural, o seu cantinho aparece aqui.
        </p>
        <div className="jornada-entrada">
          <EntradaGitHub onInscrever={() => (window.location.href = "/")} />
        </div>
      </main>
    );
  }

  const missao = escolhas.missaoId ? procurarMissao(escolhas.missaoId) : undefined;
  const linguagem = LINGUAGENS_MISSAO.find((l) => l.id === escolhas.linguagem);
  const aulas = missao ? aulasDaMissao(missao, escolhas.linguagem) : [];
  const dias = diasNaComunidade(membro.entrouEm);
  const numero = numeroDoMembro(membro, MEMBROS);
  const carimbos = carimbosDo(membro, MEMBROS, {
    escolheuMissao: Boolean(missao),
    contouMedos,
  });
  const primeiroNome = membro.nome.split(" ")[0];

  return (
    <main className="cantinho">
      {/* A Praça vem primeiro: é onde a turma está agora. */}
      <EscolaNoCantinho />

      <section className="ct-hero">
        <div className="ct-hero-texto">
          <p className="ct-kicker">
            <Coffee size={13} aria-hidden="true" /> Meu cantinho
          </p>
          <h1>
            {saudacao(new Date().getHours())}, <em>{primeiroNome}</em>.
          </h1>
          <p className="ct-hero-sub">
            {dias === 0
              ? "Você chegou hoje. Puxa uma cadeira, a mesa é sua também."
              : `Você é a pessoa nº ${numero} a chegar, e já são ${pulso.total} na mesa. Que bom ter você aqui.`}
          </p>
          <div className="ct-hero-perfil">
            <p className="ct-hero-eu">
              @{membro.github} ·{" "}
              <button type="button" className="entrada-link" onClick={sair}>
                Não é você?
              </button>
            </p>
            <PresenteDoBaile
              github={conta.fase === "dentro" ? conta.conta.github : membro.github}
              naComunidade
            />
          </div>
          <Carimbos carimbos={carimbos} />
        </div>
        <Passaporte membro={membro} numero={numero} total={pulso.total} dias={dias} />
      </section>

      <EncomendaNaComunidade github={membro.github} estilo={membro.estilo} />

      <ProximoPasso missao={missao} linguagem={linguagem} aulas={aulas} />

      <NaoEstaSozinho onRespondeu={() => setContouMedos(true)} />

      <Turma membro={membro} membros={MEMBROS} />

      <AjudaMutua membro={membro} membros={MEMBROS} />

      <MesaAgora pulso={pulso} membro={membro} />

      <p className="ct-rodape">
        A sua missão e as suas respostas ficam guardadas só neste navegador. O pote de fermento vem
        do Café de Estudos, e o resto vem do seu card no mural.
      </p>
    </main>
  );
}
