import 'server-only';

import { notificacionFetch } from '@/server/lib/server-fetch';

/** Estado de un enlace de baja (página pública /baja/[token]). */
export interface IEstadoBaja {
  valido: boolean;
  canal?: 'EMAIL' | 'SMS' | null;
  /** Email o teléfono enmascarado. */
  destino?: string | null;
  ya_dado_de_baja: boolean;
}

/** Token firmado por notificacion: 1.<base64url>.<base64url>. Se valida el formato antes de llamar. */
export const TOKEN_BAJA = /^1\.[A-Za-z0-9_-]{2,120}\.[A-Za-z0-9_-]{10,60}$/;

export const bajasRepository = {
  consultar(token: string): Promise<IEstadoBaja> {
    return notificacionFetch.get<IEstadoBaja>(`/v1/bajas/${encodeURIComponent(token)}`, { revalidate: 0 });
  },
  confirmar(token: string, motivo?: string | null): Promise<IEstadoBaja> {
    return notificacionFetch.post<IEstadoBaja>(`/v1/bajas/${encodeURIComponent(token)}`, { motivo: motivo ?? null });
  },
} as const;
