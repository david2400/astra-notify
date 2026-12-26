'use server';

import { handleError } from '@/server/lib/handlers';
import type { ActionResult } from '@/server/lib/types/action.type';
import type { IAvanceLote, ILoteColaAceptado } from '../cola';
import { envioSmsRepository } from './repository';
import type { IEnviarSms, IEnviarSmsLote, ISmsEnvio, ISmsLoteResultado, ISmsResultado } from './types';

/** Encola el SMS en notificacion y responde al aceptarlo ("en proceso"). */
export async function enviarSmsAction(payload: IEnviarSms, idempotencyKey?: string): Promise<ActionResult<ISmsResultado>> {
  try {
    return { success: true, data: await envioSmsRepository.enviar(payload, idempotencyKey) };
  } catch (error) {
    return handleError(error);
  }
}

/** Estado actual de un SMS de la cola (la pantalla lo consulta hasta que termina). */
export async function consultarSmsAction(envioId: string): Promise<ActionResult<ISmsResultado>> {
  try {
    return { success: true, data: await envioSmsRepository.resultado(envioId) };
  } catch (error) {
    return handleError(error);
  }
}

export async function enviarSmsLoteAction(payload: IEnviarSmsLote): Promise<ActionResult<ISmsLoteResultado>> {
  try {
    return { success: true, data: await envioSmsRepository.enviarLote(payload) };
  } catch (error) {
    return handleError(error);
  }
}

/** Avance de un lote de la cola; con el resultado por destinatario al terminar o si se pide el detalle. */
export async function avanceSmsLoteAction(
  lote: Pick<ILoteColaAceptado, 'lote_id' | 'envios' | 'total_destinatarios' | 'total_envios'>,
  plantilla?: string | null,
  detalle = false,
): Promise<ActionResult<IAvanceLote<ISmsLoteResultado>>> {
  try {
    const aceptado: ILoteColaAceptado = { ...lote, canal: 'SMS', duplicado: false };
    return { success: true, data: await envioSmsRepository.avanceLote(aceptado, plantilla ?? undefined, detalle) };
  } catch (error) {
    return handleError(error);
  }
}

/** Detalle de entrega en sms_gateway (historial). */
export async function obtenerEnvioSmsAction(envioId: string): Promise<ActionResult<ISmsEnvio>> {
  try {
    return { success: true, data: await envioSmsRepository.detalle(envioId) };
  } catch (error) {
    return handleError(error);
  }
}
