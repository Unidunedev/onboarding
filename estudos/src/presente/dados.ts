import { cliente } from "../conta/conta";

/** O que o servidor conta sobre o presente de quem pediu. */
export type Presente =
  | { fase: "encerrado" }
  | {
      fase: "aberto";
      logado: boolean;
      nome: string | null;
      frase: string;
      retrato: boolean;
      desde: string | null;
    };

/** Um resumo carinhoso do ano no Café. Só entra o que for maior que zero. */
export type MeuAno = { dias: number; minutos: number; aulas: number; bolos: number };

async function tokenDaSessao(): Promise<string | null> {
  try {
    const c = await cliente();
    const { data } = await c.auth.getSession();
    return data.session?.access_token ?? null;
  } catch {
    return null;
  }
}

async function cabecalhos(logado: boolean): Promise<HeadersInit> {
  const token = logado ? await tokenDaSessao() : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function buscarPresente(logado: boolean): Promise<Presente> {
  const resposta = await fetch("/api/presente", {
    headers: await cabecalhos(logado),
    cache: "no-store",
  });
  if (resposta.status === 410) return { fase: "encerrado" };
  if (!resposta.ok) throw new Error("presente indisponível");
  const dados = (await resposta.json()) as {
    logado?: boolean;
    nome?: string;
    frase?: string;
    retrato?: boolean;
    desde?: string | null;
  };
  return {
    fase: "aberto",
    logado: Boolean(dados.logado),
    nome: dados.nome ?? null,
    frase: dados.frase ?? "",
    retrato: Boolean(dados.retrato),
    desde: dados.desde ?? null,
  };
}

/** O retrato só sai do servidor para a própria pessoa. */
export async function buscarRetrato(): Promise<Blob | null> {
  const resposta = await fetch("/api/presente/retrato", {
    headers: await cabecalhos(true),
    cache: "no-store",
  });
  if (!resposta.ok) return null;
  const blob = await resposta.blob();
  return blob.type.startsWith("image/") ? blob : null;
}

/** Os dias de fermento e os bolos de 2026 (cada um só enxerga os próprios). */
export async function buscarMeuAno(): Promise<MeuAno | null> {
  try {
    const c = await cliente();
    const [dias, bolos] = await Promise.all([
      c
        .from("alimentadas")
        .select("dia, segundos, aulas")
        .gte("dia", "2026-01-01")
        .lte("dia", "2026-12-31"),
      c.from("encomendas").select("estado").eq("estado", "pronta"),
    ]);
    if (dias.error) return null;
    const linhas = dias.data ?? [];
    const comEstudo = linhas.filter((l) => l.segundos > 0);
    const aulas = new Set<string>();
    comEstudo.forEach((l) => (l.aulas ?? []).forEach((a) => aulas.add(a)));
    return {
      dias: comEstudo.length,
      minutos: Math.round(comEstudo.reduce((soma, l) => soma + l.segundos, 0) / 60),
      aulas: aulas.size,
      bolos: bolos.error ? 0 : (bolos.data ?? []).length,
    };
  } catch {
    return null;
  }
}

/** Frases do resumo, sem nenhum zero: ninguém é medido pelo que não fez. */
export function frasesDoAno(ano: MeuAno | null, desde: string | null): string[] {
  const frases: string[] = [];
  if (desde) {
    const [, mes, dia] = desde.split("-").map(Number);
    const meses = [
      "janeiro",
      "fevereiro",
      "março",
      "abril",
      "maio",
      "junho",
      "julho",
      "agosto",
      "setembro",
      "outubro",
      "novembro",
      "dezembro",
    ];
    if (mes && dia) frases.push(`No mural da comunidade desde ${dia} de ${meses[mes - 1]}`);
  }
  if (!ano) return frases;
  if (ano.dias > 0)
    frases.push(ano.dias === 1 ? "1 dia de estudo no Café" : `${ano.dias} dias de estudo no Café`);
  if (ano.minutos >= 60) {
    const horas = Math.floor(ano.minutos / 60);
    frases.push(horas === 1 ? "Mais de 1 hora de fermento" : `Mais de ${horas} horas de fermento`);
  } else if (ano.minutos > 0) {
    frases.push(`${ano.minutos} minutos de fermento`);
  }
  if (ano.aulas > 0)
    frases.push(ano.aulas === 1 ? "1 aula visitada" : `${ano.aulas} aulas visitadas`);
  if (ano.bolos > 0)
    frases.push(ano.bolos === 1 ? "1 bolo saiu do forno" : `${ano.bolos} bolos saíram do forno`);
  return frases;
}
