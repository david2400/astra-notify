'use server';

import { handleError } from '@/server/lib/handlers';
import type { ActionResult } from '@/server/lib/types/action.type';
import { campanasRepository as repo } from './repository';
import type { ICampana, IGuardarCampana, IProgresoCampana, IValidacionCampana } from './types';

async function ejecutar<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await fn() };
  } catch (error) {
    return handleError(error);
  }
}

export async function crearCampanaAction(p: IGuardarCampana): Promise<ActionResult<ICampana>> {
  return ejecutar(() => repo.crear(p));
}
export async function actualizarCampanaAction(id: number, p: IGuardarCampana): Promise<ActionResult<ICampana>> {
  return ejecutar(() => repo.actualizar(id, p));
}
export async function eliminarCampanaAction(id: number): Promise<ActionResult<void>> {
  return ejecutar(() => repo.eliminar(id));
}
export async function validarCampanaAction(id: number): Promise<ActionResult<IValidacionCampana>> {
  return ejecutar(() => repo.validar(id));
}
export async function programarCampanaAction(id: number, fecha?: string | null): Promise<ActionResult<ICampana>> {
  return ejecutar(() => repo.programar(id, fecha));
}
export async function desprogramarCampanaAction(id: number): Promise<ActionResult<ICampana>> {
  return ejecutar(() => repo.desprogramar(id));
}
export async function cancelarCampanaAction(id: number): Promise<ActionResult<ICampana>> {
  return ejecutar(() => repo.cancelar(id));
}
export async function pruebaCampanaAction(id: number, emails: string[]): Promise<ActionResult<{ encolados: number }>> {
  return ejecutar(() => repo.prueba(id, emails));
}
export async function progresoCampanaAction(id: number): Promise<ActionResult<IProgresoCampana>> {
  return ejecutar(() => repo.progreso(id));
}
