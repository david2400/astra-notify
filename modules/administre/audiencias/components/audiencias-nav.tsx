/** @format */

'use client';

import { Link, usePathname } from '@/shared/i18n/routing';

const SECCIONES = [
  { label: 'Contactos', href: '/administre/audiencias/contactos' },
  { label: 'Listas', href: '/administre/audiencias/listas' },
  { label: 'Bajas y supresiones', href: '/administre/audiencias/supresiones' },
];

export function AudienciasNav() {
  const pathname = usePathname();
  return (
    <nav aria-label='Audiencias' className='-mx-1 flex gap-1 overflow-x-auto border-b border-border pb-px'>
      {SECCIONES.map((s) => {
        const activo = pathname.startsWith(s.href);
        return (
          <Link
            key={s.href}
            href={s.href}
            aria-current={activo ? 'page' : undefined}
            className={`whitespace-nowrap rounded-t-lg border-b-2 px-4 py-2 text-sm font-medium ${activo ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'}`}>
            {s.label}
          </Link>
        );
      })}
    </nav>
  );
}
