import {
  MUSICAS_DOS_TEMAS,
  PREFIXOS_DE_MUSICA,
  type MusicasDoTema,
  type TemaId,
} from "../cantinho/temas";

/**
 * Qual música toca em qual ambiente.
 *
 * Cada tema com lista própria (MUSICAS_DOS_TEMAS, em temas.ts) toca só as
 * dele: as que começam com o prefixo (toquio1.mp3, toquio2.mp3…) e as que ele
 * reaproveita. Os ambientes sem lista tocam o que sobra. Se um tema ainda não
 * tem nenhuma música no R2, toca a lista do café.
 */

function nomeDoArquivo(arquivo: string): string {
  let nome = arquivo.split("/").pop() ?? "";
  try {
    nome = decodeURIComponent(nome);
  } catch {
    // Nome estranho: segue como está.
  }
  return nome;
}

/** "Flower_In_A-Hurricane gta6.mp3" e "flower in a hurricane gta6" viram a mesma chave. */
export function chaveDaMusica(nome: string): string {
  return nome
    .replace(/\.mp3$/i, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export function prefixoDaFaixa(arquivo: string): string | null {
  const achado = /^([a-z]+)\d+\.mp3$/i.exec(nomeDoArquivo(arquivo));
  const prefixo = achado?.[1]?.toLowerCase();
  return prefixo && PREFIXOS_DE_MUSICA.includes(prefixo) ? prefixo : null;
}

/** Posição da faixa na lista do tema (-1 se não for dele). As próprias vêm antes. */
function posicaoNoTema(arquivo: string, musicas: MusicasDoTema): number {
  if (prefixoDaFaixa(arquivo) === musicas.prefixo) return 0;
  const chave = chaveDaMusica(nomeDoArquivo(arquivo));
  const indice = (musicas.reaproveita ?? []).findIndex((nome) =>
    chave.startsWith(chaveDaMusica(nome)),
  );
  return indice < 0 ? -1 : indice + 1;
}

export function faixasDoTema<T extends { arquivo: string }>(todas: T[], tema: TemaId): T[] {
  const musicas = MUSICAS_DOS_TEMAS[tema];
  if (musicas) {
    const doTema = todas
      .map((faixa) => ({ faixa, posicao: posicaoNoTema(faixa.arquivo, musicas) }))
      .filter((x) => x.posicao >= 0)
      .sort(
        (a, b) =>
          a.posicao - b.posicao ||
          a.faixa.arquivo.localeCompare(b.faixa.arquivo, "pt-BR", { numeric: true }),
      )
      .map((x) => x.faixa);
    if (doTema.length > 0) return doTema;
  }
  const listas = Object.values(MUSICAS_DOS_TEMAS);
  const livres = todas.filter((f) => listas.every((m) => posicaoNoTema(f.arquivo, m) < 0));
  return livres.length > 0 ? livres : todas;
}
