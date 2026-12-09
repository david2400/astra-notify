/** @format */

import type { ReactNode } from 'react';
import { HiOutlineEye } from 'react-icons/hi2';
import { Card } from '@repo/ui/card/scenes/card';
import { cn } from '@repo/ui/utils';

const CARD = 'gap-0 rounded-xl border-border bg-card p-0 shadow-[var(--shadow-xs)] backdrop-blur-none';

/**
 * Formulario de envío a dos columnas, como el concepto de diseño: campos a la izquierda y el panel
 * lateral (vista previa y resumen) fijo a la derecha. Usa un container query: con la barra lateral
 * de la app, el ancho útil depende del contenedor y no del viewport; si no caben, se apilan.
 */
export function ColumnasEnvio({ children, lateral }: { children: ReactNode; lateral: ReactNode }) {
  return (
    <div className='@container'>
      <div className='grid gap-5 @[54rem]:grid-cols-[minmax(0,1fr)_19rem] @[54rem]:items-start'>
        <div className='flex min-w-0 flex-col gap-5'>{children}</div>
        <aside aria-label='Vista previa y resumen del envío' className='flex flex-col gap-5 @[54rem]:sticky @[54rem]:top-20'>
          {lateral}
        </aside>
      </div>
    </div>
  );
}

/** Tarjeta del panel lateral con título e icono. */
export function TarjetaLateral({ titulo, descripcion, icono, children }: { titulo: string; descripcion?: string; icono?: ReactNode; children: ReactNode }) {
  return (
    <Card className={CARD}>
      <div className='border-b border-border px-4 py-3'>
        <p className='flex items-center gap-2 text-sm font-semibold text-foreground'>
          {icono ? <span aria-hidden='true' className='text-muted-foreground [&_svg]:h-4 [&_svg]:w-4'>{icono}</span> : null}
          {titulo}
        </p>
        {descripcion ? <p className='mt-0.5 text-xs text-muted-foreground'>{descripcion}</p> : null}
      </div>
      <div className='p-4'>{children}</div>
    </Card>
  );
}

/** Vista previa del SMS como burbuja de mensaje en un teléfono. */
export function VistaTelefono({ texto, remitente, nota }: { texto: string; remitente?: string; nota?: string }) {
  return (
    <TarjetaLateral titulo='Vista previa' descripcion={nota ?? 'Así verá el mensaje el destinatario.'} icono={<HiOutlineEye />}>
      <div className='rounded-2xl border border-border bg-muted/50 p-3'>
        <p className='mb-2 text-center text-[11px] font-medium text-muted-foreground'>{remitente || 'Remitente'}</p>
        {texto ? (
          <p className='w-fit max-w-[92%] whitespace-pre-wrap break-words rounded-2xl rounded-bl-md bg-card px-3.5 py-2.5 text-sm leading-relaxed text-foreground shadow-[var(--shadow-xs)] ring-1 ring-border'>
            {texto}
          </p>
        ) : (
          <p className='py-6 text-center text-xs text-muted-foreground'>Escribe el mensaje o elige una plantilla para verlo aquí.</p>
        )}
      </div>
    </TarjetaLateral>
  );
}

export interface FilaResumen {
  etiqueta: string;
  valor: ReactNode;
  /** Resalta el valor (p. ej. el total). */
  destacado?: boolean;
}

/** Resumen del envío: lo que se va a mandar, a quién y por dónde, con lo elegido en el formulario. */
export function ResumenEnvio({ filas, titulo = 'Resumen del envío' }: { filas: FilaResumen[]; titulo?: string }) {
  return (
    <TarjetaLateral titulo={titulo}>
      <dl className='divide-y divide-border text-sm'>
        {filas.map((f) => (
          <div key={f.etiqueta} className='flex items-baseline justify-between gap-3 py-2 first:pt-0 last:pb-0'>
            <dt className='shrink-0 text-muted-foreground'>{f.etiqueta}</dt>
            <dd className={cn('min-w-0 truncate text-right', f.destacado ? 'font-semibold text-foreground' : 'text-foreground')}>{f.valor}</dd>
          </div>
        ))}
      </dl>
    </TarjetaLateral>
  );
}
