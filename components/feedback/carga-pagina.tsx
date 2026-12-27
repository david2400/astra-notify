/** @format */

import type { ReactNode } from 'react';
import { cn } from '@repo/ui/utils';
import { EncabezadoPagina } from '@/components/layout/encabezado-pagina';
import { Barra } from './skeleton-base';

interface CargaPaginaProps {
  title: string;
  description?: string;
  /** Reserva el sitio del botón principal. */
  accion?: boolean;
  /** Esqueleto de los datos. */
  children: ReactNode;
  /** Separación entre el título y los datos: la misma de la pantalla, para que nada se mueva al cargar. */
  className?: string;
}

/** Carga de una página: el título real desde el primer momento y el esqueleto solo donde van los datos. */
export function CargaPagina({ title, description, accion = false, children, className }: CargaPaginaProps) {
  return (
    <div className={cn('flex flex-col gap-6', className)}>
      <EncabezadoPagina
        title={title}
        description={description}
        actions={accion ? <Barra className='h-9 w-36 animate-pulse motion-reduce:animate-none' /> : null}
      />
      {children}
    </div>
  );
}
