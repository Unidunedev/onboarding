import { ehEspecial, ESPECIAIS, PREFIXOS_DE_MUSICA, type TemaId } from "../cantinho/temas";

/**
 * Qual música toca em qual ambiente.
 *
 * Os MP3 dos ambientes especiais ficam no mesmo lugar do R2 que os outros,
 * só que com o nome começando pelo id do tema: estrelas1.mp3, colinas2.mp3,
 * feiticos3.mp3. Num ambiente especial tocam só as dele; nos outros, só as
 * músicas de sempre. Se um especial ainda não tem música, toca a lista normal.
 */

export function prefixoDaFaixa(arquivo: string): string | null {
  let nome = arquivo.split("/").pop() ?? "";
  try {
    nome = decodeURIComponent(nome);
  } catch {
    // Nome estranho: segue como está.
  }
  const achado = /^([a-z]+)\d+\.mp3$/i.exec(nome);
  const prefixo = achado?.[1]?.toLowerCase();
  return prefixo && PREFIXOS_DE_MUSICA.includes(prefixo) ? prefixo : null;
}

export function faixasDoTema<T extends { arquivo: string }>(todas: T[], tema: TemaId): T[] {
  if (ehEspecial(tema)) {
    const prefixo = ESPECIAIS.find((t) => t.id === tema)?.musica;
    const doTema = todas
      .filter((f) => prefixoDaFaixa(f.arquivo) === prefixo)
      .sort((a, b) => a.arquivo.localeCompare(b.arquivo, "pt-BR", { numeric: true }));
    if (doTema.length > 0) return doTema;
  }
  const normais = todas.filter((f) => prefixoDaFaixa(f.arquivo) === null);
  return normais.length > 0 ? normais : todas;
}
