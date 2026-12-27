/** @format */

import type { Metadata } from 'next';
import { unstable_rethrow } from 'next/navigation';
import { getCampanas, type ICampana } from '@/server/domains/administre/campanas';
import { getListas, type ILista } from '@/server/domains/administre/audiencias';
import { CampanasManager } from '@/modules/administre/email/campanas';
import { ErrorCarga } from '@/modules/administre/email/shared';

export const metadata: Metadata = { title: 'Campañas' };

export default async function CampanasPage() {
  let campanas: ICampana[];
  let listas: ILista[] = [];
  try {
    [campanas, listas] = await Promise.all([getCampanas(), getListas().catch(() => [] as ILista[])]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso='las campañas' detalle={(e as Error).message} />;
  }
  return <CampanasManager campanas={campanas} listas={listas} />;
}
