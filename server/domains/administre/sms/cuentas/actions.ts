'use server';

import { cambiandoCatalogo } from '@/server/lib/cache-empresa';
import { handleError } from '@/server/lib/handlers';
import type { ActionResult } from '@/server/lib/types/action.type';
import { cuentaRepository } from './repository';
import type { IActualizarCuenta, ICrearCuenta, ICuentaGuardada } from './types';

export async function crearCuentaAction(payload: ICrearCuenta): Promise<ActionResult<ICuentaGuardada>> {
  try {
    return { success: true, data: await cambiandoCatalogo('sms', () => cuentaRepository.create(payload)) };
  } catch (error) {
    return handleError(error);
  }
}

export async function actualizarCuentaAction(payload: IActualizarCuenta): Promise<ActionResult<ICuentaGuardada>> {
  try {
    return { success: true, data: await cambiandoCatalogo('sms', () => cuentaRepository.update(payload)) };
  } catch (error) {
    return handleError(error);
  }
}

export async function cambiarEstadoCuentaAction(codigo: string, eliminado: boolean): Promise<ActionResult<ICuentaGuardada>> {
  try {
    return { success: true, data: await cambiandoCatalogo('sms', () => cuentaRepository.cambiarEstado(codigo, { eliminado })) };
  } catch (error) {
    return handleError(error);
  }
}
