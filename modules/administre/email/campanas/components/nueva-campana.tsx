/** @format */

'use client';

import { useRouter } from '@/shared/i18n/routing';
import type { ILista } from '@/server/domains/administre/audiencias/types';
import type { IPlantilla } from '@/server/domains/administre/email/plantillas/types';
import type { OpcionSelect } from '../../shared/components/native-select';
import { FormCampana } from './form-campana';

export function NuevaCampana({ plantillas, tipos, listas }: { plantillas: IPlantilla[]; tipos: OpcionSelect[]; listas: ILista[] }) {
  const router = useRouter();
  return (
    <section className='mx-auto w-full max-w-5xl space-y-6'>
      <header className='space-y-1 border-b border-border pb-4'>
        <h1 className='text-xl font-semibold tracking-tight text-foreground sm:text-2xl'>Nueva campaña</h1>
        <p className='text-sm text-muted-foreground'>Se guarda como borrador: después revisas la audiencia, envías una prueba y la programas.</p>
      </header>
      <div className='rounded-lg border border-border bg-card p-4 sm:p-6'>
        <FormCampana
          plantillas={plantillas}
          tipos={tipos}
          listas={listas}
          onGuardado={(c) => {
            router.replace(`/administre/email/campanas/${c.id}`);
            router.refresh();
          }}
        />
      </div>
    </section>
  );
}
