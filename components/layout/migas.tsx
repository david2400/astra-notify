"use client";

import { Link, usePathname } from "@/shared/i18n/routing";
import { ubicacion } from "@/shared/navegacion";

/** Ubicación de la página según el menú: "Email / Plantillas". */
export function Migas() {
  const pathname = usePathname();
  const lugar = ubicacion(pathname);
  if (!lugar) return <span />;
  const { grupo, opcion } = lugar;
  const enOpcion = pathname === opcion.href;
  return (
    <nav aria-label='Ubicación' className='min-w-0'>
      <ol className='flex items-center gap-1.5 text-sm text-muted-foreground'>
        <li>{grupo.label}</li>
        <li aria-hidden='true'>/</li>
        <li className='truncate'>
          {enOpcion ? (
            <span aria-current='page' className='text-foreground'>
              {opcion.label}
            </span>
          ) : (
            <Link href={opcion.href} className='text-foreground underline-offset-4 hover:underline'>
              {opcion.label}
            </Link>
          )}
        </li>
      </ol>
    </nav>
  );
}
