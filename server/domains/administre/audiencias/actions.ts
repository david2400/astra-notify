'use server';

import { handleError } from '@/server/lib/handlers';
import type { ActionResult } from '@/server/lib/types/action.type';
import { audienciasRepository as repo } from './repository';
import type {
  CanalAudiencia,
  IContacto,
  IFiltroContactos,
  IGuardarContacto,
  IImportarContactos,
  ILista,
  IPagina,
  IResultadoImportacion,
  ISupresion,
  MotivoSupresion,
} from './types';

async function ejecutar<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await fn() };
  } catch (error) {
    return handleError(error);
  }
}

export async function buscarContactosAction(f: IFiltroContactos): Promise<ActionResult<IPagina<IContacto>>> {
  return ejecutar(() => repo.contactos(f));
}
export async function obtenerContactoAction(id: number): Promise<ActionResult<IContacto>> {
  return ejecutar(() => repo.contacto(id));
}
export async function crearContactoAction(p: IGuardarContacto): Promise<ActionResult<IContacto>> {
  return ejecutar(() => repo.crearContacto(p));
}
export async function actualizarContactoAction(id: number, p: IGuardarContacto): Promise<ActionResult<IContacto>> {
  return ejecutar(() => repo.actualizarContacto(id, p));
}
export async function eliminarContactoAction(id: number): Promise<ActionResult<void>> {
  return ejecutar(() => repo.eliminarContacto(id));
}
export async function importarContactosAction(p: IImportarContactos): Promise<ActionResult<IResultadoImportacion>> {
  return ejecutar(() => repo.importar(p));
}
export async function listasAction(): Promise<ActionResult<ILista[]>> {
  return ejecutar(() => repo.listas());
}
export async function crearListaAction(nombre: string, descripcion?: string | null): Promise<ActionResult<ILista>> {
  return ejecutar(() => repo.crearLista(nombre, descripcion));
}
export async function actualizarListaAction(id: number, nombre: string, descripcion?: string | null): Promise<ActionResult<ILista>> {
  return ejecutar(() => repo.actualizarLista(id, nombre, descripcion));
}
export async function eliminarListaAction(id: number): Promise<ActionResult<void>> {
  return ejecutar(() => repo.eliminarLista(id));
}
export async function agregarAListaAction(id: number, ids: number[]): Promise<ActionResult<{ agregados: number }>> {
  return ejecutar(() => repo.agregarALista(id, ids));
}
export async function quitarDeListaAction(id: number, ids: number[]): Promise<ActionResult<{ quitados: number }>> {
  return ejecutar(() => repo.quitarDeLista(id, ids));
}
export async function supresionesAction(f: { canal?: CanalAudiencia; q?: string; page?: number; size?: number }): Promise<ActionResult<IPagina<ISupresion>>> {
  return ejecutar(() => repo.supresiones(f));
}
export async function suprimirAction(p: { canal: CanalAudiencia; destino: string; motivo?: MotivoSupresion; detalle?: string | null }): Promise<ActionResult<ISupresion>> {
  return ejecutar(() => repo.suprimir(p));
}
export async function quitarSupresionAction(id: number): Promise<ActionResult<void>> {
  return ejecutar(() => repo.quitarSupresion(id));
}
