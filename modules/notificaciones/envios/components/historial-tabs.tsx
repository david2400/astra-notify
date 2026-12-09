/** @format */

'use client';

import { Tabs, TabsList, TabsTrigger } from '@repo/ui/tabs/scenes/tabs';
import { Link, usePathname } from '@/shared/i18n/routing';

const SMS = '/notificaciones/envios';
const CORREO = '/notificaciones/envios/correo';
const TABS = [
  { label: 'SMS', href: SMS },
  { label: 'Correo', href: CORREO },
];

/** Pestañas del historial (Tabs de @repo/ui): cada canal es una ruta (sus filtros viven en la URL). */
export function HistorialTabs() {
  const pathname = usePathname();
  const activo = pathname.endsWith('/correo') ? CORREO : SMS;
  return (
    <Tabs value={activo} className='gap-0'>
      <TabsList aria-label='Canal' className='gap-0.5 rounded-lg border-border bg-muted p-0.5 shadow-none backdrop-blur-none'>
        {TABS.map((t) => (
          <TabsTrigger
            key={t.href}
            value={t.href}
            asChild
            className='h-8 min-w-0 rounded-md px-3.5 data-[state=active]:translate-y-0 data-[state=active]:border-transparent data-[state=active]:bg-card data-[state=active]:shadow-[var(--shadow-xs)]'>
            <Link href={t.href}>{t.label}</Link>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
