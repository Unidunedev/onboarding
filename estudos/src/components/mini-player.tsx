import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ehEspecial } from "../cantinho/temas";
import { useTema } from "../cantinho/tema-atual";
import { faixasDoTema } from "../especiais/musicas";
import {
  Coffee,
  Pause,
  Play,
  Repeat2,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";

type Faixa = { nome: string; arquivo: string };
type Preferencias = { faixa: number; volume: number };
type ControleAudio = Preferencias & {
  tocando: boolean;
  faixas: Faixa[];
  repetirFaixa: boolean;
  erro: string | null;
  alternar: () => void;
  pular: (direcao: -1 | 1, continuar?: boolean) => void;
  alternarMudo: () => void;
  alternarRepeticao: () => void;
  ajustarVolume: (volume: number) => void;
};

const CHAVE = "unidunedev:estudos:musica:v2";

/**
 * play() também é recusado quando não é culpa do arquivo: o navegador ainda
 * não liberou o som (NotAllowedError) ou a faixa trocou no meio do caminho
 * (AbortError, "interrupted by a new load request"). Só o resto é erro de verdade.
 */
function falhaDeVerdade(erro: unknown) {
  return !(
    erro instanceof DOMException &&
    (erro.name === "NotAllowedError" || erro.name === "AbortError")
  );
}
const PADRAO: Preferencias = { faixa: 0, volume: 100 };
const ContextoAudio = createContext<ControleAudio | null>(null);

function carregarPreferencias(): Preferencias {
  try {
    const salvo = JSON.parse(
      window.localStorage.getItem(CHAVE) ?? "null",
    ) as Partial<Preferencias> | null;
    if (!salvo) return PADRAO;

    return {
      // O índice inicial é substituído pelo sorteio após carregar a playlist.
      faixa: 0,
      volume:
        typeof salvo.volume === "number" && Number.isFinite(salvo.volume)
          ? Math.max(0, Math.min(100, salvo.volume))
          : PADRAO.volume,
    };
  } catch {
    return PADRAO;
  }
}

/** Fica montado entre as rotas para a música não reiniciar ao trocar de aula. */
export function ProvedorAudio({ children }: { children: ReactNode }) {
  const [preferencias, setPreferencias] = useState<Preferencias>(carregarPreferencias);
  const [todas, setTodas] = useState<Faixa[]>([]);
  // Cada ambiente toca as próprias músicas (os especiais têm trilha sonora).
  const tema = useTema();
  const faixas = useMemo(() => faixasDoTema(todas, tema), [todas, tema]);
  const chaveDaLista = faixas.map((f) => f.arquivo).join("|");
  const [tocando, setTocando] = useState(false);
  const [repetirFaixa, setRepetirFaixa] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  // A faixa que deve começar a tocar assim que o <audio> estiver com ela.
  const tocarQuandoChegar = useRef<string | null>(null);
  const volumeAnterior = useRef(preferencias.volume > 0 ? preferencias.volume : 100);
  const cancelarAutoplayRef = useRef<() => void>(() => {});
  // Enquanto ninguém tocou nem pausou, o player tenta começar sozinho.
  const autoplayPendente = useRef(true);
  // Uma segunda tentativa por faixa antes de mostrar erro (o R2 às vezes demora na 1ª).
  const jaTentouDeNovo = useRef<string | null>(null);
  // Para qual lista a faixa atual foi sorteada. Enquanto não bate com a lista
  // em uso, o <audio> fica sem música: assim ele nunca carrega a faixa errada.
  const [listaEscolhida, setListaEscolhida] = useState("");
  const { faixa, volume } = preferencias;
  const pronta = faixas.length > 0 && listaEscolhida === chaveDaLista;
  const arquivoAtual = pronta ? faixas[faixa]?.arquivo : undefined;

  useEffect(() => {
    const abort = new AbortController();

    async function carregarCatalogo() {
      try {
        const resposta = await fetch("/audio/playlist.json", {
          signal: abort.signal,
          cache: "no-store",
        });
        if (!resposta.ok) throw new Error("Catálogo indisponível");
        const dados: unknown = await resposta.json();
        if (!dados || typeof dados !== "object" || !("faixas" in dados)) {
          throw new Error("Catálogo inválido");
        }
        const lista = (dados as { faixas: unknown }).faixas;
        if (!Array.isArray(lista)) throw new Error("Catálogo inválido");

        const validas = lista.filter(
          (item): item is Faixa =>
            item !== null &&
            typeof item === "object" &&
            "nome" in item &&
            "arquivo" in item &&
            typeof item.nome === "string" &&
            typeof item.arquivo === "string" &&
            item.arquivo.startsWith("/audio/musics/"),
        );
        if (abort.signal.aborted) return;
        if (validas.length === 0) {
          setErro("Nenhuma música encontrada no R2.");
          return;
        }

        setTodas(validas);
        setErro(null);
      } catch {
        if (!abort.signal.aborted) {
          setErro("Não foi possível carregar a playlist.");
        }
      }
    }

    void carregarCatalogo();
    return () => abort.abort();
  }, []);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume / 100;
    try {
      window.localStorage.setItem(CHAVE, JSON.stringify(preferencias));
    } catch {
      // Armazenamento opcional: o áudio também funciona em modo privado.
    }
  }, [preferencias, volume]);

  // Começar sozinho. Só roda depois que a faixa foi sorteada (pronta): antes,
  // o player começava a primeira música e o sorteio trocava a faixa no meio,
  // o que derrubava o play e mostrava "Faixa indisponível no R2".
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !pronta || !autoplayPendente.current) return;

    let ativo = true;

    function retomarNaInteracao(event: Event) {
      // Os controles do player já gerenciam a reprodução manualmente.
      if (event.target instanceof Element && event.target.closest(".cafe-player")) return;
      tentarTocar();
    }

    function retomarNoTeclado(event: KeyboardEvent) {
      if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
      retomarNaInteracao(event);
    }

    function parar() {
      ativo = false;
      document.removeEventListener("pointerdown", retomarNaInteracao);
      document.removeEventListener("keydown", retomarNoTeclado);
    }

    function encerrarAutoplay() {
      autoplayPendente.current = false;
      parar();
      cancelarAutoplayRef.current = () => {};
    }

    function tentarTocar() {
      if (!ativo || !audio || !audio.paused) return;
      // Se o navegador ainda não liberou o som (precisa de um clique ou tecla),
      // tentamos de novo na primeira interação com a página.
      void audio.play().catch(() => {});
    }

    cancelarAutoplayRef.current = encerrarAutoplay;
    document.addEventListener("pointerdown", retomarNaInteracao);
    document.addEventListener("keydown", retomarNoTeclado);
    tentarTocar();

    return parar;
  }, [pronta]);

  // Quando a lista muda (chegou do R2 ou trocou o ambiente), escolhe a faixa:
  // aleatória nos ambientes de sempre, a primeira da trilha nos especiais.
  // Se já estava tocando, continua tocando a nova lista.
  //
  // Cuidado que causava o "Faixa indisponível" ao trocar de tema: no primeiro
  // render depois da troca, o índice antigo aponta para outra faixa da lista
  // nova. Se o play() saísse ali, a troca de src seguinte o interrompia. Por
  // isso guardamos QUAL arquivo deve tocar e só damos play quando ele chegar.
  useEffect(() => {
    if (faixas.length === 0) return;
    const nova = ehEspecial(tema) ? 0 : Math.floor(Math.random() * faixas.length);
    const arquivo = faixas[nova]?.arquivo ?? null;
    if (tocando && arquivo) {
      if (arquivo === arquivoAtual) {
        // O <audio> já está com essa faixa (talvez recarregada): só segue tocando.
        void audioRef.current?.play().catch(() => {});
      } else {
        tocarQuandoChegar.current = arquivo;
      }
    }
    setErro(null);
    setPreferencias((atual) => ({ ...atual, faixa: nova }));
    setListaEscolhida(chaveDaLista);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chaveDaLista]);

  useEffect(() => {
    if (!arquivoAtual || tocarQuandoChegar.current !== arquivoAtual) return;
    tocarQuandoChegar.current = null;
    // Se o arquivo falhar mesmo, quem avisa é o onError do <audio>.
    void audioRef.current?.play().catch(() => {});
  }, [arquivoAtual]);

  function alternar() {
    cancelarAutoplayRef.current();
    const audio = audioRef.current;
    if (!audio || faixas.length === 0) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    setErro(null);
    jaTentouDeNovo.current = null;
    void audio.play().catch((motivo: unknown) => {
      if (falhaDeVerdade(motivo)) setTocando(false);
    });
  }

  function pular(direcao: -1 | 1, continuar = false) {
    cancelarAutoplayRef.current();
    const audio = audioRef.current;
    if (faixas.length === 0) return;
    const proxima = (faixa + direcao + faixas.length) % faixas.length;
    const arquivo = faixas[proxima]?.arquivo ?? null;
    if (continuar || (audio && !audio.paused)) {
      if (arquivo === arquivoAtual) {
        // Lista com uma música só: recomeça a mesma.
        if (audio) audio.currentTime = 0;
        void audio?.play().catch(() => {});
      } else {
        tocarQuandoChegar.current = arquivo;
      }
    }
    setErro(null);
    setPreferencias((atual) => ({ ...atual, faixa: proxima }));
  }

  function ajustarVolume(novo: number) {
    const valor = Math.max(0, Math.min(100, novo));
    if (valor > 0) volumeAnterior.current = valor;
    setPreferencias((atual) => ({ ...atual, volume: valor }));
  }

  function alternarMudo() {
    ajustarVolume(volume === 0 ? volumeAnterior.current : 0);
  }

  return (
    <ContextoAudio.Provider
      value={{
        faixa,
        volume,
        tocando,
        faixas,
        repetirFaixa,
        erro,
        alternar,
        pular,
        alternarMudo,
        alternarRepeticao: () => setRepetirFaixa((atual) => !atual),
        ajustarVolume,
      }}
    >
      {children}
      <audio
        ref={audioRef}
        src={arquivoAtual}
        preload="none"
        loop={repetirFaixa}
        onPlay={() => {
          cancelarAutoplayRef.current();
          setTocando(true);
          setErro(null);
        }}
        onPause={() => setTocando(false)}
        onEnded={() => pular(1, true)}
        onError={(evento) => {
          const audio = evento.currentTarget;
          const src = audio.getAttribute("src");
          // Sem src (lista ainda trocando) não é falta de arquivo no R2.
          if (!src) return;
          if (jaTentouDeNovo.current !== src) {
            // Primeira falha desta faixa: tenta mais uma vez antes de avisar.
            jaTentouDeNovo.current = src;
            audio.load();
            void audio.play().catch(() => {});
            return;
          }
          setTocando(false);
          setErro("Faixa indisponível no R2.");
        }}
      />
    </ContextoAudio.Provider>
  );
}

export function MiniPlayer({ compacto = false }: { compacto?: boolean }) {
  const controle = useContext(ContextoAudio);
  if (!controle) throw new Error("MiniPlayer precisa estar dentro de ProvedorAudio.");
  const {
    faixa,
    faixas,
    volume,
    tocando,
    repetirFaixa,
    erro,
    alternar,
    pular,
    alternarMudo,
    alternarRepeticao,
    ajustarVolume,
  } = controle;

  return (
    <section
      className={compacto ? "cafe-player cafe-player--header" : "cafe-player"}
      aria-label="Player de música do café de estudos"
    >
      {tocando && (
        <div className="cafe-player-particulas" aria-hidden="true">
          <span>♪</span>
          <span>•</span>
          <span>♫</span>
          <span>•</span>
          <span>♪</span>
        </div>
      )}
      <div className="cafe-player-topo">
        <span>
          <Coffee size={13} aria-hidden="true" /> SOM ACOMPANHANTE
        </span>
        <span className={tocando ? "cafe-player-status ativo" : "cafe-player-status"}>
          <i aria-hidden="true" /> {tocando ? "tocando" : "pausado"}
        </span>
      </div>

      <div className="cafe-player-navegacao">
        <button
          type="button"
          className="cafe-player-salto"
          onClick={() => pular(-1)}
          title="Música anterior"
          aria-label="Música anterior"
        >
          <SkipBack size={16} fill="currentColor" />
        </button>
        <div className="cafe-player-nome" title={faixas[faixa]?.nome ?? "Carregando"}>
          <strong>{faixas[faixa]?.nome ?? "Carregando músicas..."}</strong>
          <small>playlist de estudos</small>
        </div>
        <button
          type="button"
          className="cafe-player-salto"
          onClick={() => pular(1)}
          title="Próxima música"
          aria-label="Próxima música"
        >
          <SkipForward size={16} fill="currentColor" />
        </button>
      </div>

      <div className="cafe-player-acoes" aria-label="Controles de reprodução">
        <div className="cafe-player-volume">
          <button
            type="button"
            className="cafe-player-icone"
            onClick={alternarMudo}
            title={volume === 0 ? "Restaurar volume" : "Silenciar (passe o mouse para ajustar)"}
            aria-label={volume === 0 ? "Restaurar volume" : "Silenciar áudio"}
          >
            {volume === 0 ? <VolumeX size={17} /> : <Volume2 size={17} />}
          </button>
          <div className="cafe-player-ajuste">
            <input
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={(event) => ajustarVolume(Number(event.target.value))}
              aria-label="Ajustar volume"
            />
            <span>{volume}%</span>
          </div>
        </div>
        <button
          type="button"
          className="cafe-player-tocar"
          onClick={alternar}
          title={tocando ? "Pausar música" : "Reproduzir música"}
          aria-label={tocando ? "Pausar música" : "Reproduzir música"}
        >
          {tocando ? (
            <Pause size={19} fill="currentColor" />
          ) : (
            <Play size={19} fill="currentColor" />
          )}
        </button>
        <button
          type="button"
          className={repetirFaixa ? "cafe-player-icone selecionado" : "cafe-player-icone"}
          onClick={alternarRepeticao}
          title={repetirFaixa ? "Repetição ativada" : "Repetir esta música"}
          aria-label={repetirFaixa ? "Desativar repetição" : "Repetir música"}
          aria-pressed={repetirFaixa}
        >
          <Repeat2 size={17} />
        </button>
      </div>
      {erro && (
        <p
          className="cafe-player-erro"
          role="status"
          title="Confira unidunedev-musicas/musics/ no Cloudflare R2"
        >
          {erro}
        </p>
      )}
    </section>
  );
}
