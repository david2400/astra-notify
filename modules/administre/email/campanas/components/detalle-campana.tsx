/** @format */

'use client';

import { Suspense, use, useCallback, useEffect, useState, type ComponentProps } from 'react';
import {
  HiCheck,
  HiOutlineArrowLeft,
  HiOutlineCalendarDays,
  HiOutlineExclamationTriangle,
  HiOutlinePaperAirplane,
  HiOutlinePencilSquare,
  HiOutlineTrash,
  HiOutlineXCircle,
} from 'react-icons/hi2';
import { Buttons } from '@repo/ui/buttons/scenes';
import { CardsSkeleton, FormSkeleton } from '@/components/feedback/page-skeletons';
import { Link, useRouter } from '@/shared/i18n/routing';
import {
  cancelarCampanaServerAction,
  desprogramarCampanaServerAction,
  eliminarCampanaServerAction,
  programarCampanaServerAction,
  progresoCampanaServerAction,
  pruebaCampanaServerAction,
  validarCampanaServerAction,
} from '@/app/[locale]/(protected)/administre/email/campanas/actions';
import type { ICampana, IProgresoCampana, IValidacionCampana } from '@/server/domains/administre/campanas/types';
import type { ILista } from '@/server/domains/administre/audiencias/types';
import type { IPlantilla } from '@/server/domains/administre/email/plantillas/types';
import type { IEstadisticasEnvio } from '@/server/domains/administre/email/envios/types';
import type { OpcionSelect } from '../../shared/components/native-select';
import { confirmar, ejecutarAccion } from '../../shared/utils/feedback';
import { PanelEstadisticas } from '../../seguimiento';
import { EstadoCampanaBadge, PasosCampana, fechaHora } from './estado-campana';
import { FormCampana } from './form-campana';

/** Avance de la cola cada 5 s; página completa cada 6 ciclos (30 s). */
const CICLO_MS = 5000;
const CICLOS_POR_REFRESCO = 6;

const claseInput = 'h-9 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30';

function Tarjeta({ titulo, children, accion }: { titulo: string; children: React.ReactNode; accion?: React.ReactNode }) {
  return (
    <section className='space-y-3 rounded-lg border border-border bg-card p-4 sm:p-5'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <h2 className='text-base font-semibold'>{titulo}</h2>
        {accion}
      </div>
      {children}
    </section>
  );
}

/** Embudo de audiencia: contactos de las listas → excluidos → recibirán. */
function Embudo({ total, sinDestino, noSuscritos, suprimidos, enviables }: { total: number; sinDestino: number; noSuscritos: number; suprimidos: number; enviables: number }) {
  const filas = [
    { t: 'Contactos en las listas', n: total, c: 'bg-slate-400' },
    { t: 'Sin email', n: sinDestino, c: 'bg-slate-300', menos: true },
    { t: 'Dados de baja', n: noSuscritos, c: 'bg-amber-400', menos: true },
    { t: 'Suprimidos (rebote, queja, manual)', n: suprimidos, c: 'bg-destructive/70', menos: true },
    { t: 'Recibirán la campaña', n: enviables, c: 'bg-emerald-600' },
  ];
  return (
    <ul className='space-y-1.5 text-sm'>
      {filas.map((f) => (
        <li key={f.t} className='grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3'>
          <div className='space-y-1'>
            <span className={f.menos ? 'text-muted-foreground' : 'font-medium'}>
              {f.menos ? '− ' : ''}
              {f.t}
            </span>
            <div className='h-1.5 overflow-hidden rounded-full bg-muted'>
              <div className={`h-full ${f.c}`} style={{ width: `${total ? Math.round((f.n / total) * 100) : 0}%` }} />
            </div>
          </div>
          <span className='tabular-nums font-semibold'>{f.n.toLocaleString('es-CO')}</span>
        </li>
      ))}
    </ul>
  );
}

export interface OpcionesEdicion {
  plantillas: IPlantilla[];
  tipos: OpcionSelect[];
}

/** Formulario de edición: espera las plantillas y los tipos sin frenar el resto de la pantalla. */
function EdicionCampana({ opciones, ...resto }: { opciones: Promise<OpcionesEdicion> } & Omit<ComponentProps<typeof FormCampana>, 'plantillas' | 'tipos'>) {
  const { plantillas, tipos } = use(opciones);
  return <FormCampana {...resto} plantillas={plantillas} tipos={tipos} />;
}

/** Estadísticas de entrega: llegan después de la cabecera y los totales. */
function ResultadosCampana({ estadisticas, etiqueta }: { estadisticas: Promise<IEstadisticasEnvio | null>; etiqueta: string }) {
  const datos = use(estadisticas);
  if (!datos) return <p className='text-sm text-muted-foreground'>Las estadísticas de entrega no están disponibles en este momento.</p>;
  return (
    <Tarjeta titulo='Resultados'>
      <PanelEstadisticas inicial={datos} etiqueta={etiqueta} diasIniciales={30} />
    </Tarjeta>
  );
}

/** Hora local de Colombia para el input datetime-local. */
function aLocal(d: Date): string {
  const co = new Date(d.getTime() - 5 * 3600000);
  return co.toISOString().slice(0, 16);
}

export function DetalleCampana({
  campana: inicial,
  listas,
  opcionesEdicion,
  estadisticas,
}: {
  campana: ICampana;
  listas: ILista[];
  /** Solo trae datos en borrador. */
  opcionesEdicion: Promise<OpcionesEdicion>;
  /** null si la campaña no se ha enviado o si no se pudieron leer. */
  estadisticas: Promise<IEstadisticasEnvio | null>;
}) {
  const router = useRouter();
  const [c, setC] = useState(inicial);
  const [editando, setEditando] = useState(false);
  const [validacion, setValidacion] = useState<IValidacionCampana | null>(null);
  const [validando, setValidando] = useState(false);
  const [progreso, setProgreso] = useState<IProgresoCampana | null>(null);
  const [pruebas, setPruebas] = useState('');
  const [enviandoPrueba, setEnviandoPrueba] = useState(false);
  const [cuando, setCuando] = useState<'ahora' | 'programar'>('ahora');
  const [fecha, setFecha] = useState(aLocal(new Date(Date.now() + 3600000)));
  const [procesando, setProcesando] = useState(false);

  useEffect(() => setC(inicial), [inicial]);
  const nombres = new Map(listas.map((l) => [l.id, l.nombre]));
  const borrador = c.estado === 'BORRADOR';
  const enviada = ['ENVIANDO', 'ENVIADA', 'FALLIDA'].includes(c.estado);

  const validar = useCallback(async () => {
    setValidando(true);
    const r = await validarCampanaServerAction(c.id);
    setValidando(false);
    setValidacion(r.success ? r.data : { ok: false, audiencia: { total: 0, sin_destino: 0, no_suscritos: 0, suprimidos: 0, enviables: 0 }, problemas: [r.error], advertencias: [], variables_sin_dato: {} });
  }, [c.id]);

  useEffect(() => {
    if (c.estado === 'BORRADOR' || c.estado === 'PROGRAMADA') void validar();
  }, [c.estado, c.updated_at, validar]);

  // Avance en la cola mientras se envía (o hasta que no queden pendientes). Cada ciclo consulta solo el avance; la
  // página completa (estado, totales y estadísticas) se refresca cada 30 s y al terminar. Con la pestaña oculta se pausa.
  useEffect(() => {
    if (!enviada) return;
    let vivo = true;
    let consultando = false;
    let terminado = false;
    let ciclos = 0;
    let t: ReturnType<typeof setTimeout>;
    const ciclo = async () => {
      if (document.hidden || consultando || terminado) return;
      consultando = true;
      const r = await progresoCampanaServerAction(c.id);
      consultando = false;
      if (!vivo) return;
      if (r.success) setProgreso(r.data);
      const enviando = c.estado === 'ENVIANDO';
      terminado = !enviando && !(r.success && r.data.pendientes > 0);
      const alFinal = r.success && (enviando ? r.data.finalizado : terminado);
      if (ciclos > 0 && (alFinal || ciclos % CICLOS_POR_REFRESCO === 0)) router.refresh();
      ciclos += 1;
      if (!terminado) t = setTimeout(() => void ciclo(), CICLO_MS);
    };
    const alCambiarVisibilidad = () => {
      if (document.hidden) return;
      clearTimeout(t);
      void ciclo();
    };
    document.addEventListener('visibilitychange', alCambiarVisibilidad);
    void ciclo();
    return () => {
      vivo = false;
      clearTimeout(t);
      document.removeEventListener('visibilitychange', alCambiarVisibilidad);
    };
  }, [c.id, c.estado, enviada, router]);

  // Programada: notificacion la lanza sola al llegar la hora. Desde ese momento se refresca hasta ver el cambio de estado.
  useEffect(() => {
    if (c.estado !== 'PROGRAMADA') return;
    const hora = c.programada_para ? Date.parse(c.programada_para) : 0;
    const t = setInterval(() => {
      if (!document.hidden && Date.now() >= hora) router.refresh();
    }, CICLO_MS);
    return () => clearInterval(t);
  }, [c.estado, c.programada_para, router]);

  const accion = async (fn: () => Promise<{ success: true; data: ICampana } | { success: false; error: string }>, exito: string) => {
    setProcesando(true);
    const r = await ejecutarAccion(fn, { exito, error: 'No se pudo completar.' });
    setProcesando(false);
    if (r) {
      setC(r);
      router.refresh();
    }
  };

  const programar = async () => {
    const ahora = cuando === 'ahora';
    const iso = ahora ? null : new Date(`${fecha}:00-05:00`).toISOString();
    const n = validacion?.audiencia.enviables ?? 0;
    if (
      !(await confirmar(
        ahora ? `¿Enviar ahora a ${n.toLocaleString('es-CO')} contacto(s)?` : `¿Programar para el ${fechaHora(iso)}?`,
        'La audiencia se calcula al momento del envío (contactos de las listas en ese momento, sin bajas ni supresiones).',
        ahora ? 'Sí, enviar' : 'Sí, programar',
      ))
    )
      return;
    await accion(() => programarCampanaServerAction(c.id, iso), ahora ? 'Campaña en camino: se envía en unos segundos' : 'Campaña programada');
  };

  const prueba = async () => {
    const emails = pruebas.split(/[\s,;]+/).map((x) => x.trim()).filter(Boolean);
    if (!emails.length) return;
    setEnviandoPrueba(true);
    await ejecutarAccion(() => pruebaCampanaServerAction(c.id, emails.slice(0, 5)), { exito: 'Prueba enviada a la cola', error: 'No se pudo enviar la prueba.' });
    setEnviandoPrueba(false);
  };

  const eliminar = async () => {
    if (!(await confirmar(`¿Borrar la campaña "${c.nombre}"?`, undefined, 'Sí, borrar'))) return;
    const r = await ejecutarAccion(() => eliminarCampanaServerAction(c.id), { exito: 'Campaña borrada', error: 'No se pudo borrar.' });
    if (r !== null) {
      router.replace('/administre/email/campanas');
      router.refresh();
    }
  };

  const v = validacion;

  return (
    <section className='mx-auto w-full max-w-[1400px] space-y-6'>
      <Link
        href='/administre/email/campanas'
        className='inline-flex h-9 w-fit items-center gap-2 rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'>
        <HiOutlineArrowLeft className='h-4 w-4' aria-hidden='true' /> Volver a campañas
      </Link>
      <header className='flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5'>
        <div className='space-y-2'>
          <div className='flex items-center gap-2'>
            <h1 className='text-xl font-semibold tracking-tight text-foreground sm:text-2xl'>{c.nombre}</h1>
            <EstadoCampanaBadge estado={c.estado} />
          </div>
          <p className='text-sm text-muted-foreground'>
            Plantilla <span className='font-mono'>{c.plantilla}</span>
            {c.tipo_mensaje ? ` · tipo ${c.tipo_mensaje}` : ''} · Listas: {c.listas.map((id) => nombres.get(id) ?? `#${id}`).join(', ') || '—'}
          </p>
          {c.descripcion ? <p className='text-sm'>{c.descripcion}</p> : null}
        </div>
        <div className='flex flex-wrap gap-2'>
          {borrador && !editando ? (
            <Buttons type='button' variant='outline' onClick={() => setEditando(true)}>
              <HiOutlinePencilSquare className='h-4 w-4' /> Editar
            </Buttons>
          ) : null}
          {c.estado === 'PROGRAMADA' ? (
            <Buttons type='button' variant='outline' loading={procesando} onClick={() => void accion(() => desprogramarCampanaServerAction(c.id), 'Vuelve a borrador')}>
              Desprogramar
            </Buttons>
          ) : null}
          {borrador || c.estado === 'PROGRAMADA' ? (
            <Buttons type='button' variant='ghost' className='text-destructive' disabled={procesando} onClick={() => void accion(() => cancelarCampanaServerAction(c.id), 'Campaña cancelada')}>
              <HiOutlineXCircle className='h-4 w-4' /> Cancelar
            </Buttons>
          ) : null}
          {borrador || c.estado === 'CANCELADA' ? (
            <Buttons type='button' variant='ghost' className='text-destructive' onClick={() => void eliminar()}>
              <HiOutlineTrash className='h-4 w-4' /> Borrar
            </Buttons>
          ) : null}
        </div>
      </header>

      <PasosCampana estado={c.estado} />

      {editando ? (
        <Tarjeta titulo='Editar campaña'>
          <Suspense fallback={<FormSkeleton />}>
            <EdicionCampana
              opciones={opcionesEdicion}
              campana={c}
              listas={listas}
              onCancelar={() => setEditando(false)}
              onGuardado={(x) => {
                setC(x);
                setEditando(false);
                router.refresh();
              }}
            />
          </Suspense>
        </Tarjeta>
      ) : null}

      {c.estado === 'PROGRAMADA' ? (
        <div className='flex items-center gap-3 rounded-lg border border-sky-500/40 bg-sky-500/5 p-4 text-sm'>
          <HiOutlineCalendarDays className='h-6 w-6 text-sky-700' />
          <div>
            <p className='font-semibold'>Se enviará el {fechaHora(c.programada_para)}</p>
            <p className='text-muted-foreground'>Para cambiarla, desprograma (vuelve a borrador), edita y programa de nuevo.</p>
          </div>
        </div>
      ) : null}

      {(borrador || c.estado === 'PROGRAMADA') && !editando ? (
        <div className='grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]'>
          <Tarjeta
            titulo='Revisión antes de enviar'
            accion={
              <Buttons type='button' size='sm' variant='outline' loading={validando} onClick={() => void validar()}>
                Revisar de nuevo
              </Buttons>
            }>
            {!v ? (
              <p className='text-sm text-muted-foreground'>Revisando…</p>
            ) : (
              <div className='space-y-4'>
                <Embudo total={v.audiencia.total} sinDestino={v.audiencia.sin_destino} noSuscritos={v.audiencia.no_suscritos} suprimidos={v.audiencia.suprimidos} enviables={v.audiencia.enviables} />
                {v.plantilla ? (
                  <p className='text-xs text-muted-foreground'>
                    Plantilla {v.plantilla.nombre} · versión publicada {v.plantilla.version_publicada ?? '—'} · variables:{' '}
                    {v.plantilla.variables.map((x) => x.nombre).join(', ') || 'ninguna'}
                  </p>
                ) : null}
                {v.problemas.length ? (
                  <ul className='space-y-1.5'>
                    {v.problemas.map((p) => (
                      <li key={p} className='flex gap-2 rounded-lg bg-destructive/5 p-2 text-sm text-destructive'>
                        <HiOutlineXCircle className='h-4 w-4 shrink-0' /> {p}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className='flex items-center gap-2 text-sm font-medium text-emerald-700'>
                    <HiCheck className='h-4 w-4' /> Lista para enviar
                  </p>
                )}
                {v.advertencias.length ? (
                  <ul className='space-y-1.5'>
                    {v.advertencias.map((a) => (
                      <li key={a} className='flex gap-2 rounded-lg bg-amber-500/10 p-2 text-sm text-amber-900 dark:text-amber-200'>
                        <HiOutlineExclamationTriangle className='h-4 w-4 shrink-0' /> {a}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            )}
          </Tarjeta>
          <div className='space-y-6'>
            <Tarjeta titulo='Enviar una prueba'>
              <p className='text-xs text-muted-foreground'>Hasta 5 correos. Si el correo es de un contacto se usan sus datos; si no, datos de ejemplo.</p>
              <div className='flex gap-2'>
                <input className={`${claseInput} flex-1`} placeholder='tu@empresa.com' value={pruebas} onChange={(e) => setPruebas(e.target.value)} />
                <Buttons type='button' variant='outline' loading={enviandoPrueba} disabled={!pruebas.trim() || !v?.plantilla?.version_publicada} onClick={() => void prueba()}>
                  Probar
                </Buttons>
              </div>
            </Tarjeta>
            {borrador ? (
              <Tarjeta titulo='Envío'>
                <div className='space-y-2 text-sm'>
                  <label className='flex items-center gap-2'>
                    <input type='radio' name='cuando' className='accent-primary' checked={cuando === 'ahora'} onChange={() => setCuando('ahora')} /> Enviar ahora
                  </label>
                  <label className='flex items-center gap-2'>
                    <input type='radio' name='cuando' className='accent-primary' checked={cuando === 'programar'} onChange={() => setCuando('programar')} /> Programar
                  </label>
                  {cuando === 'programar' ? (
                    <input type='datetime-local' aria-label='Fecha y hora (Colombia)' className={claseInput} value={fecha} min={aLocal(new Date())} onChange={(e) => setFecha(e.target.value)} />
                  ) : null}
                </div>
                <Buttons type='button' className='w-full' loading={procesando} disabled={!v?.ok} onClick={() => void programar()}>
                  <HiOutlinePaperAirplane className='h-4 w-4' /> {cuando === 'ahora' ? `Enviar a ${(v?.audiencia.enviables ?? 0).toLocaleString('es-CO')} contactos` : 'Programar envío'}
                </Buttons>
                {!v?.ok && v ? <p className='text-xs text-destructive'>Resuelve los problemas de la revisión para enviar.</p> : null}
              </Tarjeta>
            ) : null}
          </div>
        </div>
      ) : null}

      {enviada ? (
        <>
          <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
            {(
              [
                ['Contactos en las listas', c.audiencia_total],
                ['Enviados a la cola', c.encolados],
                ['Excluidos (baja o supresión)', (c.excluidos_no_suscritos ?? 0) + (c.excluidos_suprimidos ?? 0)],
                ['Sin email', c.excluidos_sin_destino],
              ] as const
            ).map(([t, n]) => (
              <div key={t} className='rounded-lg border border-border bg-card p-4'>
                <p className='text-xs text-muted-foreground'>{t}</p>
                <p className='text-2xl font-bold tabular-nums'>{n != null ? n.toLocaleString('es-CO') : '—'}</p>
              </div>
            ))}
          </div>
          {c.estado === 'FALLIDA' ? (
            <p className='flex gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive'>
              <HiOutlineXCircle className='h-5 w-5 shrink-0' /> El envío se detuvo: {c.error ?? 'error desconocido'}. Los {c.encolados ?? 0} ya encolados siguen su curso.
            </p>
          ) : null}
          <p className='text-sm text-muted-foreground'>
            Iniciada {fechaHora(c.iniciada_at)}
            {c.lanzado_por_nombre ? ` por ${c.lanzado_por_nombre}` : ''}
            {progreso ? ` · cola: ${progreso.pendientes ? `${progreso.pendientes} bloque(s) pendientes` : 'todo entregado al gateway'}` : ''} ·{' '}
            <Link href={`/administre/email/envios?etiqueta=${encodeURIComponent(c.etiqueta)}`} className='underline'>
              Ver los envíos uno por uno
            </Link>
          </p>
          <Suspense
            fallback={
              <Tarjeta titulo='Resultados'>
                <CardsSkeleton />
              </Tarjeta>
            }>
            <ResultadosCampana estadisticas={estadisticas} etiqueta={c.etiqueta} />
          </Suspense>
        </>
      ) : null}
    </section>
  );
}
