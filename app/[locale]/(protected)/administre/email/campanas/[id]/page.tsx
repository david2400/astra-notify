/** @format */

import type { Metadata } from 'next';
import { notFound, unstable_rethrow } from 'next/navigation';
import { Link } from '@/shared/i18n/routing';
import { ServerApiError } from '@/server/lib/types';
import { getCampana } from '@/server/domains/administre/campanas';
import { getListas, type ILista } from '@/server/domains/administre/audiencias';
import { getPlantillasEmail, type IPlantilla } from '@/server/domains/administre/email/plantillas';
import { getTiposMensajeEmail, type ITipoMensaje } from '@/server/domains/administre/email/tipos-mensaje';
import { getEstadisticasEmail, type IEstadisticasEnvio } from '@/server/domains/administre/email/envios';
import { DetalleCampana } from '@/modules/administre/email/campanas';
import { ErrorCarga } from '@/modules/administre/email/shared';
import { periodo, TZ_OFFSET } from '@/modules/administre/email/seguimiento';

export const metadata: Metadata = { title: 'Campaña' };

export default async function CampanaPage({ params }: { params: Promise<{ id: string; locale: string }> }) {
  const { id } = await params;
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) notFound();
  try {
    const listasPendientes = getListas().catch(() => [] as ILista[]);
    const campana = await getCampana(n);
    const enviada = ['ENVIANDO', 'ENVIADA', 'FALLIDA'].includes(campana.estado);
    const borrador = campana.estado === 'BORRADOR';
    // Dependen del estado de la campaña y solo los usa una parte de la pantalla: no se esperan aquí, llegan después
    // al formulario de edición y al panel de resultados.
    const opcionesEdicion = Promise.all([
      borrador ? getPlantillasEmail().catch(() => [] as IPlantilla[]) : [],
      borrador ? getTiposMensajeEmail().catch(() => [] as ITipoMensaje[]) : [],
    ]).then(([plantillas, tipos]) => ({
      plantillas,
      tipos: tipos.filter((t) => !t.eliminado).map((t) => ({ value: t.codigo, label: t.codigo })),
    }));
    const estadisticas = enviada
      ? getEstadisticasEmail({ etiqueta: campana.etiqueta, ...periodo(30), tz_offset: TZ_OFFSET }).catch(() => null as IEstadisticasEnvio | null)
      : Promise.resolve(null);
    const listas = await listasPendientes;
    return (
      <DetalleCampana
        campana={campana}
        listas={listas}
        opcionesEdicion={opcionesEdicion}
        estadisticas={estadisticas}
      />
    );
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof ServerApiError && error.status === 404) notFound();
    return (
      <div className='space-y-4'>
        <Link href='/administre/email/campanas' className='text-sm font-medium underline'>
          Volver a campañas
        </Link>
        <ErrorCarga recurso='la campaña' detalle={error instanceof Error ? error.message : 'No se pudo cargar.'} />
      </div>
    );
  }
}
