'use server';

import { handleError } from '@/server/lib/handlers';
import type { ActionResult } from '@/server/lib/types/action.type';
import type { IAvanceLote, ILoteColaAceptado } from '../cola';
import { envioEmailNotifRepository } from './repository';
import type { IEmailLoteResultado, IEmailResultado, IEnviarEmail, IEnviarEmailLote } from './types';

export async function enviarEmailAction(payload: IEnviarEmail): Promise<ActionResult<IEmailResultado>> {
  try {
    return { success: true, data: await envioEmailNotifRepository.enviar(payload) };
  } catch (error) {
    return handleError(error);
  }
}

export async function enviarEmailLoteAction(payload: IEnviarEmailLote): Promise<ActionResult<IEmailLoteResultado>> {
  try {
    return { success: true, data: await envioEmailNotifRepository.enviarLote(payload) };
  } catch (error) {
    return handleError(error);
  }
}

/** Estado actual de un correo de la cola (la pantalla lo consulta hasta que termina). */
export async function consultarEmailAction(envioId: string): Promise<ActionResult<IEmailResultado>> {
  try {
    return { success: true, data: await envioEmailNotifRepository.resultado(envioId) };
  } catch (error) {
    return handleError(error);
  }
}

/** Avance de un lote de correo; con aceptados, rechazados y errores al terminar. */
export async function avanceEmailLoteAction(
  lote: Pick<ILoteColaAceptado, 'lote_id' | 'envios' | 'total_destinatarios' | 'total_envios' | 'duplicado'>,
): Promise<ActionResult<IAvanceLote<IEmailLoteResultado>>> {
  try {
    return { success: true, data: await envioEmailNotifRepository.avanceLote({ ...lote, canal: 'EMAIL' }) };
  } catch (error) {
    return handleError(error);
  }
}
