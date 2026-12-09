'use server';

import { bajasRepository, TOKEN_BAJA, type IEstadoBaja } from '@/server/domains/bajas';

/** Confirma la baja desde la página pública (sin sesión: el token firmado es la autorización). */
export async function confirmarBajaAction(token: string, motivo?: string | null): Promise<{ ok: true; estado: IEstadoBaja } | { ok: false; error: string }> {
  if (!TOKEN_BAJA.test(token)) return { ok: false, error: 'El enlace no es válido.' };
  try {
    const m = typeof motivo === 'string' ? motivo.slice(0, 300) : null;
    return { ok: true, estado: await bajasRepository.confirmar(token, m) };
  } catch {
    return { ok: false, error: 'No pudimos procesar tu solicitud. Intenta de nuevo en unos minutos.' };
  }
}
