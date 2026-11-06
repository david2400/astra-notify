/** @format */

import type { ReactNode } from 'react';
import { SectionShell } from '@/components/layout/section-shell';
import { AudienciasNav } from '@/modules/administre/audiencias';

/** Audiencias (notificacion): contactos, listas, bajas y supresiones para las campañas. */
export default function AudienciasLayout({ children }: { children: ReactNode }) {
  return (
    <SectionShell
      eyebrow='Administración'
      title='Audiencias'
      description='Contactos con sus datos para personalizar, listas para las campañas y quienes no deben recibirlas (bajas y supresiones).'>
      <AudienciasNav />
      {children}
    </SectionShell>
  );
}
