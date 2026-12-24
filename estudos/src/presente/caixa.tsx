/**
 * A caixinha de presente desenhada em CSS: pula quando está fechada e solta a
 * tampa, o brilho e os confetes quando abre. Com "reduzir movimento" no
 * sistema, ela fica parada (o CSS cuida disso).
 */
export function CaixaDePresente({
  tamanho = "grande",
  abrindo = false,
  parado = false,
}: {
  tamanho?: "grande" | "mini";
  abrindo?: boolean;
  /** Já foi aberto: a caixa fica quietinha, sem pular. */
  parado?: boolean;
}) {
  return (
    <span
      className={
        "pr-presente" +
        (abrindo ? " pr-presente--abrindo" : "") +
        (parado ? " pr-presente--parado" : "")
      }
      data-tamanho={tamanho}
      aria-hidden="true"
    >
      <span className="pr-presente-sombra" />
      <span className="pr-presente-pulo">
        <span className="pr-presente-brilho" />
        <span className="pr-presente-caixa" />
        <span className="pr-presente-tampa">
          <span className="pr-presente-laco">
            <i />
            <i />
          </span>
        </span>
      </span>
      {abrindo && (
        <span className="pr-confetes">
          {Array.from({ length: 16 }, (_, i) => (
            <i key={i} style={{ "--i": i } as React.CSSProperties} />
          ))}
        </span>
      )}
    </span>
  );
}
