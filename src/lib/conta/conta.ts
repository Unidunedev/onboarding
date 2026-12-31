import { useSyncExternalStore } from "react";

import type { Cliente } from "./cliente";

/**
 * Quem está estudando: o login com o GitHub, sem senha.
 *
 * O cliente do Supabase só é carregado quando faz sentido: quando a pessoa
 * clica em "Entrar com GitHub", quando volta do GitHub com o código na URL, ou
 * quando já existe uma sessão guardada neste navegador. Quem só lê as aulas
 * sem conta nunca baixa nada disso.
 */

export type Conta = {
  id: string;
  github: string;
  nome: string;
  avatar: string;
};

type Estado =
  | { fase: "carregando" }
  | { fase: "fora" }
  | { fase: "dentro"; conta: Conta }
  | { fase: "indisponivel" };

export const loginConfigurado = Boolean(
  import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
);

let estado: Estado = { fase: "carregando" };
/** O motivo de a volta do GitHub não ter terminado em login (null quando deu certo). */
let erroDoLogin: string | null = null;
const ouvintes = new Set<() => void>();
let promessa: Promise<Cliente> | null = null;
let iniciado = false;

function mudar(novo: Estado) {
  estado = novo;
  ouvintes.forEach((f) => f());
}

/** Há chance de existir sessão? (sem carregar o Supabase para descobrir) */
export function talvezTenhaSessao(): boolean {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has("code") || url.hash.includes("access_token")) return true;
    for (let i = 0; i < localStorage.length; i++) {
      const chave = localStorage.key(i) ?? "";
      if (chave.startsWith("sb-") && chave.endsWith("-auth-token")) return true;
    }
  } catch {
    // Sem armazenamento: sem sessão.
  }
  return false;
}

function contaDe(usuario: { id: string; user_metadata?: Record<string, unknown> }): Conta {
  const meta = usuario.user_metadata ?? {};
  const texto = (v: unknown) => (typeof v === "string" ? v : "");
  const github = (texto(meta["user_name"]) || texto(meta["preferred_username"])).toLowerCase();
  return {
    id: usuario.id,
    github,
    nome: texto(meta["full_name"]) || texto(meta["name"]) || github,
    avatar: texto(meta["avatar_url"]) || `https://github.com/${github}.png?size=160`,
  };
}

/** Carrega o Supabase (uma vez) e passa a acompanhar a sessão. */
export function cliente(): Promise<Cliente> {
  if (!promessa) {
    const volta = lerVoltaDoGithub();
    promessa = import("./cliente").then(({ criarCliente }) => {
      const c = criarCliente();
      c.auth.onAuthStateChange((_evento, sessao) => {
        mudar(sessao?.user ? { fase: "dentro", conta: contaDe(sessao.user) } : { fase: "fora" });
      });
      void c.auth.getSession().then(({ data }) => {
        const usuario = data.session?.user;
        // Voltou do GitHub e mesmo assim não há sessão: o login não terminou. Sem isso,
        // a pessoa só vê a mesma tela de antes e acha que o botão não funciona.
        erroDoLogin =
          !usuario && (volta.tinhaCodigo || volta.erro) ? mensagemDoErro(volta.erro) : null;
        mudar(usuario ? { fase: "dentro", conta: contaDe(usuario) } : { fase: "fora" });
        limparUrl();
      });
      return c;
    });
  }
  return promessa;
}

/** O que veio na URL na volta do GitHub, lido antes de o Supabase limpar a barra. */
function lerVoltaDoGithub(): { tinhaCodigo: boolean; erro: string | null } {
  try {
    const url = new URL(window.location.href);
    const hash = new URLSearchParams(url.hash.replace(/^#/, ""));
    const erro =
      url.searchParams.get("error_description") ??
      url.searchParams.get("error") ??
      hash.get("error_description") ??
      hash.get("error");
    return { tinhaCodigo: url.searchParams.has("code"), erro };
  } catch {
    return { tinhaCodigo: false, erro: null };
  }
}

function mensagemDoErro(erro: string | null): string {
  if (erro && /access_denied|denied|cancel/i.test(erro))
    return "O login foi cancelado no GitHub. Quando quiser, é só tentar de novo.";
  if (noNavegadorDeApp())
    return "O login com o GitHub não terminou neste navegador. Abra este link no Chrome ou no Safari e tente de novo.";
  return "O login com o GitHub não terminou. Tente de novo; se continuar, abra o link direto no Chrome ou no Safari (fora do WhatsApp ou do Instagram).";
}

/**
 * Está no navegador de dentro de um app (WhatsApp, Instagram, Facebook, TikTok...)?
 * Nele, o GitHub às vezes termina o login em outro navegador, e a volta não encontra
 * a chave que ficou guardada aqui.
 */
export function noNavegadorDeApp(): boolean {
  try {
    return /Instagram|FBAN|FBAV|FB_IAB|WhatsApp|Line\/|TikTok|musical_ly|Snapchat|; wv\)/i.test(
      navigator.userAgent,
    );
  } catch {
    return false;
  }
}

/** O motivo de o último login com o GitHub não ter terminado, para mostrar na tela. */
export function useErroDoLogin(): string | null {
  return useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    () => erroDoLogin,
    () => null,
  );
}

/** Depois de voltar do GitHub, tira o ?code= da barra de endereço. */
function limparUrl() {
  try {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("code") && !url.searchParams.has("error")) return;
    url.searchParams.delete("code");
    url.searchParams.delete("error");
    url.searchParams.delete("error_code");
    url.searchParams.delete("error_description");
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  } catch {
    // Não faz mal deixar.
  }
}

function iniciar() {
  if (iniciado) return;
  iniciado = true;
  if (!loginConfigurado) {
    mudar({ fase: "indisponivel" });
    return;
  }
  if (talvezTenhaSessao()) void cliente();
  else mudar({ fase: "fora" });
}

export function useConta(): Estado {
  return useSyncExternalStore(
    (f) => {
      iniciar();
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    () => estado,
    () => estado,
  );
}

/**
 * Vai para o GitHub e volta para a mesma página (ou para o caminho pedido).
 * Nada de senha: quem guarda a identidade é o GitHub.
 */
export async function entrarComGithub(caminhoDeVolta?: string) {
  erroDoLogin = null;
  const c = await cliente();
  const volta = window.location.origin + (caminhoDeVolta ?? window.location.pathname);
  const { error } = await c.auth.signInWithOAuth({
    provider: "github",
    options: { redirectTo: volta },
  });
  if (error) throw error;
}

export async function sair() {
  const c = await cliente();
  await c.auth.signOut();
  mudar({ fase: "fora" });
}
