'use server';

import { cambiandoCatalogo } from '@/server/lib/cache-empresa';
import { handleError } from '@/server/lib/handlers';
import type { ActionResult } from '@/server/lib/types/action.type';
import { rutaRepository } from './repository';
import type { ICrearRuta, IFiltroRutaEfectiva, IReemplazarPasos, IRutaEfectiva, IRutaGuardada } from './types';

export async function crearRutaAction(payload: ICrearRuta): Promise<ActionResult<IRutaGuardada>> {
  try {
    return { success: true, data: await cambiandoCatalogo('sms', () => rutaRepository.create(payload)) };
  } catch (error) {
    return handleError(error);
  }
}

export async function reemplazarPasosAction(payload: IReemplazarPasos): Promise<ActionResult<IRutaGuardada>> {
  try {
    return { success: true, data: await cambiandoCatalogo('sms', () => rutaRepository.reemplazarPasos(payload)) };
  } catch (error) {
    return handleError(error);
  }
}

export async function eliminarRutaAction(id: number): Promise<ActionResult> {
  try {
    await cambiandoCatalogo('sms', () => rutaRepository.delete(id));
    return { success: true, data: undefined };
  } catch (error) {
    return handleError(error);
  }
}

export async function cambiarEstadoRutaAction(id: number, eliminado: boolean): Promise<ActionResult<IRutaGuardada>> {
  try {
    return { success: true, data: await cambiandoCatalogo('sms', () => rutaRepository.cambiarEstado(id, { eliminado })) };
  } catch (error) {
    return handleError(error);
  }
}

export async function obtenerRutaEfectivaAction(filtro: IFiltroRutaEfectiva): Promise<ActionResult<IRutaEfectiva>> {
  try {
    return { success: true, data: await rutaRepository.efectiva(filtro) };
  } catch (error) {
    return handleError(error);
  }
}

export async function cambiarCodigoRutaAction(id: number, codigo: string | null): Promise<ActionResult<IRutaGuardada>> {
  try {
    return { success: true, data: await cambiandoCatalogo('sms', () => rutaRepository.cambiarCodigo(id, codigo)) };
  } catch (error) {
    return handleError(error);
  }
}
