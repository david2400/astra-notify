/** @format */

'use client';

import { SubNav } from '@/modules/navegacion';
import { NOTIFICACIONES_SECCIONES } from '../utils/secciones';

export function NotificacionesNav() {
  return <SubNav items={NOTIFICACIONES_SECCIONES} ariaLabel='Notificaciones' />;
}
