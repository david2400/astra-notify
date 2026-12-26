/** @format */

import type { ReactNode } from 'react';
import { SectionShell } from '@/components/layout/section-shell';

/** Audiencias (notificacion): contactos, listas, bajas y supresiones para las campañas. */
export default function AudienciasLayout({ children }: { children: ReactNode }) {
  return <SectionShell>{children}</SectionShell>;
}
