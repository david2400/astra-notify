'use server';

import {
  actualizarCampanaAction,
  cancelarCampanaAction,
  crearCampanaAction,
  desprogramarCampanaAction,
  eliminarCampanaAction,
  programarCampanaAction,
  progresoCampanaAction,
  pruebaCampanaAction,
  validarCampanaAction,
  type IGuardarCampana,
} from '@/server/domains/administre/campanas';

export async function crearCampanaServerAction(p: IGuardarCampana) {
  return crearCampanaAction(p);
}
export async function actualizarCampanaServerAction(id: number, p: IGuardarCampana) {
  return actualizarCampanaAction(id, p);
}
export async function eliminarCampanaServerAction(id: number) {
  return eliminarCampanaAction(id);
}
export async function validarCampanaServerAction(id: number) {
  return validarCampanaAction(id);
}
export async function programarCampanaServerAction(id: number, fecha?: string | null) {
  return programarCampanaAction(id, fecha);
}
export async function desprogramarCampanaServerAction(id: number) {
  return desprogramarCampanaAction(id);
}
export async function cancelarCampanaServerAction(id: number) {
  return cancelarCampanaAction(id);
}
export async function pruebaCampanaServerAction(id: number, emails: string[]) {
  return pruebaCampanaAction(id, emails);
}
export async function progresoCampanaServerAction(id: number) {
  return progresoCampanaAction(id);
}
