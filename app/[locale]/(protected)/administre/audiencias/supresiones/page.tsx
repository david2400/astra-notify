/** @format */

import type { Metadata } from 'next';
import { unstable_rethrow } from 'next/navigation';
import { getSupresionesIniciales } from '@/server/domains/administre/audiencias';
import { SupresionesManager } from '@/modules/administre/audiencias';
import { SUPRESIONES_POR_PAGINA } from '@/modules/administre/audiencias/utils/paginas';

export const metadata: Metadata = { title: 'Bajas y supresiones' };

export default async function SupresionesPage() {
  // Si falla, la pantalla abre igual y vuelve a pedirlas desde el navegador.
  const iniciales = await getSupresionesIniciales(SUPRESIONES_POR_PAGINA).catch((e: unknown) => {
    unstable_rethrow(e);
    return null;
  });
  return <SupresionesManager iniciales={iniciales} />;
}
