import avisos from "@/assets/escola/identidade-2027/avisos.webp";
import corvinal from "@/assets/escola/identidade-2027/corvinal.webp";
import grifinoria from "@/assets/escola/identidade-2027/grifinoria.webp";
import lufaLufa from "@/assets/escola/identidade-2027/lufa-lufa.webp";
import missoes from "@/assets/escola/identidade-2027/missoes.webp";
import salaDeEstudo from "@/assets/escola/identidade-2027/sala-de-estudo.webp";
import sonserina from "@/assets/escola/identidade-2027/sonserina.webp";
import tacaDasCasas from "@/assets/escola/identidade-2027/taca-das-casas.webp";
import type { EscolaCasa } from "@/lib/database.types";

export const MEDALHOES_DAS_CASAS: Record<EscolaCasa, string> = {
  deploy: grifinoria,
  pair: lufaLufa,
  forca: sonserina,
  recursao: corvinal,
};

export const CARTOES_DA_ESCOLA = { missoes, avisos, tacaDasCasas, salaDeEstudo };
