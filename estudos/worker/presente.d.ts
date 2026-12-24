// Tipos do presente.js, para os testes em TypeScript.
export type Vinculo = {
  nome: string;
  arquivo: string;
  desde: string;
  ativo: boolean;
  frase: string;
};
export declare const FIM_DO_PRESENTE: number;
export declare const PASTA_DOS_RETRATOS: string;
export declare const VINCULOS: Record<string, Vinculo>;
export declare const SEM_GITHUB: Record<string, { nome: string; arquivo: string; frase: string }>;
export declare const FRASES_PARA_TODOS: string[];
export declare function fraseParaTodos(github: string): string;
export declare function vinculoAtivo(github: string): Vinculo | null;
export declare function presenteNoAr(agora?: number): boolean;
export declare function quemPediu(
  request: Request,
  env: Record<string, unknown>,
  buscar?: typeof fetch,
): Promise<{ github: string; primeiroNome: string } | null>;
export declare function responderPresente(
  request: Request,
  env: Record<string, unknown>,
  caminho: string,
  agora?: number,
): Promise<Response>;
