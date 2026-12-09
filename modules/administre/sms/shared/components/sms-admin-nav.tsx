/** @format */

'use client';

import { SubNav } from '@/modules/navegacion';
import { SMS_ADMIN_SECCIONES } from '../utils/secciones';

/** Pestañas de la administración SMS (una por módulo). */
export function SmsAdminNav() {
  return <SubNav items={SMS_ADMIN_SECCIONES} ariaLabel='Administración SMS' />;
}
