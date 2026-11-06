/** @format */

import type { Metadata } from 'next';
import { unstable_rethrow } from 'next/navigation';
import { getListas, type ILista } from '@/server/domains/administre/audiencias';
import { ContactosManager } from '@/modules/administre/audiencias';
import { ErrorCarga } from '@/modules/administre/email/shared';

export const metadata: Metadata = { title: 'Contactos' };

export default async function ContactosPage({ searchParams }: { searchParams: Promise<{ lista?: string }> }) {
  const { lista } = await searchParams;
  let listas: ILista[];
  try {
    listas = await getListas();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso='las audiencias' detalle={(e as Error).message} />;
  }
  const id = Number(lista);
  return <ContactosManager listasIniciales={listas} listaInicial={Number.isInteger(id) && id > 0 ? id : undefined} />;
}
