/** @format */

import type { ReactNode } from 'react';
import { SectionShell } from '@/components/layout/section-shell';
import { RefrescarCacheButton } from '@/modules/administre/sms/shared';

/** Administración de SMS (configuración en notificacion, plantillas en sms_gateway). */
export default function AdministreSmsLayout({ children }: { children: ReactNode }) {
  return <SectionShell actions={<RefrescarCacheButton />}>{children}</SectionShell>;
}
