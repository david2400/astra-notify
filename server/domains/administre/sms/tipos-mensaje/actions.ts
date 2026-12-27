'use server';

import { cambiandoCatalogo } from '@/server/lib/cache-empresa';
import { handleError } from '@/server/lib/handlers';
import type { ActionResult } from '@/server/lib/types/action.type';
import { tipoMensajeRepository } from './repository';
import type { IActualizarTipoMensaje, ICrearTipoMensaje, ITipoMensaje } from './types';

export async function crearTipoMensajeAction(payload: ICrearTipoMensaje): Promise<ActionResult<ITipoMensaje>> {
  try {
    return { success: true, data: await cambiandoCatalogo('sms', () => tipoMensajeRepository.create(payload)) };
  } catch (error) {
    return handleError(error);
  }
}

export async function actualizarTipoMensajeAction(
  payload: IActualizarTipoMensaje,
): Promise<ActionResult<ITipoMensaje>> {
  try {
    return { success: true, data: await cambiandoCatalogo('sms', () => tipoMensajeRepository.update(payload)) };
  } catch (error) {
    return handleError(error);
  }
}

export async function eliminarTipoMensajeAction(codigo: string): Promise<ActionResult> {
  try {
    await cambiandoCatalogo('sms', () => tipoMensajeRepository.delete(codigo));
    return { success: true, data: undefined };
  } catch (error) {
    return handleError(error);
  }
}

export async function cambiarEstadoTipoMensajeAction(
  codigo: string,
  eliminado: boolean,
): Promise<ActionResult<ITipoMensaje>> {
  try {
    return { success: true, data: await cambiandoCatalogo('sms', () => tipoMensajeRepository.cambiarEstado(codigo, { eliminado })) };
  } catch (error) {
    return handleError(error);
  }
}
