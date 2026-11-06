/** Contrato de notificacion /v1/audiencias (contactos, listas y supresiones). */
export type CanalAudiencia = 'EMAIL' | 'SMS';
export type MotivoSupresion = 'BAJA' | 'REBOTE' | 'QUEJA' | 'MANUAL';

export interface IContacto {
  id: number;
  email?: string | null;
  telefono?: string | null;
  nombre?: string | null;
  apellido?: string | null;
  documento?: string | null;
  atributos: Record<string, string>;
  suscrito_email: boolean;
  suscrito_sms: boolean;
  baja_email_at?: string | null;
  origen: 'MANUAL' | 'IMPORTACION' | 'API' | string;
  creado_por_nombre?: string | null;
  created_at?: string;
  updated_at?: string | null;
  /** Solo en el detalle. */
  listas?: number[] | null;
}

export interface IGuardarContacto {
  email?: string | null;
  telefono?: string | null;
  nombre?: string | null;
  apellido?: string | null;
  documento?: string | null;
  atributos?: Record<string, string>;
  suscrito_email?: boolean;
  suscrito_sms?: boolean;
  /** null/undefined al editar = no cambia. */
  listas?: number[] | null;
}

export interface IPagina<T> {
  contenido: T[];
  pagina: number;
  tamano: number;
  total: number;
}

export interface IFiltroContactos {
  q?: string;
  lista_id?: number;
  suscrito_email?: boolean;
  page?: number;
  size?: number;
}

export interface IImportarContactos {
  contactos: IGuardarContacto[];
  listas?: number[];
  actualizar_existentes: boolean;
}

export interface IResultadoImportacion {
  creados: number;
  actualizados: number;
  omitidos: number;
  errores: { fila: number; mensaje: string }[];
}

export interface ILista {
  id: number;
  nombre: string;
  descripcion?: string | null;
  contactos: number;
  creado_por_nombre?: string | null;
  created_at?: string;
}

export interface ISupresion {
  id: number;
  canal: CanalAudiencia;
  destino: string;
  motivo: MotivoSupresion;
  detalle?: string | null;
  campana_id?: number | null;
  creado_por_nombre?: string | null;
  created_at?: string;
}
