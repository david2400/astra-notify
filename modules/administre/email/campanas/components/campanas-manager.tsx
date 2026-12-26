/** @format */

'use client';

import { useEffect, useMemo, useState } from 'react';
import { EnlaceFila } from '@/components/enlaces/enlace-fila';
import { useRouter } from '@/shared/i18n/routing';
import type { ICampana, EstadoCampana } from '@/server/domains/administre/campanas/types';
import type { ILista } from '@/server/domains/administre/audiencias/types';
import { ManagerHeader } from '../../shared/components/manager-header';
import { AccionesCampana } from './acciones-campana';
import { EstadoCampanaBadge, ESTADOS_CAMPANA, fechaHora } from './estado-campana';

/** Cada cuánto se refresca la lista mientras alguna campaña está por cambiar de estado. */
const REFRESCO_MS = 5000;

/** Campañas: borradores, programadas y enviadas (más recientes primero). */
export function CampanasManager({ campanas, listas }: { campanas: ICampana[]; listas: ILista[] }) {
  const router = useRouter();
  const [estado, setEstado] = useState<EstadoCampana | ''>('');
  const nombres = useMemo(() => new Map(listas.map((l) => [l.id, l.nombre])), [listas]);
  const visibles = campanas.filter((c) => !estado || c.estado === estado);

  // El estado lo avanza notificacion: se refresca mientras haya campañas enviándose o cuya hora ya llegó.
  useEffect(() => {
    if (!campanas.some((c) => c.estado === 'PROGRAMADA' || c.estado === 'ENVIANDO')) return;
    const t = setInterval(() => {
      const ahora = Date.now();
      const porCambiar = campanas.some((c) => c.estado === 'ENVIANDO' || (c.estado === 'PROGRAMADA' && (!c.programada_para || Date.parse(c.programada_para) <= ahora)));
      if (porCambiar && !document.hidden) router.refresh();
    }, REFRESCO_MS);
    return () => clearInterval(t);
  }, [campanas, router]);

  return (
    <section className='flex flex-col gap-6'>
      <ManagerHeader
        title='Campañas'
        description='Envía una plantilla publicada a tus listas de contactos, ahora o programada. Las bajas y supresiones se excluyen solas y cada correo lleva su enlace para darse de baja.'
        actionLabel='Nueva campaña'
        onAction={() => router.push('/administre/email/campanas/nueva')}
      />
      <div className='flex flex-wrap gap-1'>
        {(['', ...Object.keys(ESTADOS_CAMPANA)] as (EstadoCampana | '')[]).map((e) => (
          <button
            key={e || 'todas'}
            type='button'
            onClick={() => setEstado(e)}
            className={`rounded-full border px-3 py-1 text-xs font-medium ${estado === e ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground hover:text-foreground'}`}>
            {e ? ESTADOS_CAMPANA[e].etiqueta : 'Todas'} ({e ? campanas.filter((c) => c.estado === e).length : campanas.length})
          </button>
        ))}
      </div>
      {!visibles.length ? (
        <div className='rounded-lg border border-dashed border-input bg-card p-10 text-center text-sm text-muted-foreground'>
          {campanas.length ? 'No hay campañas en este estado.' : 'Aún no hay campañas. Necesitas una plantilla publicada y una lista de contactos.'}
        </div>
      ) : (
        <div className='relative overflow-x-auto rounded-lg border border-border bg-card'>
          <table className='w-full min-w-[1000px] text-sm'>
            <thead className='bg-muted/40 text-left text-xs text-muted-foreground'>
              <tr>
                <th className='px-4 py-2'>Campaña</th>
                <th className='px-4 py-2'>Estado</th>
                <th className='px-4 py-2'>Acciones</th>
                <th className='px-4 py-2'>Listas</th>
                <th className='px-4 py-2'>Envío</th>
                <th className='px-4 py-2 text-right'>Destinatarios</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((c) => (
                <tr key={c.id} className='border-t border-border/70 align-top hover:bg-muted/30'>
                  <td className='px-4 py-3'>
                    <EnlaceFila href={`/administre/email/campanas/${c.id}`} className='font-semibold text-foreground hover:underline'>
                      {c.nombre}
                    </EnlaceFila>
                    <p className='font-mono text-xs text-muted-foreground'>{c.plantilla}</p>
                  </td>
                  <td className='px-4 py-3'>
                    <EstadoCampanaBadge estado={c.estado} />
                  </td>
                  <td className='px-4 py-3'>
                    <AccionesCampana campana={c} />
                  </td>
                  <td className='px-4 py-3 text-xs text-muted-foreground'>{c.listas.map((id) => nombres.get(id) ?? `#${id}`).join(', ') || '—'}</td>
                  <td className='px-4 py-3 text-xs'>
                    {c.estado === 'PROGRAMADA' ? `Programada: ${fechaHora(c.programada_para)}` : c.iniciada_at ? `Enviada: ${fechaHora(c.iniciada_at)}` : `Creada: ${fechaHora(c.created_at)}`}
                  </td>
                  <td className='px-4 py-3 text-right tabular-nums'>{c.encolados != null ? c.encolados.toLocaleString('es-CO') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
