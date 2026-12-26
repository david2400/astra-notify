/** @format */

'use client';

import { useEffect, useState } from 'react';
import { obtenerEnvioSmsServerAction } from '@/app/[locale]/(protected)/notificaciones/envios/actions';
import { EstadoEnvioBadge } from '@/modules/administre/email/shared';
import { fechaSms, type ISmsEnvio } from '../models/envio.interface';

/** Detalle de un SMS con la traza de intentos por paso de la ruta (fallback entre proveedores). */
export function DetalleSms({ envioId }: { envioId: string }) {
  const [envio, setEnvio] = useState<ISmsEnvio | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let vigente = true;
    obtenerEnvioSmsServerAction(envioId).then((r) => {
      if (!vigente) return;
      if (r.success) setEnvio(r.data);
      else setError(r.error);
    });
    return () => {
      vigente = false;
    };
  }, [envioId]);

  if (error) return <p className='text-sm text-destructive'>{error}</p>;
  if (!envio) return <p className='text-sm text-muted-foreground'>Cargando...</p>;

  return (
    <div className='space-y-4 text-sm'>
      <dl className='grid grid-cols-2 gap-3'>
        <div><dt className='text-xs text-muted-foreground'>Envío</dt><dd className='break-all font-mono text-xs'>{envio.envio_id}</dd></div>
        <div><dt className='text-xs text-muted-foreground'>Estado</dt><dd><EstadoEnvioBadge estado={envio.estado} /></dd></div>
        <div><dt className='text-xs text-muted-foreground'>Destino</dt><dd>{envio.destino}</dd></div>
        <div><dt className='text-xs text-muted-foreground'>Tipo / canal</dt><dd>{envio.tipo_mensaje}{envio.canal ? ` · ${envio.canal}` : ''}</dd></div>
        <div><dt className='text-xs text-muted-foreground'>Proveedor final</dt><dd>{envio.proveedor_final ? `${envio.proveedor_final} / ${envio.cuenta_final ?? '--'}` : '--'}</dd></div>
        <div><dt className='text-xs text-muted-foreground'>Intentos</dt><dd>{envio.total_intentos}</dd></div>
        <div><dt className='text-xs text-muted-foreground'>Creado</dt><dd>{fechaSms(envio.fecha_creacion)}</dd></div>
        <div><dt className='text-xs text-muted-foreground'>Finalizado</dt><dd>{fechaSms(envio.fecha_finalizacion)}</dd></div>
        <div><dt className='text-xs text-muted-foreground'>HTTP final</dt><dd>{envio.http_status_final ?? '--'}</dd></div>
      </dl>
      <div>
        <p className='mb-1 text-xs text-muted-foreground'>Mensaje</p>
        <p className='whitespace-pre-wrap rounded-lg bg-muted/40 p-3'>{envio.mensaje}</p>
      </div>
      {envio.codigo_error || envio.detalle_error ? (
        <p className='rounded-lg border border-destructive/40 bg-destructive/5 p-3'>
          {envio.codigo_error ? <span className='font-medium'>{envio.codigo_error}: </span> : null}
          {envio.detalle_error}
        </p>
      ) : null}
      {envio.intentos?.length ? (
        <section className='space-y-2'>
          <h3 className='text-sm font-semibold text-foreground'>Intentos</h3>
          <ol className='space-y-4 border-l border-border pl-4'>
            {envio.intentos.map((i, n) => (
              <li key={n} className='relative'>
                <span className={`absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-card ${i.exitoso ? 'bg-success' : 'bg-destructive'}`} aria-hidden='true' />
                <p className='font-medium text-foreground'>
                  {i.proveedor ?? '--'} / {i.cuenta ?? '--'}: {i.exitoso ? 'enviado' : 'falló'}
                </p>
                <p className='text-xs text-muted-foreground'>
                  Paso {i.paso_orden}, intento {i.nro_intento} · {i.http_status ? `HTTP ${i.http_status} · ` : ''}
                  {i.duracion_ms} ms{i.fecha ? ` · ${fechaSms(i.fecha)}` : ''}
                </p>
                {i.detalle ? <p className='mt-0.5 break-words text-xs text-muted-foreground'>{i.detalle}</p> : null}
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </div>
  );
}
