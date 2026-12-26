"use client";

import { Buttons } from "@repo/ui/buttons/scenes";

interface PaginacionProps {
  /** Página actual, desde 0. */
  page: number;
  size: number;
  total: number;
  paginas: number;
  onIr: (page: number) => void;
}

/** Pie de los listados que pagina el servidor: rango visible y anterior/siguiente. */
export function Paginacion({ page, size, total, paginas, onIr }: PaginacionProps) {
  const desde = total === 0 ? 0 : page * size + 1;
  const hasta = Math.min((page + 1) * size, total);
  return (
    <div className='flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-2.5 text-sm text-muted-foreground'>
      <span className='tabular-nums'>
        {desde.toLocaleString("es-CO")} a {hasta.toLocaleString("es-CO")} de {total.toLocaleString("es-CO")}
      </span>
      <div className='flex items-center gap-2'>
        <span className='tabular-nums'>
          Página {page + 1} de {Math.max(1, paginas)}
        </span>
        <Buttons size='sm' variant='outline' disabled={page <= 0} onClick={() => onIr(page - 1)}>
          Anterior
        </Buttons>
        <Buttons size='sm' variant='outline' disabled={page + 1 >= paginas} onClick={() => onIr(page + 1)}>
          Siguiente
        </Buttons>
      </div>
    </div>
  );
}
