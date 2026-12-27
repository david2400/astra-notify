'use server';

import {
  actualizarTipoMensajeAction,
  cambiarEstadoTipoMensajeAction,
  crearTipoMensajeAction,
  eliminarTipoMensajeAction,
} from '@/server/domains/administre/sms/tipos-mensaje';
import type { IActualizarTipoMensaje, ICrearTipoMensaje } from '@/server/domains/administre/sms/tipos-mensaje';

export async function crearTipoMensajeServerAction(payload: ICrearTipoMensaje) {
  return crearTipoMensajeAction(payload);
}

export async function actualizarTipoMensajeServerAction(payload: IActualizarTipoMensaje) {
  return actualizarTipoMensajeAction(payload);
}

export async function eliminarTipoMensajeServerAction(codigo: string) {
  return eliminarTipoMensajeAction(codigo);
}

export async function cambiarEstadoTipoMensajeServerAction(codigo: string, eliminado: boolean) {
  return cambiarEstadoTipoMensajeAction(codigo, eliminado);
}
