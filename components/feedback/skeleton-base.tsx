/** @format */

import type { ReactNode } from 'react';
import { cn } from '@repo/ui/utils';

/** Bloque gris con el tamaño del contenido que reemplaza. */
export function Barra({ className }: { className?: string }) {
  return <div className={cn('rounded-md bg-muted', className)} />;
}

/** Contenedor común de los esqueletos: animación y aviso para lectores de pantalla. */
export function Esqueleto({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div role='status' aria-busy='true' className={cn('w-full animate-pulse space-y-6 motion-reduce:animate-none', className)}>
      <span className='sr-only'>Cargando información…</span>
      {children}
    </div>
  );
}
