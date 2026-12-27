/** Rutas de SMS (notificacion: /api/notificacion/v1/admin/sms/rutas). */
export interface IPaso {
  id?: number;
  /** 1 = principal, 2.. = respaldo. */
  orden: number;
  cuenta_id: number;
  cuenta_codigo: string;
  proveedor_codigo: string;
  max_intentos: number;
  espera_ms: number;
}

export interface IRuta {
  id: number;
  /** Código para pedir la ruta en el envío (campo `ruta` de /v1/envios/sms); null = sin código. */
  codigo: string | null;
  /** null = ruta del endpoint central (/v1/sms/send). */
  proveedor_id: number | null;
  /** CENTRAL o código del proveedor. */
  proveedor_codigo: string;
  tipo_mensaje_id: number;
  tipo_mensaje: string;
  pasos: IPaso[];
  eliminado: boolean;
}

/** En el orden de fallback. La cuenta va por código. */
export interface IPasoPayload {
  cuenta: string;
  max_intentos?: number;
  espera_ms?: number;
}

export interface ICrearRuta {
  /** Opcional, único por canal (se guarda en mayúsculas). */
  codigo?: string | null;
  /** Código del proveedor; null = central. */
  proveedor: string | null;
  /** Código del tipo de mensaje. */
  tipo_mensaje: string;
  pasos: IPasoPayload[];
}

export interface IReemplazarPasos {
  ruta_id: number;
  pasos: IPasoPayload[];
}

/** Lo que devuelve guardar una ruta; la pantalla vuelve a leer la lista. */
export type IRutaGuardada = Pick<IRuta, 'id' | 'codigo'>;

export interface IFiltroRutas {
  proveedor_id?: number;
  central?: boolean;
  tipo_mensaje?: string;
}

export interface IPasoEfectivo {
  orden: number;
  proveedor: string;
  cuenta: string;
  max_intentos: number;
  espera_ms: number;
  credenciales_ok: boolean;
  implementado: boolean;
}

export interface IRutaEfectiva {
  proveedor: string;
  tipo_mensaje: string;
  /** false: no hay ruta activa con pasos y el envío respondería 422. */
  configurada: boolean;
  /** Motivo cuando no está configurada (RUTA_NO_CONFIGURADA, TIPO_SIN_MOTOR, ...). */
  codigo_error?: string | null;
  detalle?: string | null;
  pasos: IPasoEfectivo[];
  advertencias: string[];
}

export interface IFiltroRutaEfectiva {
  /** Código del proveedor; vacío = central. */
  proveedor?: string;
  tipo_mensaje: string;
}
