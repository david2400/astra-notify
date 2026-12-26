/** @format */

'use client';

import { useState, type ComponentProps } from 'react';
import { Link } from '@/shared/i18n/routing';

/**
 * Enlace de las filas de una tabla: precarga su página al pasar el cursor o enfocarlo, no al aparecer en pantalla.
 * Así una tabla no pide una página por fila y el clic sigue respondiendo de inmediato.
 */
export function EnlaceFila(props: Omit<ComponentProps<typeof Link>, 'prefetch' | 'onMouseEnter' | 'onFocus'>) {
  const [cerca, setCerca] = useState(false);
  const precargar = () => setCerca(true);
  return <Link {...props} prefetch={cerca ? undefined : false} onMouseEnter={precargar} onFocus={precargar} />;
}
