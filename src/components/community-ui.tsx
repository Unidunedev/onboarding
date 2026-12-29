import { Link } from "@tanstack/react-router";
import {
  Github,
  Users,
  ArrowUpRight,
  Heart,
  Copy,
  Check,
  BookOpen,
  Flag,
  Languages,
  Castle,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { voltarAoInicio } from "@/lib/draft";
import { ORG_URL, COMECE_POR_AQUI_URL, ESTUDOS_URL, INGLES_URL, CRIADOR } from "@/config";
import { type Member, avatarUrl, NOME_DO_ESTILO } from "@/lib/community";
import { useMembroAtual } from "@/lib/identidade";
import { useConta } from "@/lib/conta/conta";

export function Header() {
  const membro = useMembroAtual();
  const conta = useConta();
  const aluno = conta.fase === "dentro" ? conta.conta : null;
  return (
    <header className="site-header">
      <Link
        to="/"
        className="brand"
        aria-label="Escola UniduneDev, o portão"
        onClick={voltarAoInicio}
      >
        <Logo size={44} />
        <span className="brand-escola">
          <span className="brand-escola-nome">Escola UniduneDev</span>
          <span className="brand-escola-sub">de Código e Encantamentos</span>
        </span>
      </Link>
      <nav className="navigation">
        <Link to="/praca" className="nav-praca">
          <Castle size={14} /> <span className="nav-longo">A Praça</span>
          <span className="nav-curto">Praça</span>
        </Link>
        <Link to="/mural">
          <Users size={14} /> <span className="nav-longo">Mural da galera</span>
          <span className="nav-curto">Mural</span>
        </Link>
        <Link to="/missoes">
          <Flag size={14} /> <span className="nav-longo">Missões da comunidade</span>
          <span className="nav-curto">Missões</span>
        </Link>
        {/* Os dois sites irmãos, lado a lado: estudar e praticar inglês. */}
        <span className="nav-apps">
          <a className="nav-app nav-estudos" href={ESTUDOS_URL} target="_blank" rel="noreferrer">
            <BookOpen size={15} /> <span className="nav-longo">Café de Estudos</span>
            <span className="nav-curto">Café</span>
          </a>
          <a className="nav-app nav-ingles" href={INGLES_URL} target="_blank" rel="noreferrer">
            <Languages size={15} /> Inglês
          </a>
        </span>
        <a className="nav-github" href={ORG_URL} target="_blank" rel="noreferrer">
          <Github size={16} /> GitHub
        </a>
        {(membro || aluno) && (
          <Link
            to="/jornada"
            className="nav-eu"
            aria-label={`Meu cantinho (@${membro?.github ?? aluno?.github})`}
          >
            <img src={membro?.avatar ?? aluno?.avatar} alt="" width={30} height={30} />
            <span className="nav-longo">Meu cantinho</span>
          </Link>
        )}
      </nav>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="footer">
      <span>
        Criado por{" "}
        <a className="footer-criador" href={CRIADOR.url} target="_blank" rel="noreferrer">
          @{CRIADOR.github}
        </a>{" "}
        com café, código e vontade de ensinar.
      </span>
      <span>
        Uma comunidade. Muitos primeiros commits. <Heart size={12} />
      </span>
      <small className="footer-credits">
        Avatares Feminino e Masculino: IconScout e Avataaars. Fofinhos: feitos pela Unidunedev.
        Demais por{" "}
        <a href="https://www.dicebear.com" target="_blank" rel="noreferrer">
          DiceBear
        </a>
        : Bottts (Pablo Stanley) e Fun Emoji (Davis Uche) sob CC BY 4.0; Lorelei (Lisa Wischofsky),
        Notionists (Zoish) e Pixel Art em domínio público.
      </small>
    </footer>
  );
}

/** Aviso fixo: o nome do arquivo do membro precisa ser igual ao username. */
export function FileNameWarning({ username }: { username?: string }) {
  const user = username || "seu-username";
  return (
    <p className="filename-warning" role="note">
      <strong>⚠️ Atenção ao nome do arquivo:</strong> ele precisa ser{" "}
      <strong>exatamente o seu username do GitHub, em minúsculas</strong>, igual ao campo{" "}
      <code>"github"</code> do JSON. Exemplo: <code>"github": "{user}"</code> →{" "}
      <code>membros/{user}.json</code>. Se forem diferentes, o check do PR fica vermelho.
    </p>
  );
}

/** Ícone "?" que mostra uma explicação ao passar o mouse ou focar com o teclado. */
export function HelpTip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="help-tip">
      <button type="button" className="help-tip-trigger" aria-label={label}>
        ?
      </button>
      <span className="help-tip-bubble" role="tooltip">
        {children}
      </span>
    </span>
  );
}

export function MemberCard({
  member,
  highlight = false,
  badge,
  bolos = 0,
}: {
  member: Member;
  highlight?: boolean;
  badge?: string | undefined;
  /** Encomendas completas no Café de Estudos (o selinho de bolo). */
  bolos?: number;
}) {
  return (
    <article
      className={`member-card ${highlight ? "highlight-member" : ""} ${bolos > 0 ? "member-card--confeiteiro" : ""}`}
    >
      {bolos > 0 && (
        <span
          className="member-bolos"
          title={`Completou ${bolos === 1 ? "uma encomenda" : `${bolos} encomendas`} no Café de Estudos`}
        >
          🎂{bolos > 1 ? ` ×${bolos}` : ""}
        </span>
      )}
      {highlight && (
        <span className="member-badge">{badge ?? "Aparece após o PR aprovado ✨"}</span>
      )}
      {member.estilo && (
        <span className="faixa-estilo-moldura">
          <span
            className={`faixa-estilo faixa-estilo--${member.estilo}`}
            title={`Votou no estilo ${NOME_DO_ESTILO[member.estilo]} para o nosso projeto`}
          >
            {NOME_DO_ESTILO[member.estilo]}
          </span>
        </span>
      )}
      <img
        className="member-avatar"
        src={member.avatar}
        alt={`Avatar de ${member.nome}`}
        loading="lazy"
        width={76}
        height={76}
      />
      <h3>{member.nome || "Seu nome aqui"}</h3>
      <p className="member-username">
        {member.github ? (
          <a
            href={`https://github.com/${member.github}`}
            target="_blank"
            rel="noreferrer"
            aria-label={`Perfil de ${member.nome || member.github} no GitHub (abre em nova aba)`}
          >
            @{member.github}
          </a>
        ) : (
          "@seu-username"
        )}
      </p>
      <p className="member-period">
        {member.periodo === "Prefiro não informar"
          ? "☕ Na comunidade"
          : member.periodo === "Já formado"
            ? "🎓 Já formado"
            : `🎓 ${member.periodo} período`}
      </p>
      <div className="chip-wrap">
        {member.areas.map((area) => (
          <span className="member-tag" key={area}>
            {area}
          </span>
        ))}
      </div>
      <p className="member-phrase">{member.frase || "Um café e um commit de cada vez ☕"}</p>
    </article>
  );
}
export function GhostCard() {
  return (
    <article className="ghost-card">
      <span className="ghost-avatar">☕</span>
      <p>
        Esse lugar pode ser
        <br />
        de um colega 👀
      </p>
    </article>
  );
}
export function CopyButton({
  text,
  code = false,
  onCopy,
}: {
  text: string;
  code?: boolean;
  onCopy?: (() => void) | undefined;
}) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(false);
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className={code ? "copy-code" : ""}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setError(false);
          onCopy?.();
          setTimeout(() => setCopied(false), 2200);
        } catch {
          setError(true);
        }
      }}
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}{" "}
      {error ? "Selecione e copie" : copied ? "Copiado! ☕" : "Copiar"}
    </Button>
  );
}
export function CodeBlock({
  text,
  json = false,
  onCopy,
}: {
  text: string;
  json?: boolean;
  onCopy?: (() => void) | undefined;
}) {
  return (
    <div className="code-block">
      <CopyButton text={text} code onCopy={onCopy} />
      <pre>
        {json
          ? text.split("\n").map((line, i) => {
              const parts = line.match(/^(\s*)("[^"]+")(:.*)$/);
              return (
                <span key={i}>
                  {parts ? (
                    <>
                      {parts[1]}
                      <span className="code-key">{parts[2]}</span>
                      {parts[3]}
                    </>
                  ) : (
                    line
                  )}
                  {"\n"}
                </span>
              );
            })
          : text}
      </pre>
    </div>
  );
}
export function GitWelcome() {
  return (
    <aside className="welcome-git">
      <h3>🌱 Nunca usou Git ou GitHub?</h3>
      <p>
        Relaxa, todo mundo começou do zero 💜 Preparamos o ComecePorAqui: um guia passo a passo para
        criar sua conta, instalar o Git e configurar tudo no Windows e no Mac.
      </p>
      <Button asChild variant="outline">
        <a href={COMECE_POR_AQUI_URL} target="_blank" rel="noreferrer">
          Ir para o ComecePorAqui <ArrowUpRight />
        </a>
      </Button>
      <p className="small-note">
        Use a IA para tirar dúvidas, não para fazer por você. O aprendizado é seu! 🧠
      </p>
    </aside>
  );
}
export function MiniAvatars() {
  return (
    <span className="mini-avatars">
      {[1, 2, 3, 4].map((i) => (
        <img key={i} src={avatarUrl("Sérios", i)} alt="" width={29} height={29} />
      ))}
    </span>
  );
}
