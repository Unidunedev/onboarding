import type { EscolaCasa } from "@/lib/database.types";
import { CASAS } from "./casas";

const GRUPOS_DAS_CASAS: Record<EscolaCasa, string> = {
  deploy: "https://chat.whatsapp.com/DBpmeqxFoUk0pwOsHmEhn0",
  pair: "https://chat.whatsapp.com/LIK6lz33yrf0GitPyReaKg",
  forca: "https://chat.whatsapp.com/DHL3Egaj32PIS47ygf8h1S",
  recursao: "https://chat.whatsapp.com/IQ6KnYqOWByGKZu0NChB6k",
};

export function GrupoDaCasa({ casa }: { casa: EscolaCasa }) {
  const rotulo = `Grupo da ${CASAS[casa].curto} no WhatsApp`;
  return (
    <a
      className="praca-whatsapp"
      href={GRUPOS_DAS_CASAS[casa]}
      target="_blank"
      rel="noreferrer"
      aria-label={`Entrar na comunidade da ${CASAS[casa].curto} no WhatsApp`}
      title={rotulo}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M20.75 11.85a8.75 8.75 0 0 1-13.05 7.64L3.2 20.7l1.18-4.3a8.75 8.75 0 1 1 16.37-4.55Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M8.28 7.06c-.48.09-1.18.77-1.18 1.83 0 1.79 1.67 3.77 2.15 4.26.52.53 2.61 2.48 5.08 2.65 1.06.08 2.1-.55 2.31-1.37.14-.57.09-.79-.18-.91l-1.92-.93c-.29-.14-.45-.08-.64.17l-.66.82c-.13.16-.27.2-.48.1-1.45-.64-2.59-1.63-3.29-3.03-.11-.21-.07-.34.07-.5l.52-.59c.14-.17.16-.34.09-.52l-.71-1.73c-.13-.28-.29-.31-.55-.29l-.61.04Z"
          fill="currentColor"
        />
      </svg>
      Entrar na comunidade
    </a>
  );
}
