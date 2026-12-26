/** @format */

import type { ReactNode } from "react";

interface EncabezadoPaginaProps {
  title: string;
  description?: ReactNode;
  /** Acción principal de la página, a la derecha. */
  actions?: ReactNode;
}

/** Título de la página (único `h1`) con su descripción y la acción principal. */
export function EncabezadoPagina({ title, description, actions }: EncabezadoPaginaProps) {
  return (
    <header className='flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6'>
      <div className='min-w-0'>
        <h1 className='text-xl font-semibold tracking-tight text-foreground sm:text-2xl'>{title}</h1>
        {description ? <p className='mt-1 max-w-3xl text-sm text-muted-foreground'>{description}</p> : null}
      </div>
      {actions ? <div className='flex shrink-0 flex-wrap items-center gap-2'>{actions}</div> : null}
    </header>
  );
}
