/** @format */

import type { IImagen } from '@/server/domains/administre/imagenes/types';

/** Por debajo de este ancho la original ya es pequeña y reducirla no ahorra nada. */
const ANCHO_MINIMO = 400;

function origenDeImagenes(): string | null {
  try {
    return new URL(process.env.NEXT_PUBLIC_IMAGENES_ORIGEN ?? '').origin;
  } catch {
    return null;
  }
}

const ORIGEN = origenDeImagenes();

/** ¿Puede Next generar la miniatura? Solo de las imágenes del origen autorizado en next.config.ts. */
export function admiteMiniatura(img: IImagen): boolean {
  if (!ORIGEN || (img.ancho ?? 0) < ANCHO_MINIMO) return false;
  return img.url.startsWith(`${ORIGEN}/`);
}
