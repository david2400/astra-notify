import 'server-only';

import { notificacionFetch } from '@/server/lib/server-fetch';
import type { EstadoCola } from './sms/types';

/**
 * Cola de envíos asíncronos de notificacion (/api/notificacion/v1/envios, JSON snake_case).
 * Los envíos se crean con POST /v1/envios/{sms|email}[/lote] (202) y se consultan por id.
 */
export interface IEnvioColaAceptado {
  envio_id: string;
  estado: EstadoCola;
  canal: 'SMS' | 'EMAIL';
  /** true = ya existía un envío con la misma idempotency_key. */
  duplicado: boolean;
  referencia?: string | null;
  proximo_intento?: string | null;
  created_at?: string | null;
}

export interface ILoteColaAceptado {
  lote_id: string;
  canal: 'SMS' | 'EMAIL';
  total_destinatarios: number;
  /** Envíos de la cola (bloques) en que se dividió el lote. */
  total_envios: number;
  duplicado: boolean;
  /** Ids de esos envíos en orden (notificacion los omite si son más de 100). */
  envios?: string[] | null;
}

export interface IEnvioCola {
  envio_id: string;
  canal: 'SMS' | 'EMAIL';
  /** SMS_ENVIO, SMS_LOTE, EMAIL_ENVIO, EMAIL_LOTE. */
  operacion: string;
  estado: EstadoCola;
  prioridad?: number;
  intentos?: number;
  max_intentos?: number;
  proximo_intento?: string | null;
  lote_id?: string | null;
  referencia?: string | null;
  idempotency_key?: string | null;
  /** Id del envío (o lote) en el gateway. */
  gateway_envio_id?: string | null;
  codigo_error?: string | null;
  detalle_error?: string | null;
  /** Última respuesta del gateway (JSON). */
  resultado?: unknown;
  /** Detalle consultado en vivo en el gateway (solo con detalle_gateway=true). */
  gateway?: unknown;
  vence_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  finalizado_at?: string | null;
}

export interface ILoteCola {
  lote_id: string;
  total_envios: number;
  pendientes: number;
  finalizado: boolean;
  por_estado: Record<string, number>;
}

export const ESTADOS_FINALES: ReadonlySet<EstadoCola> = new Set<EstadoCola>(['ENVIADO', 'ACEPTADO', 'PARCIAL', 'FALLIDO', 'CANCELADO']);

/** Bloques de un lote que se consultan uno a uno para armar el resultado por destinatario. */
export const MAX_BLOQUES_CONSULTA = 100;

/** Avance de un lote por bloques; con `resultado` cuando terminó o si se pidió el detalle. */
export interface IAvanceLote<T> {
  total_envios: number;
  procesados: number;
  resultado?: T;
}

/** Avance del lote con una sola consulta, sea cual sea su tamaño. */
export function consultarLote(loteId: string): Promise<ILoteCola> {
  return notificacionFetch.get<ILoteCola>(`/v1/envios/lotes/${encodeURIComponent(loteId)}`, { revalidate: 0 });
}
