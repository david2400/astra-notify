/** @format */

import { HiOutlineExclamationTriangle } from 'react-icons/hi2';
import { Alert, AlertDescription, AlertTitle } from '@repo/ui/alerts/scenes/alert';

/** No se pudo leer un catálogo o el historial (notificacion, o el gateway detrás de su proxy). */
export function ErrorCarga({ recurso, gateway, detalle }: { recurso: string; gateway: string; detalle?: string }) {
  return (
    <Alert variant='destructive' className='border-destructive/25 bg-destructive/5 px-5 py-4 *:data-[slot=alert-description]:text-muted-foreground'>
      <HiOutlineExclamationTriangle aria-hidden='true' />
      <AlertTitle className='text-foreground'>No se pudieron cargar {recurso}</AlertTitle>
      <AlertDescription className='text-muted-foreground'>
        <p>Verifica que notificacion (NOTIFICACION_API_URL) y {gateway} estén disponibles.</p>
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
