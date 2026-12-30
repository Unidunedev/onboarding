import { CAMINHOS_DOS_ARQUIVOS, TRILHAS } from "./catalogo";
import { destacar } from "./destaque";
import { METAS } from "@/escola/metas";

describe("catálogo do site de estudos", () => {
  const esperados = TRILHAS.flatMap((t) =>
    t.aulas.map((a) => `../conteudo/${t.pasta}/${a.arquivo}.mdx`),
  );

  it("toda aula do catálogo tem o seu arquivo .mdx", () => {
    const faltando = esperados.filter((c) => !CAMINHOS_DOS_ARQUIVOS.includes(c));
    expect(faltando).toEqual([]);
  });

  it("todo arquivo .mdx está no catálogo (senão ninguém acha a aula)", () => {
    const sobrando = CAMINHOS_DOS_ARQUIVOS.filter((c) => !esperados.includes(c));
    expect(sobrando).toEqual([]);
  });

  it("os endereços das aulas não se repetem dentro de uma trilha", () => {
    for (const t of TRILHAS) {
      const slugs = t.aulas.map((a) => a.slug);
      expect(new Set(slugs).size).toBe(slugs.length);
    }
  });
});

describe("realce de código", () => {
  it("separa comentário, texto, palavra-chave e função", () => {
    const tokens = destacar('printf("oi"); // mostra', "c");
    expect(tokens.find((t) => t.tipo === "funcao")?.texto).toBe("printf");
    expect(tokens.find((t) => t.tipo === "texto")?.texto).toBe('"oi"');
    expect(tokens.find((t) => t.tipo === "comentario")?.texto).toBe("// mostra");
  });

  it("não perde nenhum caractere do código", () => {
    const codigo = "for (int i = 0; i < 10; i++) { x-=1; }";
    expect(
      destacar(codigo, "c")
        .map((t) => t.texto)
        .join(""),
    ).toBe(codigo);
  });
});

describe("metas de 2027 da carta", () => {
  it("cada item do Café de uma meta existe, com o nome do cardápio certo", () => {
    for (const meta of METAS) {
      for (const [id, nome] of meta.cafe) {
        const trilha = TRILHAS.find((t) => t.id === id);
        expect(trilha, `${meta.id} -> ${id}`).toBeDefined();
        expect(trilha?.bebida, `${meta.id} -> ${id}`).toBe(nome);
      }
    }
  });
});

describe("links entre aulas", () => {
  const textos = import.meta.glob<string>("../conteudo/**/*.mdx", {
    query: "?raw",
    import: "default",
    eager: true,
  });

  it("todo link interno de uma aula aponta para uma aula que existe", () => {
    const existentes = new Set(
      TRILHAS.flatMap((t) => [`/${t.id}`, ...t.aulas.map((a) => `/${t.id}/${a.slug}`)]),
    );
    const quebrados: string[] = [];
    for (const t of TRILHAS) {
      for (const a of t.aulas) {
        const texto = textos[`../conteudo/${t.pasta}/${a.arquivo}.mdx`] ?? "";
        for (const [, alvo] of texto.matchAll(/\]\((\/[^)\s#]*)\)/g)) {
          if (!existentes.has(alvo!)) quebrados.push(`${t.id}/${a.slug} -> ${alvo}`);
        }
      }
    }
    expect(Object.keys(textos).length).toBeGreaterThan(100);
    expect(quebrados).toEqual([]);
  });
});
