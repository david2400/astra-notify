/** @format */

import type { Metadata } from 'next';
import { unstable_rethrow } from 'next/navigation';
import { getBibliotecaInicial } from '@/server/domains/administre/imagenes';
import { BibliotecaImagenes } from '@/modules/administre/imagenes';
import { IMAGENES_POR_PAGINA } from '@/modules/administre/imagenes/utils/paginas';

export const metadata: Metadata = { title: 'Biblioteca de imágenes' };

/** Imágenes propias para correos: la primera página llega del servidor; el editor abre la misma biblioteca y la carga en el cliente. */
export default async function ImagenesEmailPage() {
  // Si falla, la biblioteca abre igual: vuelve a pedirla desde el navegador y muestra su error.
  const inicial = await getBibliotecaInicial(IMAGENES_POR_PAGINA).catch((e: unknown) => {
    unstable_rethrow(e);
    return null;
  });
  return <BibliotecaImagenes modo='administrar' inicial={inicial} />;
}
