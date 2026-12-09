/** @format */

import { HiOutlineExclamationTriangle } from 'react-icons/hi2';
import { Alert, AlertDescription, AlertTitle } from '@repo/ui/alerts/scenes/alert';

/**
 * Error al leer datos en el servidor: Alert destructivo de @repo/ui con una
 * ayuda para el usuario y el detalle técnico plegado.
 */
export function ErrorCargaBase({ recurso, ayuda, detalle }: { recurso: string; ayuda: string; detalle?: string }) {
  return (
    <Alert variant='destructive' className='border-destructive/25 bg-destructive/5 px-5 py-4 *:data-[slot=alert-description]:text-muted-foreground'>
      <HiOutlineExclamationTriangle aria-hidden='true' />
      <AlertTitle className='text-foreground'>No se pudieron cargar {recurso}</AlertTitle>
      <AlertDescription className='text-muted-foreground'>
        <p>{ayuda}</p>
        {detalle ? (
          <details className='w-full'>
            <summary className='cursor-pointer text-xs font-medium hover:text-foreground'>Ver detalle técnico</summary>
            <p className='mt-2 break-words rounded-md bg-muted px-3 py-2 font-mono text-xs'>{detalle}</p>
          </details>
        ) : null}
      </AlertDescription>
    </Alert>
  );
}
