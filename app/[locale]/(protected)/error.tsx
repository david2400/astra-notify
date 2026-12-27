/** @format */

'use client';

import { useEffect } from 'react';
import { Buttons } from '@repo/ui/buttons/scenes';

/** Fallo inesperado en una pantalla con sesión: el menú se conserva y se puede reintentar solo esta parte. */
export default function ErrorPantalla({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section role='alert' className='mx-auto flex w-full max-w-3xl flex-col items-center gap-4 px-4 py-24 text-center'>
      <h1 className='text-xl font-semibold tracking-tight text-foreground sm:text-2xl'>No se pudo mostrar esta pantalla</h1>
      <p className='max-w-lg text-sm text-muted-foreground'>
        Ocurrió un error inesperado. Reintenta; si continúa, avisa al equipo de soporte
        {error.digest ? <> con el código <span className='font-mono'>{error.digest}</span></> : null}.
      </p>
      <Buttons type='button' size='sm' onClick={reset}>
        Reintentar
      </Buttons>
    </section>
  );
}
