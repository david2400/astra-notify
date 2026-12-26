/** @format */

import { HiCheck } from 'react-icons/hi2';
import { Estado, type Tono } from '@/components/estado';
import type { EstadoCampana } from '@/server/domains/administre/campanas/types';

export const ESTADOS_CAMPANA: Record<EstadoCampana, { etiqueta: string; tono: Tono }> = {
  BORRADOR: { etiqueta: 'Borrador', tono: 'neutro' },
  PROGRAMADA: { etiqueta: 'Programada', tono: 'proceso' },
  ENVIANDO: { etiqueta: 'Enviando', tono: 'aviso' },
  ENVIADA: { etiqueta: 'Enviada', tono: 'exito' },
  FALLIDA: { etiqueta: 'Fallida', tono: 'error' },
  CANCELADA: { etiqueta: 'Cancelada', tono: 'neutro' },
};

export function EstadoCampanaBadge({ estado }: { estado: EstadoCampana }) {
  const e = ESTADOS_CAMPANA[estado] ?? ESTADOS_CAMPANA.BORRADOR;
  return <Estado tono={e.tono}>{e.etiqueta}</Estado>;
}

/** Recorrido normal de una campaña; FALLIDA se detuvo al enviar y CANCELADA no llegó a empezar. */
const PASOS_CAMPANA: { estado: EstadoCampana; ayuda: string }[] = [
  { estado: 'BORRADOR', ayuda: 'La preparas y la revisas' },
  { estado: 'PROGRAMADA', ayuda: 'Al pulsar Enviar o Programar' },
  { estado: 'ENVIANDO', ayuda: 'Sola, al llegar la hora' },
  { estado: 'ENVIADA', ayuda: 'Sola, con todo en la cola' },
];

const AVISO_CAMPANA: Partial<Record<EstadoCampana, string>> = {
  FALLIDA: 'El envío falló y se detuvo.',
  CANCELADA: 'La campaña se canceló y no se enviará.',
};

/** Pasos de la campaña con el actual resaltado y qué la hace avanzar. */
export function PasosCampana({ estado }: { estado: EstadoCampana }) {
  const visible: EstadoCampana = estado === 'FALLIDA' ? 'ENVIANDO' : estado;
  const actual = PASOS_CAMPANA.findIndex((p) => p.estado === visible);
  const aviso = AVISO_CAMPANA[estado];
  return (
    <section aria-label='Estado de la campaña' className='rounded-lg border border-border bg-card p-4 sm:p-5'>
      <ol className='grid gap-3 sm:grid-cols-4'>
        {PASOS_CAMPANA.map((p, i) => {
          const hecho = i < actual || estado === 'ENVIADA';
          const activo = i === actual && !hecho;
          const falla = activo && estado === 'FALLIDA';
          const circulo = hecho
            ? 'border-emerald-700 bg-emerald-700 text-white'
            : falla
              ? 'border-destructive text-destructive'
              : activo
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border text-muted-foreground';
          return (
            <li key={p.estado} aria-current={i === actual ? 'step' : undefined} className='flex items-start gap-3'>
              <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 text-xs font-bold ${circulo}`}>
                {hecho ? <HiCheck className='h-4 w-4' aria-hidden='true' /> : i + 1}
              </span>
              <div className='min-w-0'>
                <p className={`text-sm ${i === actual ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}>
                  {falla ? ESTADOS_CAMPANA.FALLIDA.etiqueta : ESTADOS_CAMPANA[p.estado].etiqueta}
                </p>
                <p className='text-xs text-muted-foreground'>{p.ayuda}</p>
              </div>
            </li>
          );
        })}
      </ol>
      {aviso ? <p className='mt-3 text-sm text-destructive'>{aviso}</p> : null}
    </section>
  );
}

// Node y el navegador separan «p. m.» con espacios Unicode distintos y eso rompe la hidratación: se dejan normales.
export const fechaHora = (f?: string | null) =>
  f ? new Date(f).toLocaleString('es-CO', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'America/Bogota' }).replace(/\s/g, ' ') : '—';
