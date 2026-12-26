/** @format */

import { HiCheck, HiOutlineXMark } from 'react-icons/hi2';

export type EstadoCola = 'optimizando' | 'subiendo' | 'listo' | 'duplicada' | 'error';
export interface ItemCola {
  id: string;
  nombre: string;
  estado: EstadoCola;
  mensaje?: string;
}

/** Progreso de las imágenes que se están subiendo. */
export function ColaSubidas({ cola, onLimpiar }: { cola: ItemCola[]; onLimpiar: () => void }) {
  if (!cola.length) return null;
  return (
    <div className='rounded-lg border border-border bg-muted/30 p-2'>
      <div className='mb-1 flex items-center justify-between'>
        <p className='text-xs font-semibold'>Subidas</p>
        {cola.every((c) => c.estado !== 'optimizando' && c.estado !== 'subiendo') ? (
          <button type='button' className='text-[11px] text-muted-foreground underline' onClick={() => onLimpiar()}>
            Limpiar
          </button>
        ) : null}
      </div>
      <ul className='max-h-40 space-y-1 overflow-y-auto text-xs'>
        {cola.map((c) => (
          <li key={c.id} className='flex items-start gap-2'>
            <span
              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                c.estado === 'listo' ? 'bg-emerald-600 text-white' : c.estado === 'duplicada' ? 'bg-sky-600 text-white' : c.estado === 'error' ? 'bg-destructive text-white' : 'animate-pulse bg-primary/40'
              }`}>
              {c.estado === 'listo' || c.estado === 'duplicada' ? <HiCheck className='h-3 w-3' /> : c.estado === 'error' ? <HiOutlineXMark className='h-3 w-3' /> : null}
            </span>
            <span className='min-w-0 flex-1'>
              <span className='block truncate font-medium'>{c.nombre}</span>
              <span className={`block ${c.estado === 'error' ? 'text-destructive' : 'text-muted-foreground'}`}>
                {c.estado === 'optimizando' ? 'Optimizando…' : c.estado === 'subiendo' ? `Subiendo… ${c.mensaje ?? ''}` : c.mensaje ?? (c.estado === 'listo' ? 'Lista' : '')}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
