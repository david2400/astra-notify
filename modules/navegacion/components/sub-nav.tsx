/** @format */

'use client';

import { Tabs, TabsList, TabsTrigger } from '@repo/ui/tabs/scenes/tabs';
import { Link, usePathname } from '@/shared/i18n/routing';

export interface SubNavItem {
  label: string;
  href: string;
}

/** Gana el `href` más largo que coincida: así "Resumen" no queda activo en las subrutas. */
export function hrefActivo(items: readonly SubNavItem[], pathname: string) {
  return items
    .filter((i) => pathname === i.href || pathname.startsWith(`${i.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
}

/**
 * Pestañas de sección donde cada pestaña es una ruta. Usa los Tabs de
 * @repo/ui (teclado con flechas incluido) con el estilo subrayado de la app;
 * cada trigger es un Link, así que navegar sigue siendo cambiar de URL.
 * Una sola implementación para Administración SMS, Email y Notificaciones.
 */
export function SubNav({ items, ariaLabel }: { items: readonly SubNavItem[]; ariaLabel: string }) {
  const pathname = usePathname();
  const activo = hrefActivo(items, pathname) ?? '';

  return (
    <Tabs value={activo} className='-mx-4 -mt-4 gap-0 border-b border-border px-4 sm:-mx-6 sm:-mt-6 sm:px-6'>
      <TabsList
        aria-label={ariaLabel}
        className='scrollbar-none -mb-px h-auto w-full justify-start gap-1 overflow-x-auto rounded-none border-0 bg-transparent p-0 shadow-none backdrop-blur-none'>
        {items.map((item) => (
          <TabsTrigger
            key={item.href}
            value={item.href}
            asChild
            className='relative h-10 min-w-0 flex-none rounded-none border-0 px-3 text-muted-foreground shadow-none after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-transparent hover:text-foreground data-[state=active]:translate-y-0 data-[state=active]:border-0 data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none data-[state=active]:after:bg-primary data-[state=inactive]:hover:after:bg-border'>
            <Link href={item.href} aria-current={item.href === activo ? 'page' : undefined}>
              {item.label}
            </Link>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
