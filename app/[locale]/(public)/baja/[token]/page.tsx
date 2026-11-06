/** @format */

import type { Metadata } from 'next';
import { bajasRepository, TOKEN_BAJA, type IEstadoBaja } from '@/server/domains/bajas';
import { FormularioBaja } from './formulario-baja';

export const metadata: Metadata = { title: 'Darse de baja', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

/**
 * Página pública del enlace "Darme de baja" de las campañas. Se confirma con un botón (los filtros de correo
 * abren los enlaces automáticamente: un GET nunca da de baja).
 */
export default async function BajaPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  let estado: IEstadoBaja | null = null;
  if (TOKEN_BAJA.test(token)) {
    try {
      estado = await bajasRepository.consultar(token);
    } catch {
      estado = null;
    }
  }
  return (
    <div className='flex min-h-screen items-center justify-center bg-muted/30 px-4 py-12'>
      <div className='w-full max-w-md space-y-6 rounded-2xl border border-border bg-card p-8 shadow-sm'>
        {!estado ? (
          <div className='space-y-2'>
            <h1 className='text-2xl font-bold'>Enlace no disponible</h1>
            <p className='text-muted-foreground'>No pudimos verificar el enlace. Intenta de nuevo más tarde o responde al correo para pedir la baja.</p>
          </div>
        ) : !estado.valido ? (
          <div className='space-y-2'>
            <h1 className='text-2xl font-bold'>Enlace no válido</h1>
            <p className='text-muted-foreground'>Revisa que hayas copiado el enlace completo del correo.</p>
          </div>
        ) : estado.ya_dado_de_baja ? (
          <div className='space-y-2'>
            <h1 className='text-2xl font-bold'>Ya estás dado de baja</h1>
            <p className='text-muted-foreground'>{estado.destino ? <strong>{estado.destino}</strong> : 'Este correo'} no recibe nuestras campañas.</p>
          </div>
        ) : (
          <FormularioBaja token={token} destino={estado.destino} />
        )}
      </div>
    </div>
  );
}
