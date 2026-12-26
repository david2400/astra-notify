/** @format */

import type { ReactNode } from 'react';
import type { IconType } from 'react-icons';

export interface FilaResumen {
  icono: IconType;
  label: string;
  /** Vacío = dato pendiente: se muestra `falta` (o "Sin definir"). */
  valor?: string;
  falta?: string;
}

interface Props {
  vista?: ReactNode;
  filas: FilaResumen[];
  /** Error de validación o de envío: queda junto al botón. */
  aviso?: ReactNode;
  accion: ReactNode;
  nota?: string;
}

/** Panel lateral del envío: vista previa, lo que se va a enviar (y lo que falta) y la acción principal. */
export function ResumenEnvio({ vista, filas, aviso, accion, nota }: Props) {
  return (
    <aside aria-label='Resumen del envío' className='flex flex-col gap-4 lg:sticky lg:top-20'>
      {/* En escritorio la acción va primero: queda visible aunque la ventana sea baja */}
      {vista ? <div className='lg:order-last'>{vista}</div> : null}
      <section className='space-y-4 rounded-lg border border-border bg-card p-5 shadow-sm'>
        <h2 className='text-base font-semibold text-foreground'>Resumen</h2>
        <dl className='space-y-3 text-sm'>
          {filas.map((f) => (
            <div key={f.label} className='flex items-start gap-3'>
              <f.icono aria-hidden='true' className='mt-0.5 h-4 w-4 shrink-0 text-muted-foreground' />
              <dt className='shrink-0 text-muted-foreground'>{f.label}</dt>
              <dd className={`ml-auto min-w-0 break-words text-right ${f.valor ? 'font-medium text-foreground' : 'text-amber-700 dark:text-amber-300'}`}>
                {f.valor || f.falta || 'Sin definir'}
              </dd>
            </div>
          ))}
        </dl>
        {aviso}
        {accion}
        {nota ? <p className='text-center text-xs text-muted-foreground'>{nota}</p> : null}
      </section>
    </aside>
  );
}
