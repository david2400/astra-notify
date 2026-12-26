import 'server-only';
import { cache } from 'react';
import { imagenesRepository } from './repository';
import type { IBibliotecaInicial } from './types';

/** Primera página de la biblioteca (imágenes activas, sin filtros) con sus carpetas y etiquetas. */
export const getBibliotecaInicial = cache(async (size: number): Promise<IBibliotecaInicial> => {
  const [pagina, carpetas, etiquetas] = await Promise.all([
    imagenesRepository.buscar({ estado: 'ACTIVA', page: 0, size }),
    imagenesRepository.carpetas('ACTIVA'),
    imagenesRepository.etiquetas('ACTIVA'),
  ]);
  return { pagina, carpetas, etiquetas };
});
