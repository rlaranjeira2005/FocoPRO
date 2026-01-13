export interface Atividade {
  id: string;
  tipoDesporto: string;
  data: string;
  duracao: number;
  local: string;
  intensidade: 'baixa' | 'moderada' | 'alta';
  observacoes?: string;
  favorita: boolean;
  createdAt: string;
}

export interface Usuario {
  id: string;
  nome: string;
  senha: string;
  fotoPerfil?: string;
}