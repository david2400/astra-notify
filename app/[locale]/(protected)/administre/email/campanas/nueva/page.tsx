/** @format */

import type { Metadata } from 'next';
import { unstable_rethrow } from 'next/navigation';
import { getListas } from '@/server/domains/administre/audiencias';
import { getPlantillasEmail } from '@/server/domains/administre/email/plantillas';
import { getTiposMensajeEmail } from '@/server/domains/administre/email/tipos-mensaje';
import { NuevaCampana } from '@/modules/administre/email/campanas';
import { ErrorCarga } from '@/modules/administre/email/shared';

export const metadata: Metadata = { title: 'Nueva campaña' };

export default async function NuevaCampanaPage() {
  try {
    const [plantillas, tipos, listas] = await Promise.all([getPlantillasEmail(), getTiposMensajeEmail(), getListas()]);
    return <NuevaCampana plantillas={plantillas} listas={listas} tipos={tipos.filter((t) => !t.eliminado).map((t) => ({ value: t.codigo, label: t.codigo }))} />;
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso='los datos de la campaña' detalle={(e as Error).message} />;
  }
}
