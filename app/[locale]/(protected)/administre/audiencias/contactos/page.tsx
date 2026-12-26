/** @format */

import type { Metadata } from 'next';
import { unstable_rethrow } from 'next/navigation';
import { getContactosIniciales, getListas, type IContacto, type ILista, type IPagina } from '@/server/domains/administre/audiencias';
import { ContactosManager } from '@/modules/administre/audiencias';
import { CONTACTOS_POR_PAGINA } from '@/modules/administre/audiencias/utils/paginas';
import { ErrorCarga } from '@/modules/administre/email/shared';

export const metadata: Metadata = { title: 'Contactos' };

export default async function ContactosPage({ searchParams }: { searchParams: Promise<{ lista?: string }> }) {
  const { lista } = await searchParams;
  const id = Number(lista);
  const listaInicial = Number.isInteger(id) && id > 0 ? id : undefined;
  let listas: ILista[];
  let contactos: IPagina<IContacto> | null;
  try {
    [listas, contactos] = await Promise.all([
      getListas(),
      // Si falla, la pantalla abre igual: vuelve a pedirlos desde el navegador y muestra su error.
      getContactosIniciales(CONTACTOS_POR_PAGINA, listaInicial).catch((e: unknown) => {
        unstable_rethrow(e);
        return null;
      }),
    ]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso='las audiencias' detalle={(e as Error).message} />;
  }
  return <ContactosManager listas={listas} listaInicial={listaInicial} contactosIniciales={contactos} />;
}
