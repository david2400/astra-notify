/** @format */

import type { Metadata } from 'next';
import { unstable_rethrow } from 'next/navigation';
import { getListas, type ILista } from '@/server/domains/administre/audiencias';
import { ListasManager } from '@/modules/administre/audiencias';
import { ErrorCarga } from '@/modules/administre/email/shared';

export const metadata: Metadata = { title: 'Listas de contactos' };

export default async function ListasPage() {
  let listas: ILista[];
  try {
    listas = await getListas();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso='las listas' detalle={(e as Error).message} />;
  }
  return <ListasManager inicial={listas} />;
}
