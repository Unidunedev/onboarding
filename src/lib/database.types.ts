// Tipos das tabelas públicas (supabase/migrations/).
export type Database = {
  public: {
    Tables: {
      inscricoes: {
        Row: {
          id: string;
          created_at: string;
          github_username: string;
          nome: string;
          avatar: string;
          periodo: string;
          areas: string[];
          frase: string;
          ideia_projeto: string;
          ideia_texto: string;
          sugestao_nome: string;
          estilo_artistico: string;
        };
        Insert: {
          id?: string;
          created_at?: string;
          github_username: string;
          nome: string;
          avatar: string;
          periodo: string;
          areas: string[];
          frase?: string;
          ideia_projeto: string;
          ideia_texto?: string;
          sugestao_nome?: string;
          estilo_artistico: string;
        };
        Update: Partial<Database["public"]["Tables"]["inscricoes"]["Insert"]>;
        Relationships: [];
      };
      medos: {
        Row: { id: string; created_at: string; medos: string[] };
        Insert: { id?: string; created_at?: string; medos: string[] };
        Update: Partial<Database["public"]["Tables"]["medos"]["Insert"]>;
        Relationships: [];
      };
      encomendas: {
        Row: {
          id: string;
          usuario: string;
          github: string;
          partida: "zero" | "comecando" | "trabalho" | "experiente";
          destino: string;
          minutos_por_dia: 15 | 30 | 45 | 60;
          dias_por_semana: number;
          horario: "manha" | "almoco" | "tarde" | "noite";
          semanas: 4 | 8 | 12;
          fora: boolean;
          medos: string[];
          medo_texto: string | null;
          porque: string | null;
          estado: "assando" | "pronta" | "cancelada";
          criada_em: string;
          pronta_em: string | null;
        };
        Insert: {
          id?: string;
          usuario: string;
          /** Preenchido pelo servidor a partir do login do GitHub; o que vier daqui é ignorado. */
          github?: string;
          partida: "zero" | "comecando" | "trabalho" | "experiente";
          destino: string;
          minutos_por_dia: 15 | 30 | 45 | 60;
          dias_por_semana: number;
          horario: "manha" | "almoco" | "tarde" | "noite";
          semanas: 4 | 8 | 12;
          fora?: boolean;
          medos?: string[];
          medo_texto?: string | null;
          porque?: string | null;
        };
        Update: never;
        Relationships: [];
      };
      alimentadas: {
        Row: {
          usuario: string;
          dia: string;
          segundos: number;
          meta_segundos: number;
          ultima_batida: string | null;
          aulas: string[];
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      escola_alunos: {
        Row: EscolaFicha;
        Insert: never;
        Update: never;
        Relationships: [];
      };
      escola_mensagens: {
        Row: {
          id: number;
          sala: "portao" | "praca";
          usuario: string;
          github: string;
          texto: string;
          criada_em: string;
        };
        Insert: { sala: "portao" | "praca"; texto: string };
        Update: never;
        Relationships: [];
      };
      escola_duplas: { Row: EscolaDupla; Insert: never; Update: never; Relationships: [] };
      escola_dupla_mensagens: {
        Row: MensagemDaDupla;
        Insert: never;
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      resumo_inscricoes: {
        Args: Record<string, never>;
        Returns: { total: number; areas: Record<string, number> };
      };
      resumo_medos: {
        Args: Record<string, never>;
        Returns: { total: number; medos: Record<string, number> };
      };
      alimentar_fermento: {
        Args: { p_aula?: string | null };
        Returns: { dia: string; segundos: number; meta_segundos: number } | null;
      };
      retirar_bolo: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      cancelar_encomenda: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      confeitaria: {
        Args: Record<string, never>;
        Returns: {
          no_forno: number;
          confeiteiros: { github: string; bolos: number; destino: string; ultimo: string }[];
        };
      };
      fermento_publico: {
        Args: { p_github: string };
        Returns: {
          destino: string;
          semanas: 4 | 8 | 12;
          dias_por_semana: number;
          minutos_por_dia: 15 | 30 | 45 | 60;
          estado: "assando" | "pronta";
          criada_em: string;
          pronta_em: string | null;
          bolos: number;
          dias: { dia: string; segundos: number; meta_segundos: number }[];
        } | null;
      };
      escola_minha_ficha: { Args: Record<string, never>; Returns: EscolaFicha };
      escola_salvar_avatarzinho: {
        Args: {
          p_avatarzinho: string;
          p_roupa?: string | null;
          p_custom?: EscolaAvatarCustom | null;
        };
        Returns: EscolaFicha;
      };
      escola_abrir_carta: { Args: Record<string, never>; Returns: EscolaFicha };
      escola_ler_borra: { Args: Record<string, never>; Returns: EscolaNumeros };
      escola_pontos_da_leitura: {
        Args: { p_numeros: EscolaNumeros; p_respostas: string[] };
        Returns: Record<EscolaCasa, number>;
      };
      escola_escolher_casa: {
        Args: { p_respostas: string[]; p_sussurro?: EscolaCasa | null };
        Returns: EscolaFicha;
      };
      escola_jurar: {
        Args: { p_juramento: string; p_trilha: string; p_publico: boolean };
        Returns: EscolaFicha;
      };
      escola_turma: {
        Args: Record<string, never>;
        Returns: {
          github: string;
          avatarzinho: string | null;
          roupa: string | null;
          avatar_custom: EscolaAvatarCustom | null;
          carta_aberta: boolean;
          casa: EscolaCasa | null;
          trilha: string | null;
          juramento: string | null;
        }[];
      };
      escola_placar: {
        Args: Record<string, never>;
        Returns: {
          alunos: number;
          com_casa: number;
          juramentos: number;
          casas: Record<EscolaCasa, number>;
        };
      };
      escola_dupla_atual: { Args: Record<string, never>; Returns: EscolaDupla[] };
      escola_convidar_dupla: { Args: { p_github: string }; Returns: EscolaDupla };
      escola_responder_dupla: {
        Args: { p_sala: number; p_acao: AcaoDaDupla };
        Returns: EscolaDupla;
      };
      escola_enviar_dupla: {
        Args: { p_sala: number; p_texto: string };
        Returns: MensagemDaDupla;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type EscolaCasa = "deploy" | "pair" | "forca" | "recursao";

export type AcaoDaDupla = "aceitar" | "recusar" | "sair";

export type EscolaDupla = {
  id: number;
  autor: string;
  convidado: string;
  autor_github: string;
  convidado_github: string;
  expira_em: string;
  autor_aceitou_em: string | null;
  convidado_aceitou_em: string | null;
  iniciada_em: string | null;
  recusada_em: string | null;
  autor_saiu_em: string | null;
  convidado_saiu_em: string | null;
};

export type MensagemDaDupla = {
  id: number;
  sala: number;
  github: string;
  texto: string;
  criada_em: string;
};

/** O que a xícara lê dos estudos do próprio aluno. */
export type EscolaNumeros = {
  dias: number;
  dias_completos: number;
  aulas: number;
  trilhas: number;
  noite: number;
  bolos: number;
  comecou_do_zero: boolean;
};

/** A ficha do aluno na Escola (supabase/migrations/0008_escola_2027.sql). */
export type EscolaFicha = {
  usuario: string;
  github: string;
  avatarzinho: string | null;
  roupa: string | null;
  avatar_custom: EscolaAvatarCustom | null;
  carta_aberta_em: string | null;
  casa: EscolaCasa | null;
  leitura: {
    numeros: EscolaNumeros;
    pontos: Record<EscolaCasa, number>;
    respostas: string[];
    sussurro: EscolaCasa | null;
  } | null;
  casa_em: string | null;
  juramento: string | null;
  trilha: string | null;
  juramento_publico: boolean;
  juramento_em: string | null;
  criado_em: string;
  atualizado_em: string;
};

/** As peças do avatarzinho montado à mão (a opção "Customizado"). */
export type EscolaAvatarCustom = {
  cabelo: string;
  cor: number;
  pele: number;
  roupa: number;
  detalhe: string;
};
