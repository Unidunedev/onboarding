import type { TemaId } from "../cantinho/temas";
import { criarColinas } from "./cena-colinas";
import { criarEstrelas } from "./cena-estrelas";
import { criarFeiticos } from "./cena-feiticos";
import { criarMetropole, criarOrla, criarSamurai, criarToquio } from "./cenas-ambientes";
import type { Cena, OpcoesDaCena } from "./motor";

/** Quais ambientes têm efeitos em canvas por cima da capa, e quem desenha cada um. */
export const FABRICAS: Partial<Record<TemaId, (o: OpcoesDaCena) => Cena>> = {
  estrelas: criarEstrelas,
  colinas: criarColinas,
  feiticos: criarFeiticos,
  toquio: criarToquio,
  metropole: criarMetropole,
  orla: criarOrla,
  samurai: criarSamurai,
};

/** Este ambiente tem efeitos em canvas por cima da capa? */
export function temCenaViva(tema: TemaId): boolean {
  return tema in FABRICAS;
}
