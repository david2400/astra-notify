import 'server-only';

import { notificacionFetch } from '@/server/lib/server-fetch';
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

const BASE = '/v1/audiencias';
const SIN_CACHE = { revalidate: 0 } as const;

export const audienciasRepository = {
  contactos(filtro: IFiltroContactos): Promise<IPagina<IContacto>> {
    return notificacionFetch.get<IPagina<IContacto>>(`${BASE}/contactos`, { ...SIN_CACHE, params: { ...filtro } });
  },
  contacto(id: number): Promise<IContacto> {
    return notificacionFetch.get<IContacto>(`${BASE}/contactos/${id}`, SIN_CACHE);
  },
  crearContacto(p: IGuardarContacto): Promise<IContacto> {
    return notificacionFetch.post<IContacto>(`${BASE}/contactos`, p);
  },
  actualizarContacto(id: number, p: IGuardarContacto): Promise<IContacto> {
    return notificacionFetch.put<IContacto>(`${BASE}/contactos/${id}`, p);
  },
  eliminarContacto(id: number): Promise<void> {
    return notificacionFetch.delete<void>(`${BASE}/contactos/${id}`);
  },
  importar(p: IImportarContactos): Promise<IResultadoImportacion> {
    return notificacionFetch.post<IResultadoImportacion>(`${BASE}/contactos/importar`, p);
  },
  listas(): Promise<ILista[]> {
    return notificacionFetch.get<ILista[]>(`${BASE}/listas`, SIN_CACHE);
  },
  crearLista(nombre: string, descripcion?: string | null): Promise<ILista> {
    return notificacionFetch.post<ILista>(`${BASE}/listas`, { nombre, descripcion });
  },
  actualizarLista(id: number, nombre: string, descripcion?: string | null): Promise<ILista> {
    return notificacionFetch.put<ILista>(`${BASE}/listas/${id}`, { nombre, descripcion });
  },
  eliminarLista(id: number): Promise<void> {
    return notificacionFetch.delete<void>(`${BASE}/listas/${id}`);
  },
  agregarALista(id: number, ids: number[]): Promise<{ agregados: number }> {
    return notificacionFetch.post<{ agregados: number }>(`${BASE}/listas/${id}/contactos`, { ids });
  },
  quitarDeLista(id: number, ids: number[]): Promise<{ quitados: number }> {
    return notificacionFetch.post<{ quitados: number }>(`${BASE}/listas/${id}/contactos/quitar`, { ids });
  },
  supresiones(filtro: { canal?: CanalAudiencia; q?: string; page?: number; size?: number }): Promise<IPagina<ISupresion>> {
    return notificacionFetch.get<IPagina<ISupresion>>(`${BASE}/supresiones`, { ...SIN_CACHE, params: { ...filtro } });
  },
  suprimir(p: { canal: CanalAudiencia; destino: string; motivo?: MotivoSupresion; detalle?: string | null }): Promise<ISupresion> {
    return notificacionFetch.post<ISupresion>(`${BASE}/supresiones`, p);
  },
  quitarSupresion(id: number): Promise<void> {
    return notificacionFetch.delete<void>(`${BASE}/supresiones/${id}`);
  },
} as const;
