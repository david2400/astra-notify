/** Contrato de notificacion /v1/campanas. */
export type EstadoCampana = 'BORRADOR' | 'PROGRAMADA' | 'ENVIANDO' | 'ENVIADA' | 'FALLIDA' | 'CANCELADA';

export interface ICampana {
  id: number;
  nombre: string;
  descripcion?: string | null;
  canal: 'EMAIL';
  plantilla: string;
  tipo_mensaje?: string | null;
  listas: number[];
  variables: Record<string, string>;
  estado: EstadoCampana;
  programada_para?: string | null;
  iniciada_at?: string | null;
  finalizada_at?: string | null;
  audiencia_total?: number | null;
  excluidos_sin_destino?: number | null;
  excluidos_no_suscritos?: number | null;
  excluidos_suprimidos?: number | null;
  encolados?: number | null;
  lotes?: string[] | null;
  error?: string | null;
  /** Etiqueta de los envíos en email_gateway (estadísticas por campaña). */
  etiqueta: string;
  creado_por_nombre?: string | null;
  lanzado_por_nombre?: string | null;
  created_at?: string;
  updated_at?: string | null;
}

export interface IGuardarCampana {
  nombre: string;
  descripcion?: string | null;
  plantilla: string;
  tipo_mensaje?: string | null;
  listas: number[];
  variables?: Record<string, string>;
}

export interface IVariablePlantilla {
  nombre: string;
  obligatoria: boolean;
  valor_defecto?: string | null;
}

export interface IValidacionCampana {
  ok: boolean;
  audiencia: { total: number; sin_destino: number; no_suscritos: number; suprimidos: number; enviables: number };
  plantilla?: {
    codigo: string;
    nombre: string;
    tipo_mensaje?: string | null;
    activa: boolean;
    version_publicada?: number | null;
    variables: IVariablePlantilla[];
  } | null;
  problemas: string[];
  advertencias: string[];
  variables_sin_dato: Record<string, number>;
}

export interface IProgresoCampana {
  envios: number;
  pendientes: number;
  finalizado: boolean;
  por_estado: Record<string, number>;
}
