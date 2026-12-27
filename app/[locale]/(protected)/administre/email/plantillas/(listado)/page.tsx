/** @format */

import type { Metadata } from 'next';
import { unstable_rethrow } from 'next/navigation';
import { getPlantillasEmail, type IPlantilla } from '@/server/domains/administre/email/plantillas';
import { getEstadisticasPorPlantillaEmail, type IEstadisticasEnvio } from '@/server/domains/administre/email/envios';
import { periodo } from '@/modules/administre/email/seguimiento/utils/periodo';
import { PlantillaEmailManager } from '@/modules/administre/email/plantillas/components/plantilla-manager';
import { ErrorCarga } from '@/modules/administre/email/shared';

export const metadata: Metadata = { title: 'Plantillas Email' };

export default async function PlantillasEmailPage() {
  let plantillas: IPlantilla[] = [];
  // Las métricas son opcionales y no se esperan: la columna se completa cuando llegan.
  const estadisticas = getEstadisticasPorPlantillaEmail(periodo(30)).catch(() => [] as IEstadisticasEnvio[]);
  try {
    plantillas = await getPlantillasEmail();
  } catch (e) {
    unstable_rethrow(e);
    console.error('[administre/email/plantillas]', e);
    return <ErrorCarga recurso='las plantillas' detalle={(e as Error).message} />;
  }
  return <PlantillaEmailManager initialData={plantillas} estadisticas={estadisticas} />;
}
