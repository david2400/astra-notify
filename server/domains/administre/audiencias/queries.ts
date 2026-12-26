import 'server-only';
import { cache } from 'react';
import { audienciasRepository } from './repository';

export const getListas = cache(() => audienciasRepository.listas());
/** Primera página de contactos, opcionalmente de una lista. */
export const getContactosIniciales = cache((size: number, lista_id?: number) =>
  audienciasRepository.contactos({ lista_id, page: 0, size }),
);
/** Primera página de supresiones, sin filtros. */
export const getSupresionesIniciales = cache((size: number) => audienciasRepository.supresiones({ page: 0, size }));
