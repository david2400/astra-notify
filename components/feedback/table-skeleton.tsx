/** @format */

import { Barra, Esqueleto } from './skeleton-base';

interface TableSkeletonProps {
  rows?: number;
  /** Tarjetas de métricas entre el encabezado y la tabla. */
  cards?: number;
  /** Campos de filtro encima de la tabla. */
  filters?: number;
  /** Encabezado con título, descripción y botón principal. */
  header?: boolean;
}

/**
 * Esqueleto de carga para las pantallas de listado. Se usa desde los `loading.tsx` de cada ruta:
 * el router lo muestra al instante mientras el servidor consulta los datos.
 */
export function TableSkeleton({ rows = 6, cards = 0, filters = 0, header = true }: TableSkeletonProps) {
  return (
    <Esqueleto>
      {header ? (
        <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
          <div className='flex min-w-0 flex-1 items-center gap-4'>
            <Barra className='h-12 w-12 shrink-0 rounded-lg' />
            <div className='min-w-0 flex-1 space-y-2'>
              <Barra className='h-6 w-44' />
              <Barra className='h-4 w-80 max-w-full' />
            </div>
          </div>
          <Barra className='h-10 w-36 rounded-lg' />
        </div>
      ) : null}

      {cards ? (
        <div className='grid gap-3 sm:grid-cols-3 lg:grid-cols-6'>
          {Array.from({ length: cards }, (_, i) => (
            <Barra key={i} className='h-24 rounded-lg' />
          ))}
        </div>
      ) : null}

      {filters ? (
        <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
          {Array.from({ length: filters }, (_, i) => (
            <Barra key={i} className='h-10' />
          ))}
        </div>
      ) : null}

      <div className='overflow-hidden rounded-lg border border-border bg-card'>
        <div className='h-11 bg-muted' />
        <div className='divide-y divide-border'>
          {Array.from({ length: rows }, (_, i) => (
            <div key={i} className='flex items-center gap-4 px-4 py-3'>
              <Barra className='h-4 w-1/4' />
              <Barra className='h-4 w-1/3' />
              <Barra className='h-4 w-1/6' />
              <Barra className='ml-auto h-8 w-20 rounded-lg' />
            </div>
          ))}
        </div>
      </div>
    </Esqueleto>
  );
}
