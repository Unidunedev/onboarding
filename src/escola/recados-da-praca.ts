import { useCallback, useEffect, useRef, useState } from "react";

import { nomeDe } from "./comum";

export const DURACAO_DO_RECADO = 7_000;

export type RecadoDaPraca = {
  de: string;
  para: string;
  tipo: "aceno" | "bora";
  resposta?: boolean;
};

export type RecadoNaConversa = {
  id: number;
  instante: number;
  recebido: boolean;
  texto: string;
};

type Recado = RecadoNaConversa & {
  colega: string;
  bolha: string;
  podeRetribuir: boolean;
};

export function useRecadosDaPraca(meuGithub: string) {
  const [recados, setRecados] = useState<Recado[]>([]);
  const [agora, setAgora] = useState(0);
  const sequencia = useRef(0);

  const registrar = useCallback(
    (recado: RecadoDaPraca) => {
      const recebido = recado.de !== meuGithub;
      const colega = recebido ? recado.de : recado.para;
      const nome = nomeDe(colega);
      const instante = Date.now();
      const aceno = {
        bolha: recado.resposta ? "Acenou de volta!" : "Acenou para você!",
        recebido: recado.resposta ? `${nome} acenou de volta.` : `${nome} acenou para você.`,
        enviado: `Você acenou ${recado.resposta ? "de volta " : ""}para ${nome}.`,
      };
      const convite = {
        bolha: "Quer estudar junto!",
        recebido: `${nome} te chamou para estudar junto.`,
        enviado: `Você chamou ${nome} para estudar junto.`,
      };
      const conteudo = recado.tipo === "aceno" ? aceno : convite;

      const entrada = {
        id: ++sequencia.current,
        instante,
        recebido,
        texto: recebido ? conteudo.recebido : conteudo.enviado,
        colega,
        bolha: conteudo.bolha,
        podeRetribuir:
          recebido && recado.tipo === "aceno" && !recado.resposta && recado.para === meuGithub,
      };
      setAgora(instante);
      setRecados((atuais) => [...atuais, entrada].slice(-60));
      return entrada;
    },
    [meuGithub],
  );

  const ativos = new Map<string, Recado>();
  for (const recado of recados) {
    if (recado.recebido && agora < recado.instante + DURACAO_DO_RECADO) {
      ativos.delete(recado.colega);
      ativos.set(recado.colega, recado);
    }
  }
  const proximoVencimento = ativos.values().next().value?.instante;
  useEffect(() => {
    if (proximoVencimento === undefined) return;
    const relogio = window.setTimeout(
      () => setAgora(Date.now()),
      Math.max(1, proximoVencimento + DURACAO_DO_RECADO - Date.now()),
    );
    return () => window.clearTimeout(relogio);
  }, [agora, proximoVencimento]);

  const encerrarResposta = (id: number) => {
    setRecados((atuais) =>
      atuais.map((recado) => (recado.id === id ? { ...recado, podeRetribuir: false } : recado)),
    );
  };

  return { recados, ativos, registrar, encerrarResposta };
}
