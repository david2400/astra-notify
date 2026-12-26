/** @format */

import { Link } from '@/shared/i18n/routing';
import { Estado, type Tono } from '.';

export interface EstadoContado {
  etiqueta: string;
  tono: Tono;
  /** null = no se pudo leer. */
  valor: number | null;
  /** Historial ya filtrado por este estado. */
  href: string;
}

/** Conteos de la cola en una fila; cada uno abre el historial con ese filtro. */
export function TiraEstados({ estados }: { estados: EstadoContado[] }) {
  return (
    <dl className='grid grid-cols-3 divide-x divide-border overflow-hidden rounded-lg border border-border bg-card'>
      {estados.map((e) => (
        <div key={e.etiqueta} className='relative flex flex-col justify-between px-3 py-3 transition-colors focus-within:bg-muted/50 hover:bg-muted/50 sm:px-4'>
          <dt>
            <Estado tono={e.tono} className='whitespace-normal text-xs text-muted-foreground sm:text-sm'>
              {e.etiqueta}
            </Estado>
          </dt>
          <dd className='mt-1 text-xl font-semibold tabular-nums text-foreground sm:text-2xl'>
            <Link href={e.href} className='after:absolute after:inset-0 focus-visible:outline-none' aria-label={`${e.etiqueta}: ${e.valor ?? 'sin datos'}. Ver envíos`}>
              {e.valor === null ? '—' : e.valor.toLocaleString('es-CO')}
            </Link>
          </dd>
        </div>
      ))}
    </dl>
  );
}
