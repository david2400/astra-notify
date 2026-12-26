/** @format */

import type { ReactNode } from "react";
import { cn } from "@repo/ui/utils";
import { Migas } from "./migas";

interface SectionShellProps {
  /** Acciones comunes a todas las páginas de la sección (p. ej. refrescar la caché). */
  actions?: ReactNode;
  children: ReactNode;
  /** Inicio: no hay ubicación que mostrar. */
  sinMigas?: boolean;
  className?: string;
}

/**
 * Contenedor común de las páginas con sesión: ancho, márgenes y migas. El título (`h1`) lo pone cada
 * página con `EncabezadoPagina`, así cada una dice dónde está sin repetir el nombre de la sección.
 */
export function SectionShell({ actions, children, sinMigas = false, className }: SectionShellProps) {
  return (
    <div className={cn("mx-auto flex w-full max-w-[90rem] flex-col gap-3 px-4 pb-10 pt-4 sm:px-6 lg:px-8", className)}>
      {sinMigas ? null : (
        <div className='flex min-h-9 items-center justify-between gap-4'>
          <Migas />
          {actions}
        </div>
      )}
      {children}
    </div>
  );
}
