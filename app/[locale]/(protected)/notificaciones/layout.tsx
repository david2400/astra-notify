/** @format */

import type { ReactNode } from 'react';
import { SectionShell } from '@/components/layout/section-shell';

/** Envío de notificaciones (SMS por sms_gateway, correo por email_gateway) e historial. */
export default function NotificacionesLayout({ children }: { children: ReactNode }) {
  return <SectionShell>{children}</SectionShell>;
}
