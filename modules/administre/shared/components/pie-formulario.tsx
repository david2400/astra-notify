/** @format */

import type { ReactNode } from 'react';

/**
 * Pie de los formularios de administración (dentro del Modal de @repo/ui):
 * acciones alineadas a la derecha y fijas al fondo del área con scroll, para
 * que "Guardar" quede visible en formularios largos.
 */
export function PieFormulario({ children }: { children: ReactNode }) {
  return (
    <div className='sticky bottom-0 z-10 -mx-4 flex flex-col-reverse gap-2 border-t border-border bg-card/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:flex-row sm:justify-end sm:px-6'>
      {children}
    </div>
  );
}
