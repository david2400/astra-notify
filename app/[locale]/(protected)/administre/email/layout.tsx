/** @format */

import type { ReactNode } from 'react';
import { SectionShell } from '@/components/layout/section-shell';
import { RefrescarCacheButton } from '@/modules/administre/email/shared';

/** Administración de email (configuración en notificacion, plantillas y envíos en email_gateway). */
export default function AdministreEmailLayout({ children }: { children: ReactNode }) {
  return <SectionShell actions={<RefrescarCacheButton />}>{children}</SectionShell>;
}
