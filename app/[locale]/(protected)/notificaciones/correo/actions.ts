'use server';

import {
  avanceEmailLoteAction,
  consultarEmailAction,
  enviarEmailAction,
  enviarEmailLoteAction,
  type IEnviarEmail,
  type IEnviarEmailLote,
} from '@/server/domains/notificaciones/email';
import {
  obtenerPlantillaEmailAction,
  previsualizarPlantillaEmailAction,
  type IPrevisualizarPlantilla,
} from '@/server/domains/administre/email/plantillas';

export async function enviarEmailServerAction(payload: IEnviarEmail) {
  return enviarEmailAction(payload);
}

export async function enviarEmailLoteServerAction(payload: IEnviarEmailLote) {
  return enviarEmailLoteAction(payload);
}

export async function consultarEmailServerAction(envioId: string) {
  return consultarEmailAction(envioId);
}

export async function avanceEmailLoteServerAction(lote: {
  lote_id: string;
  envios: string[];
  total_destinatarios: number;
  total_envios: number;
  duplicado: boolean;
}) {
  return avanceEmailLoteAction(lote);
}

/** Detalle de la plantilla (incluye variables; el listado no las trae). */
export async function obtenerPlantillaCorreoServerAction(codigo: string) {
  return obtenerPlantillaEmailAction(codigo);
}

export async function previsualizarPlantillaCorreoServerAction(payload: IPrevisualizarPlantilla) {
  return previsualizarPlantillaEmailAction(payload);
}
