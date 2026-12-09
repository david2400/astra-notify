/** @format */

'use client';

import { SubNav } from '@/modules/navegacion';
import { EMAIL_ADMIN_SECCIONES } from '../utils/secciones';

/** Pestañas de la administración de email (una por módulo). */
export function EmailAdminNav() {
  return <SubNav items={EMAIL_ADMIN_SECCIONES} ariaLabel='Administración de email' />;
}
