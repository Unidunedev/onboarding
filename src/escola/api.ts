import { useCallback, useEffect, useState } from "react";

import { cliente, useConta } from "@/lib/conta/conta";
import type {
  Database,
  EscolaCasa,
  EscolaFicha,
  EscolaNumeros,
  EscolaAvatarCustom,
} from "@/lib/database.types";

/**
 * Tudo que a Escola guarda no banco passa por aqui (funções do 0008_escola_2027.sql).
 * Só quem entrou com o GitHub tem ficha; a turma e o placar são públicos.
 */
export type Turma = Database["public"]["Functions"]["escola_turma"]["Returns"];
export type Placar = Database["public"]["Functions"]["escola_placar"]["Returns"];
export type Mensagem = Database["public"]["Tables"]["escola_mensagens"]["Row"];

export async function carregarHistoricoDaPraca(
  inicioDoDia: string,
  antesDoId: number | null,
  signal: AbortSignal,
) {
  const porPagina = 40;
  const c = await cliente();
  const consulta = c
    .from("escola_mensagens")
    .select("*")
    .eq("sala", "praca")
    .lt("criada_em", inicioDoDia)
    .order("id", { ascending: false })
    .limit(porPagina + 1)
    .abortSignal(signal);
  const { data, error } = await (antesDoId === null ? consulta : consulta.lt("id", antesDoId));
  if (error) throw error;

  const pagina = data.slice(0, porPagina);
  return {
    proximo: data.length > porPagina ? (pagina.at(-1)?.id ?? null) : null,
    mensagens: pagina.reverse(),
  };
}

async function rpc<T>(nome: string, args: Record<string, unknown> = {}): Promise<T> {
  const c = await cliente();
  // O cliente tipado não aceita o nome dinâmico; os tipos de cada função estão em database.types.ts.
  const { data, error } = await (
    c.rpc as unknown as (
      n: string,
      a: Record<string, unknown>,
    ) => Promise<{ data: T; error: { message: string } | null }>
  )(nome, args);
  if (error) throw new Error(error.message);
  return data;
}

export const escola = {
  minhaFicha: () => rpc<EscolaFicha>("escola_minha_ficha"),
  salvarAvatarzinho: (
    avatarzinho: string,
    roupa: string | null,
    custom: EscolaAvatarCustom | null,
  ) =>
    rpc<EscolaFicha>("escola_salvar_avatarzinho", {
      p_avatarzinho: avatarzinho,
      p_roupa: roupa,
      p_custom: custom,
    }),
  abrirCarta: () => rpc<EscolaFicha>("escola_abrir_carta"),
  lerBorra: () => rpc<EscolaNumeros>("escola_ler_borra"),
  escolherCasa: (respostas: EscolaCasa[], sussurro: EscolaCasa | null) =>
    rpc<EscolaFicha>("escola_escolher_casa", { p_respostas: respostas, p_sussurro: sussurro }),
  jurar: (juramento: string, trilha: string, publico: boolean) =>
    rpc<EscolaFicha>("escola_jurar", {
      p_juramento: juramento,
      p_trilha: trilha,
      p_publico: publico,
    }),
  turma: () => rpc<Turma>("escola_turma"),
  placar: () => rpc<Placar>("escola_placar"),
};

type EstadoFicha =
  | { fase: "carregando" }
  | { fase: "fora" }
  | { fase: "indisponivel" }
  | { fase: "erro"; mensagem: string }
  | { fase: "dentro"; ficha: EscolaFicha };

/** A ficha de quem está logado, com um jeito de atualizar depois de cada passo. */
export function useFicha(): EstadoFicha & { atualizar: (f: EscolaFicha) => void } {
  const conta = useConta();
  const [ficha, setFicha] = useState<EscolaFicha | null>(null);
  const [erro, setErro] = useState("");
  const dentro = conta.fase === "dentro";
  useEffect(() => {
    if (!dentro) return;
    let vivo = true;
    escola
      .minhaFicha()
      .then((f) => vivo && setFicha(f))
      .catch((e: Error) => vivo && setErro(e.message));
    return () => {
      vivo = false;
    };
  }, [dentro]);
  const atualizar = useCallback((f: EscolaFicha) => setFicha(f), []);
  if (conta.fase === "carregando") return { fase: "carregando", atualizar };
  if (conta.fase === "fora") return { fase: "fora", atualizar };
  if (conta.fase === "indisponivel") return { fase: "indisponivel", atualizar };
  if (erro) return { fase: "erro", mensagem: erro, atualizar };
  if (!ficha) return { fase: "carregando", atualizar };
  return { fase: "dentro", ficha, atualizar };
}

/** A turma inteira (pública), recarregada a cada minuto. */
export function useTurma(): Turma | null {
  const [turma, setTurma] = useState<Turma | null>(null);
  useEffect(() => {
    let vivo = true;
    const carregar = () =>
      escola
        .turma()
        .then((t) => vivo && setTurma(t))
        .catch(() => vivo && setTurma((atual) => atual ?? []));
    void carregar();
    const relogio = window.setInterval(carregar, 60_000);
    return () => {
      vivo = false;
      window.clearInterval(relogio);
    };
  }, []);
  return turma;
}

export function usePlacar(): Placar | null {
  const [placar, setPlacar] = useState<Placar | null>(null);
  useEffect(() => {
    let vivo = true;
    escola
      .placar()
      .then((p) => vivo && setPlacar(p))
      .catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, []);
  return placar;
}

/** A conversa de uma sala, ao vivo pelo Supabase Realtime. */
export function useConversa(sala: "portao" | "praca", ativa: boolean) {
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [carregou, setCarregou] = useState(false);
  const [erro, setErro] = useState("");
  useEffect(() => {
    if (!ativa) return;
    let vivo = true;
    let sair: (() => void) | undefined;
    void cliente().then(async (c) => {
      const { data } = await c
        .from("escola_mensagens")
        .select("*")
        .eq("sala", sala)
        .order("criada_em", { ascending: false })
        .limit(40);
      if (vivo && data) setMensagens([...data].reverse());
      if (vivo) setCarregou(true);
      const canal = c
        .channel(`escola-mensagens-${sala}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "escola_mensagens",
            filter: `sala=eq.${sala}`,
          },
          (mudanca) => {
            const nova = mudanca.new as Mensagem;
            setMensagens((atual) =>
              atual.some((m) => m.id === nova.id) ? atual : [...atual, nova].slice(-60),
            );
          },
        )
        .subscribe();
      sair = () => void c.removeChannel(canal);
      if (!vivo) sair();
    });
    return () => {
      vivo = false;
      sair?.();
    };
  }, [sala, ativa]);
  const enviar = useCallback(
    async (texto: string) => {
      const limpo = texto.trim();
      if (!limpo) return false;
      setErro("");
      const c = await cliente();
      const { data, error } = await c
        .from("escola_mensagens")
        .insert({ sala, texto: limpo })
        .select()
        .single();
      if (error) {
        setErro(
          error.message.includes("Respira") ? error.message : "A mensagem não saiu. Tente de novo.",
        );
        return false;
      }
      if (data)
        setMensagens((atual) => (atual.some((m) => m.id === data.id) ? atual : [...atual, data]));
      return true;
    },
    [sala],
  );
  return { mensagens, carregou, enviar, erro };
}

/** Para onde a pessoa vai agora, no caminho portão → matrícula → avatarzinho → lá fora → carta → Praça. */
export type Passo = "portao" | "matricula" | "avatarzinho" | "la-fora" | "carta" | "praca";

export function proximoPasso(ficha: EscolaFicha | null, matriculado: boolean): Passo {
  if (!ficha) return "portao";
  if (!ficha.avatarzinho) return matriculado ? "avatarzinho" : "matricula";
  if (!ficha.carta_aberta_em) return "la-fora";
  if (!ficha.casa || !ficha.juramento) return "carta";
  return "praca";
}

export const CAMINHO_DO_PASSO = {
  portao: "/",
  matricula: "/",
  avatarzinho: "/avatarzinho",
  "la-fora": "/jornada",
  carta: "/carta",
  praca: "/jornada",
} as const satisfies Record<Passo, string>;

/** Quem já fez a matrícula neste navegador (ou está no mural) não precisa refazer. */
const CHAVE_MATRICULA = "unidunedev:escola:matriculado:v1";

export function marcarMatricula(github: string) {
  try {
    const lista = new Set(JSON.parse(localStorage.getItem(CHAVE_MATRICULA) ?? "[]") as string[]);
    lista.add(github.toLowerCase());
    localStorage.setItem(CHAVE_MATRICULA, JSON.stringify([...lista]));
  } catch {
    // Sem armazenamento: o mural ainda reconhece quem já fez o PR.
  }
}

export function fezMatricula(github: string): boolean {
  try {
    const lista = JSON.parse(localStorage.getItem(CHAVE_MATRICULA) ?? "[]") as string[];
    return lista.includes(github.toLowerCase());
  } catch {
    return false;
  }
}
