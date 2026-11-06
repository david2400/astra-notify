'use server';

import {
  actualizarContactoAction,
  actualizarListaAction,
  agregarAListaAction,
  buscarContactosAction,
  crearContactoAction,
  crearListaAction,
  eliminarContactoAction,
  eliminarListaAction,
  importarContactosAction,
  listasAction,
  obtenerContactoAction,
  quitarDeListaAction,
  quitarSupresionAction,
  supresionesAction,
  suprimirAction,
  type CanalAudiencia,
  type IFiltroContactos,
  type IGuardarContacto,
  type IImportarContactos,
  type MotivoSupresion,
} from '@/server/domains/administre/audiencias';

export async function buscarContactosServerAction(f: IFiltroContactos) {
  return buscarContactosAction(f);
}
export async function obtenerContactoServerAction(id: number) {
  return obtenerContactoAction(id);
}
export async function crearContactoServerAction(p: IGuardarContacto) {
  return crearContactoAction(p);
}
export async function actualizarContactoServerAction(id: number, p: IGuardarContacto) {
  return actualizarContactoAction(id, p);
}
export async function eliminarContactoServerAction(id: number) {
  return eliminarContactoAction(id);
}
export async function importarContactosServerAction(p: IImportarContactos) {
  return importarContactosAction(p);
}
export async function listasServerAction() {
  return listasAction();
}
export async function crearListaServerAction(nombre: string, descripcion?: string | null) {
  return crearListaAction(nombre, descripcion);
}
export async function actualizarListaServerAction(id: number, nombre: string, descripcion?: string | null) {
  return actualizarListaAction(id, nombre, descripcion);
}
export async function eliminarListaServerAction(id: number) {
  return eliminarListaAction(id);
}
export async function agregarAListaServerAction(id: number, ids: number[]) {
  return agregarAListaAction(id, ids);
}
export async function quitarDeListaServerAction(id: number, ids: number[]) {
  return quitarDeListaAction(id, ids);
}
export async function supresionesServerAction(f: { canal?: CanalAudiencia; q?: string; page?: number; size?: number }) {
  return supresionesAction(f);
}
export async function suprimirServerAction(p: { canal: CanalAudiencia; destino: string; motivo?: MotivoSupresion; detalle?: string | null }) {
  return suprimirAction(p);
}
export async function quitarSupresionServerAction(id: number) {
  return quitarSupresionAction(id);
}
