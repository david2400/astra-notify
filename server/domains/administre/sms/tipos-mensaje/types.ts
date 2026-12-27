/** Tipo de mensaje de SMS (notificacion: /api/notificacion/v1/admin/sms/tipos-mensaje; canal = canal_mensaje). */
export type CanalMensaje = 'SMS' | 'WHATSAPP';

export interface ITipoMensaje {
  id: number;
  /** Valor de tipo_mensaje en rutas y envíos (OTP, NORMAL, ...). */
  codigo: string;
  descripcion: string | null;
  canal: CanalMensaje;
  otp: boolean;
  masivo: boolean;
  eliminado: boolean;
}

export interface ICrearTipoMensaje {
  codigo: string;
  descripcion?: string | null;
  canal: CanalMensaje;
  otp?: boolean;
  masivo?: boolean;
}

/** El tipo se identifica por su código, que no se puede cambiar. */
export type IActualizarTipoMensaje = ICrearTipoMensaje;

export interface IFiltroTiposMensaje {
  canal?: CanalMensaje;
  otp?: boolean;
  masivo?: boolean;
}
