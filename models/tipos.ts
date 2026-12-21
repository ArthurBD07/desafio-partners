export type Papel = "secretaria" | "editor" | "jornalista" | "gestor";
export type Perfil = {
  id: string;
  nome: string;
  papel: Papel;
  secretaria_id: string | null;
};
export type Secretaria = { id: string; nome: string };
export type Pauta = {
  id: string;
  secretaria_id: string;
  autor_id: string;
  calendario_id: string;
  revisao: number;
  titulo: string;
  descricao: string;
  porta_voz: string;
  telefone: string;
  tipo: "evento" | "informacao";
  data_evento: string | null;
  local_evento: string | null;
  justificativa: string | null;
  canal: string;
  status: "enviada" | "devolvida" | "em_producao" | "publicada" | "arquivada";
  jornalista_id: string | null;
  link_publicacao: string | null;
  enviada_em: string;
  fila_vence_em: string | null;
  primeira_resposta_vence_em: string;
  primeira_resposta_em: string | null;
  primeira_resposta_no_prazo: boolean | null;
  aprovada_em: string | null;
  arquivada_em: string | null;
  publicada_em: string | null;
  decisao_encerrada_em: string | null;
  dias_decisao: number | null;
  periodo_secom_iniciado_em: string | null;
};
export type Avaliacao = {
  dias: number;
  no_prazo: boolean;
  envio: string;
  evento: string;
  calendario_id: string;
};
export type Evento = {
  id: string;
  pauta_id: string;
  autor_id: string;
  autor_nome: string;
  tipo: string;
  texto: string | null;
  ocorrido_em: string;
  status_anterior: string | null;
  status_novo: string;
  detalhes: {
    jornalista_nome?: string;
    briefing?: Record<string, unknown>;
    alteracoes?: Record<string, { anterior: unknown; novo: unknown }>;
    avaliacao?: Avaliacao;
    periodo?: {
      inicio: string;
      fim: string;
      vencimento: string;
      atrasado: boolean;
    };
  };
};
