import 'server-only';

import { notificacionFetch } from '@/server/lib/server-fetch';
import type { EstadoCampana, ICampana, IGuardarCampana, IProgresoCampana, IValidacionCampana } from './types';

const BASE = '/v1/campanas';
const SIN_CACHE = { revalidate: 0 } as const;

export const campanasRepository = {
  listar(estado?: EstadoCampana): Promise<ICampana[]> {
    return notificacionFetch.get<ICampana[]>(BASE, { ...SIN_CACHE, params: { estado } });
  },
  obtener(id: number): Promise<ICampana> {
    return notificacionFetch.get<ICampana>(`${BASE}/${id}`, SIN_CACHE);
  },
  crear(p: IGuardarCampana): Promise<ICampana> {
    return notificacionFetch.post<ICampana>(BASE, p);
  },
  actualizar(id: number, p: IGuardarCampana): Promise<ICampana> {
    return notificacionFetch.put<ICampana>(`${BASE}/${id}`, p);
  },
  eliminar(id: number): Promise<void> {
    return notificacionFetch.delete<void>(`${BASE}/${id}`);
  },
  validar(id: number): Promise<IValidacionCampana> {
    return notificacionFetch.get<IValidacionCampana>(`${BASE}/${id}/validacion`, SIN_CACHE);
  },
  programar(id: number, fecha?: string | null): Promise<ICampana> {
    return notificacionFetch.post<ICampana>(`${BASE}/${id}/programar`, { fecha: fecha ?? null });
  },
  desprogramar(id: number): Promise<ICampana> {
    return notificacionFetch.post<ICampana>(`${BASE}/${id}/desprogramar`);
  },
  cancelar(id: number): Promise<ICampana> {
    return notificacionFetch.post<ICampana>(`${BASE}/${id}/cancelar`);
  },
  prueba(id: number, emails: string[]): Promise<{ encolados: number }> {
    return notificacionFetch.post<{ encolados: number }>(`${BASE}/${id}/prueba`, { emails });
  },
  progreso(id: number): Promise<IProgresoCampana> {
    return notificacionFetch.get<IProgresoCampana>(`${BASE}/${id}/progreso`, SIN_CACHE);
  },
} as const;
