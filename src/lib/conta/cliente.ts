import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/database.types";

/**
 * O Supabase do Café: o mesmo projeto da comunidade, mas com sessão.
 *
 * A comunidade não guarda login nenhum (só manda formulários anônimos). Aqui a
 * pessoa entra com o GitHub — sem senha — para a encomenda e o fermento serem
 * dela. Este arquivo só é baixado por quem entra ou já entrou: o resto do Café
 * não paga pelo Supabase.
 */
export function criarCliente() {
  return createClient<Database>(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: "pkce",
      },
    },
  );
}

export type Cliente = ReturnType<typeof criarCliente>;
