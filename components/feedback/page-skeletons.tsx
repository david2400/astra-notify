/** @format */

import { Barra, Esqueleto } from './skeleton-base';

/** Resúmenes y listados en tarjetas. */
export function CardsSkeleton({ cards = 6 }: { cards?: number }) {
  return (
    <Esqueleto>
      <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
        {Array.from({ length: cards }, (_, i) => (
          <div key={i} className='space-y-3 rounded-lg border border-border bg-card p-5'>
            <div className='flex items-center justify-between'>
              <Barra className='h-5 w-28' />
              <Barra className='h-6 w-8' />
            </div>
            <Barra className='h-4 w-full' />
            <Barra className='h-4 w-2/3' />
          </div>
        ))}
      </div>
    </Esqueleto>
  );
}

/** Formularios. Con `title` reserva el sitio del enlace de volver y del título. */
export function FormSkeleton({ title = false, fields = 6 }: { title?: boolean; fields?: number }) {
  return (
    <Esqueleto>
      {title ? (
        <div className='space-y-3 border-b border-border pb-5'>
          <Barra className='h-4 w-36' />
          <Barra className='h-8 w-64 max-w-full' />
          <Barra className='h-4 w-96 max-w-full' />
        </div>
      ) : null}
      <div className='grid gap-5 rounded-lg border border-border p-5 sm:grid-cols-2'>
        {Array.from({ length: fields }, (_, i) => (
          <div key={i} className='space-y-2'>
            <Barra className='h-4 w-24' />
            <Barra className='h-10' />
          </div>
        ))}
        <Barra className='h-40 sm:col-span-2' />
      </div>
      <div className='flex justify-end'>
        <Barra className='h-10 w-36 rounded-lg' />
      </div>
    </Esqueleto>
  );
}

/** Páginas de detalle: título, contenido principal y panel lateral. */
export function DetailSkeleton({ cards = 0 }: { cards?: number }) {
  return (
    <Esqueleto>
      <div className='space-y-3 border-b border-border pb-5'>
        <Barra className='h-4 w-36' />
        <Barra className='h-8 w-64 max-w-full' />
        <Barra className='h-4 w-96 max-w-full' />
      </div>
      {cards ? (
        <div className='grid gap-3 sm:grid-cols-3 lg:grid-cols-6'>
          {Array.from({ length: cards }, (_, i) => (
            <Barra key={i} className='h-24 rounded-lg' />
          ))}
        </div>
      ) : null}
      <div className='grid gap-4 lg:grid-cols-3'>
        <Barra className='h-72 rounded-lg lg:col-span-2' />
        <Barra className='h-72 rounded-lg' />
      </div>
    </Esqueleto>
  );
}

/** Biblioteca de imágenes: carpetas a la izquierda y cuadrícula. */
export function GallerySkeleton() {
  return (
    <Esqueleto>
      <div className='space-y-2'>
        <Barra className='h-6 w-56' />
        <Barra className='h-4 w-96 max-w-full' />
      </div>
      <div className='grid gap-6 lg:grid-cols-[200px_minmax(0,1fr)]'>
        <Barra className='hidden h-64 rounded-lg lg:block' />
        <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4'>
          {Array.from({ length: 8 }, (_, i) => (
            <Barra key={i} className='h-36 rounded-lg' />
          ))}
        </div>
      </div>
    </Esqueleto>
  );
}
