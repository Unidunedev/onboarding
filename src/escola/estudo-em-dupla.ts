import { useCallback, useEffect, useRef, useState } from "react";

import { cliente } from "@/lib/conta/conta";
import type { AcaoDaDupla, EscolaDupla, MensagemDaDupla } from "@/lib/database.types";

export function ladosDaDupla(dupla: EscolaDupla, usuario: string) {
  const autor = usuario === dupla.autor;
  return {
    colega: autor ? dupla.convidado_github : dupla.autor_github,
    aceitou: !!(autor ? dupla.autor_aceitou_em : dupla.convidado_aceitou_em),
    colegaAceitou: !!(autor ? dupla.convidado_aceitou_em : dupla.autor_aceitou_em),
    saiu: !!(autor ? dupla.autor_saiu_em : dupla.convidado_saiu_em),
    colegaSaiu: !!(autor ? dupla.convidado_saiu_em : dupla.autor_saiu_em),
  };
}

export function useEstudoEmDupla(usuario: string) {
  const [dupla, setDupla] = useState<EscolaDupla | null>(null);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const leitura = useRef({ pedido: 0 });
  const enviandoRef = useRef(false);

  const atualizar = useCallback(async () => {
    const pedido = ++leitura.current.pedido;
    const c = await cliente();
    const { data, error } = await c.rpc("escola_dupla_atual");
    if (error) throw error;
    if (leitura.current.pedido === pedido) setDupla(data?.[0] ?? null);
  }, []);

  useEffect(() => {
    let ativo = true;
    const fila = leitura.current;
    let sair: (() => void) | undefined;
    const recarregar = () => {
      if (ativo) void atualizar().catch(() => undefined);
    };
    recarregar();
    void cliente()
      .then((c) => {
        if (!ativo) return;
        const canal = c
          .channel(`escola:estudo-em-dupla:${usuario}`)
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "escola_duplas" },
            recarregar,
          )
          .subscribe((status) => {
            if (status === "SUBSCRIBED") recarregar();
          });
        sair = () => void c.removeChannel(canal);
      })
      .catch(() => undefined);
    window.addEventListener("focus", recarregar);
    return () => {
      ativo = false;
      fila.pedido++;
      sair?.();
      window.removeEventListener("focus", recarregar);
    };
  }, [usuario, atualizar]);

  useEffect(() => {
    if (!dupla || dupla.iniciada_em) return;
    const espera = Math.max(1_000, Date.parse(dupla.expira_em) - Date.now() + 250);
    const relogio = window.setTimeout(() => void atualizar().catch(() => undefined), espera);
    return () => window.clearTimeout(relogio);
  }, [dupla, atualizar]);

  async function mudar(pedido: { github: string } | { sala: number; acao: AcaoDaDupla }) {
    if (enviandoRef.current) return;
    enviandoRef.current = true;
    setEnviando(true);
    setErro("");
    try {
      const c = await cliente();
      const { data, error } =
        "github" in pedido
          ? await c.rpc("escola_convidar_dupla", { p_github: pedido.github })
          : await c.rpc("escola_responder_dupla", { p_sala: pedido.sala, p_acao: pedido.acao });
      if (error) throw error;
      if (data?.recusada_em || (data && ladosDaDupla(data, usuario).saiu)) {
        leitura.current.pedido++;
        setDupla(null);
      }
      await atualizar();
    } catch (falha) {
      const erroDoServidor =
        falha && typeof falha === "object" && "code" in falha && falha.code === "P0001";
      setErro(
        erroDoServidor && "message" in falha
          ? String(falha.message)
          : "Não foi possível atualizar o estudo em dupla. Tente de novo.",
      );
      void atualizar().catch(() => undefined);
    } finally {
      enviandoRef.current = false;
      setEnviando(false);
    }
  }

  return {
    dupla,
    erro,
    enviando,
    convidar: (github: string) => mudar({ github }),
    responder: (sala: number, acao: AcaoDaDupla) => mudar({ sala, acao }),
  };
}

export function useConversaDaDupla(sala: number) {
  const [mensagens, setMensagens] = useState<MensagemDaDupla[]>([]);
  const [erro, setErro] = useState("");
  const incluir = useCallback((lote: MensagemDaDupla[]) => {
    setMensagens((atuais) =>
      [...new Map([...atuais, ...lote].map((m) => [m.id, m])).values()]
        .sort((a, b) => a.id - b.id)
        .slice(-60),
    );
  }, []);

  useEffect(() => {
    let ativo = true;
    let sair: (() => void) | undefined;
    const abort = new AbortController();
    void cliente()
      .then((c) => {
        if (!ativo) return;
        const carregar = async () => {
          const { data, error } = await c
            .from("escola_dupla_mensagens")
            .select("*")
            .eq("sala", sala)
            .order("id", { ascending: false })
            .limit(40)
            .abortSignal(abort.signal);
          if (!ativo) return;
          if (error) setErro("Não foi possível carregar a conversa da dupla.");
          if (data) incluir(data);
        };
        const canal = c
          .channel(`escola:mensagens-da-dupla:${sala}`)
          .on(
            "postgres_changes",
            {
              event: "INSERT",
              schema: "public",
              table: "escola_dupla_mensagens",
              filter: `sala=eq.${sala}`,
            },
            (evento) => {
              if (ativo) incluir([evento.new as MensagemDaDupla]);
            },
          )
          .subscribe((status) => {
            if (status === "SUBSCRIBED") void carregar();
          });
        sair = () => void c.removeChannel(canal);
        void carregar();
      })
      .catch(() => {
        if (ativo) setErro("Não foi possível carregar a conversa da dupla.");
      });
    return () => {
      ativo = false;
      abort.abort();
      sair?.();
    };
  }, [sala, incluir]);

  async function enviar(texto: string) {
    setErro("");
    try {
      const c = await cliente();
      const { data, error } = await c.rpc("escola_enviar_dupla", { p_sala: sala, p_texto: texto });
      if (error) throw error;
      if (data) incluir([data]);
      return true;
    } catch {
      setErro("A mensagem não saiu. Tente de novo.");
      return false;
    }
  }

  return { mensagens, erro, enviar };
}
