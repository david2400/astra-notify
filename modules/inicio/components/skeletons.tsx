/** @format */

import { Barra, Esqueleto } from '@/components/feedback/skeleton-base';

export function CanalesSkeleton() {
  return (
    <Esqueleto className='grid gap-4 space-y-0 xl:grid-cols-2'>
      {[0, 1].map((i) => (
        <div key={i} className='space-y-2'>
          <Barra className='h-5 w-16' />
          <div className='grid grid-cols-3 divide-x divide-border rounded-lg border border-border bg-card'>
            {[0, 1, 2].map((j) => (
              <div key={j} className='space-y-2 px-4 py-3'>
                <Barra className='h-4 w-20 max-w-full' />
                <Barra className='h-7 w-12' />
              </div>
            ))}
          </div>
        </div>
      ))}
    </Esqueleto>
  );
}

export function ListaSkeleton({ filas = 8 }: { filas?: number }) {
  return (
    <Esqueleto className='space-y-0 divide-y divide-border overflow-hidden rounded-lg border border-border bg-card'>
      {Array.from({ length: filas + 1 }, (_, i) => (
        <div key={i} className='flex h-11 items-center gap-6 px-4'>
          <Barra className={i ? 'h-4 w-1/4' : 'h-4 w-32'} />
          {i ? <Barra className='h-4 flex-1' /> : null}
        </div>
      ))}
    </Esqueleto>
  );
}
