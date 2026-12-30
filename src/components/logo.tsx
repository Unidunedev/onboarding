import "./logo-escola.css";

type LogoProps = {
  /** "completa": xícara + nome · "icone": só a xícara */
  variant?: "completa" | "icone";
  edicao?: "escola-2027";
  size?: number;
  animated?: boolean;
  className?: string;
};

/** Xícara com </> e vapor animado. As animações ficam em styles.css (classes udd-*). */
export function CoffeeMark({ size = 40, animated = true }: { size?: number; animated?: boolean }) {
  return (
    <svg
      className={animated ? "udd-mug" : undefined}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden="true"
    >
      {[42, 56, 70].map((x, i) => (
        <path
          key={x}
          className={animated ? `udd-steam udd-st${i + 1}` : undefined}
          d={`M${x} 44c-7-6 7-10 0-18`}
          fill="none"
          stroke="var(--caramel)"
          strokeWidth="6"
          strokeLinecap="round"
        />
      ))}
      <path d="M88 60h5a12 12 0 0 1 0 24h-5" fill="none" stroke="var(--espresso)" strokeWidth="7" />
      <path d="M22 52h66v30a22 22 0 0 1-22 22H44a22 22 0 0 1-22-22z" fill="var(--espresso)" />
      <path
        d="M45 67l-8 9 8 9M65 67l8 9-8 9M59 64l-9 24"
        fill="none"
        stroke="var(--background)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MarcaDaEscola({
  size = 40,
  animated = true,
  className,
}: {
  size?: number;
  animated?: boolean;
  className?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={`udd-marca-escola${animated ? " udd-marca-escola--animada" : ""}${className ? ` ${className}` : ""}`}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden="true"
    >
      <path
        d="M60 5C73 15 92 18 110 18V62C110 86 90 106 60 115C30 106 10 86 10 62V18C28 18 47 15 60 5Z"
        fill="var(--udd-escola-fundo, #15233b)"
        stroke="var(--udd-escola-ouro, #dabb7d)"
        strokeWidth="2.8"
      />
      <path
        d="M60 13C73 21 89 24 103 25V62C103 82 86 98 60 107C34 98 17 82 17 62V25C31 24 47 21 60 13Z"
        fill="none"
        stroke="var(--udd-escola-filete, #9b8356)"
        strokeWidth="1.35"
      />
      <g fill="none" stroke="var(--udd-escola-ouro, #dabb7d)" strokeWidth="4" strokeLinecap="round">
        <path className="udd-escola-vapor" d="M43 48c-6-4 5-9 0-13" />
        <path className="udd-escola-vapor udd-escola-vapor--meio" d="M55 47c-7-5 6-10 0-17" />
        <path className="udd-escola-vapor udd-escola-vapor--lado" d="M67 48c-5-3 5-7 0-11" />
      </g>
      <path
        className="udd-escola-estrela"
        d="M76 23Q77 28 82 29Q77 30 76 35Q75 30 70 29Q75 28 76 23Z"
        fill="var(--udd-escola-luz, #ffe5a6)"
      />
      <g transform="translate(13 17) scale(.77)">
        <path
          d="M88 60h5a12 12 0 0 1 0 24h-5"
          fill="none"
          stroke="var(--udd-escola-xicara, #f3e6cb)"
          strokeWidth="7"
        />
        <path
          d="M22 52h66v30a22 22 0 0 1-22 22H44a22 22 0 0 1-22-22z"
          fill="var(--udd-escola-xicara, #f3e6cb)"
        />
        <path
          d="M45 67l-8 9 8 9M65 67l8 9-8 9M59 64l-9 24"
          fill="none"
          stroke="var(--udd-escola-fundo, #15233b)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export function Logo({
  variant = "completa",
  edicao,
  size = 40,
  animated = true,
  className = "",
}: LogoProps) {
  const escola = edicao === "escola-2027";
  if (variant === "icone")
    return escola ? (
      <MarcaDaEscola size={size} animated={animated} className={className} />
    ) : (
      <CoffeeMark size={size} animated={animated} />
    );

  return (
    <span
      className={`udd-logo ${escola ? "udd-logo--escola" : ""} ${animated ? "" : "udd-static"} ${className}`}
    >
      {escola ? (
        <MarcaDaEscola size={size} animated={animated} />
      ) : (
        <CoffeeMark size={size} animated={animated} />
      )}
      <span className="udd-wordmark">
        <span className="udd-syl">uni</span>
        <span className="udd-syl udd-s2">dune</span>
        <span className="udd-syl udd-s3">dev</span>
        <span className="udd-caret">_</span>
      </span>
    </span>
  );
}
