/** @format */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { HiOutlineInboxStack, HiOutlinePaperAirplane } from 'react-icons/hi2';
import { Modal } from '@repo/ui/modals/scenes';
import { Buttons } from '@repo/ui/buttons/scenes';
import { cancelarEnvioEmailServerAction, reintentarEnvioEmailServerAction } from '@/app/[locale]/(protected)/administre/email/envios/actions';
import { EmptyState } from '@/components/feedback/empty-state';
import type { ITipoMensaje } from '@/server/domains/administre/email/tipos-mensaje/types';
import type { IPlantilla } from '@/server/domains/administre/email/plantillas/types';
import { EstadoEntregaBadge, EstadoEnvioBadge } from '../../shared/components/estado-envio-badge';
import { ManagerHeader } from '../../shared/components/manager-header';
import { confirmar, ejecutarAccion } from '../../shared/utils/feedback';
import { fechaCorta } from '../../shared/utils/formato';
import { GRUPOS_ENTREGA, type IEnvio, type IFiltroEnvios, type IPagina } from '../models/envio.interface';
import { FormEnvioPrueba } from '../scenes/form-envio-prueba';
import { DetalleEnvio } from './detalle-envio';
import { FiltrosEnvios } from './filtros-envios';

interface Props {
  pagina: IPagina<IEnvio>;
  filtro: IFiltroEnvios;
  tipos: ITipoMensaje[];
  plantillas: IPlantilla[];
  /** false oculta el botón "Enviar prueba" (historial de Notificaciones). */
  mostrarPrueba?: boolean;
  /** Historial de una sola plantilla (página de seguimiento): oculta el filtro de plantilla y el encabezado. */
  plantillaFija?: string;
}

/** Pestañas rápidas por resultado de entrega (como los logs de Brevo). */
function PestanasEntrega({ filtro }: { filtro: IFiltroEnvios }) {
  const router = useRouter();
  const activo =
    GRUPOS_ENTREGA.find((g) => g.estado_entrega === (filtro.estado_entrega ?? '') && g.estado === (filtro.estado ?? ''))?.id ??
    (filtro.estado || filtro.estado_entrega ? null : 'todos');
  const ir = (g: (typeof GRUPOS_ENTREGA)[number]) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(filtro)) {
      if (v !== undefined && v !== '' && !['page', 'estado', 'estado_entrega'].includes(k)) q.set(k, String(v));
    }
    if (g.estado_entrega) q.set('estado_entrega', g.estado_entrega);
    if (g.estado) q.set('estado', g.estado);
    router.push(`?${q.toString()}`, { scroll: false });
  };
  return (
    <div role='tablist' aria-label='Resultado de entrega' className='flex flex-wrap gap-1 border-b border-border'>
      {GRUPOS_ENTREGA.map((g) => (
        <button
          key={g.id}
          type='button'
          role='tab'
          aria-selected={activo === g.id}
          onClick={() => ir(g)}
          className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium transition ${
            activo === g.id ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}>
          {g.etiqueta}
        </button>
      ))}
    </div>
  );
}

/** Historial de envíos de email (paginado en el gateway) con detalle, cancelar, reintentar y envío de prueba. */
export function EnvioEmailManager({ pagina, filtro, tipos, plantillas, mostrarPrueba = true, plantillaFija }: Props) {
  const router = useRouter();
  const [detalle, setDetalle] = useState<string | null>(null);
  const [probando, setProbando] = useState(false);
  const [procesando, setProcesando] = useState<string | null>(null);

  const irAPagina = (page: number) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(filtro)) if (v !== undefined && v !== '' && k !== 'page') q.set(k, String(v));
    q.set('page', String(page));
    router.push(`?${q.toString()}`, { scroll: false });
  };

  const accion = async (e: IEnvio, tipo: 'cancelar' | 'reintentar') => {
    const cancelar = tipo === 'cancelar';
    if (!(await confirmar(cancelar ? '¿Cancelar el envío?' : '¿Reintentar el envío?', cancelar ? 'Solo aplica si aún no se ha entregado.' : 'Se reencola desde el primer paso de su ruta.'))) return;
    setProcesando(e.envio_id);
    const r = await ejecutarAccion(() => (cancelar ? cancelarEnvioEmailServerAction(e.envio_id) : reintentarEnvioEmailServerAction(e.envio_id)), {
      exito: cancelar ? 'Envío cancelado' : 'Envío reencolado',
      error: cancelar ? 'No se pudo cancelar.' : 'No se pudo reintentar.',
    });
    setProcesando(null);
    if (r) router.refresh();
  };

  const opcionesTipo = tipos.map((t) => ({ value: t.codigo, label: t.codigo }));
  const desde = pagina.total_elements === 0 ? 0 : pagina.page * pagina.size + 1;
  const hasta = Math.min((pagina.page + 1) * pagina.size, pagina.total_elements);

  return (
    <section className='flex flex-col gap-6'>
      <div className={`flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between ${plantillaFija ? 'hidden' : ''}`}>
        <ManagerHeader
          icon={<HiOutlineInboxStack className='h-6 w-6' />}
          title='Envíos'
          description='Historial de la cola: estado de procesamiento, estado de entrega (webhooks), intentos por proveedor y fallback.'
        />
        {mostrarPrueba ? (
          <Buttons className='inline-flex shrink-0 items-center gap-2' onClick={() => setProbando(true)}>
            <HiOutlinePaperAirplane className='h-4 w-4' />
            Enviar prueba
          </Buttons>
        ) : null}
      </div>

      <FiltrosEnvios
        filtro={filtro}
        tipos={opcionesTipo}
        plantillaFija={plantillaFija}
        plantillas={plantillas.map((p) => ({ value: p.codigo, label: `${p.codigo} — ${p.nombre}` }))}
      />
      <PestanasEntrega filtro={plantillaFija ? { ...filtro, plantilla: undefined } : filtro} />

      {pagina.content.length === 0 ? (
        <EmptyState title='No hay envíos' description='Ajusta los filtros o haz un envío de prueba.' />
      ) : (
        <div className='overflow-x-auto rounded-lg border border-border bg-card shadow-[var(--shadow-xs)]'>
          <table className='w-full min-w-[1100px] text-sm'>
            <thead className='border-b border-border bg-muted/60 text-left text-xs font-medium text-muted-foreground'>
              <tr>
                <th className='h-10 px-4 py-2 font-medium'>Creado</th>
                <th className='h-10 px-4 py-2 font-medium'>Destinatario</th>
                <th className='h-10 px-4 py-2 font-medium'>Asunto</th>
                <th className='h-10 px-4 py-2 font-medium'>Tipo</th>
                <th className='h-10 px-4 py-2 font-medium'>Estado</th>
                <th className='h-10 px-4 py-2 font-medium'>Entrega</th>
                <th className='h-10 px-4 py-2 font-medium'>Proveedor</th>
                <th className='h-10 px-4 py-2 font-medium'>Intentos</th>
                <th className='h-10 px-4 py-2 font-medium'>Acciones</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-border'>
              {pagina.content.map((e) => (
                <tr key={e.envio_id} className='align-top transition-colors hover:bg-muted/40'>
                  <td className='whitespace-nowrap px-4 py-3 text-xs text-muted-foreground'>{fechaCorta(e.created_at)}</td>
                  <td className='px-4 py-3'>
                    <p className='font-medium text-foreground'>{e.destino_principal}</p>
                    {(e.total_destinatarios ?? 1) > 1 ? <p className='text-xs text-muted-foreground'>+{(e.total_destinatarios ?? 1) - 1} más</p> : null}
                  </td>
                  <td className='max-w-xs px-4 py-3'>
                    <p className='line-clamp-2'>{e.asunto}</p>
                    {e.plantilla ? <p className='text-xs text-muted-foreground'>Plantilla {e.plantilla}</p> : null}
                  </td>
                  <td className='px-4 py-3 text-xs'>{e.tipo_mensaje}</td>
                  <td className='px-4 py-3'>
                    <EstadoEnvioBadge estado={e.estado} />
                    {e.codigo_error ? <p className='mt-1 text-xs text-destructive'>{e.codigo_error}</p> : null}
                  </td>
                  <td className='px-4 py-3'><EstadoEntregaBadge estado={e.estado_entrega} /></td>
                  <td className='px-4 py-3 text-xs'>{e.proveedor ? `${e.proveedor} / ${e.cuenta}` : '--'}</td>
                  <td className='px-4 py-3 text-center'>{e.total_intentos ?? 0}</td>
                  <td className='px-4 py-3'>
                    <div className='flex flex-wrap gap-2'>
                      <Buttons size='sm' variant='outline' onClick={() => setDetalle(e.envio_id)}>Detalle</Buttons>
                      {e.estado === 'PENDIENTE' || e.estado === 'REINTENTO' ? (
                        <Buttons size='sm' variant='ghost' className='text-destructive' loading={procesando === e.envio_id} onClick={() => accion(e, 'cancelar')}>
                          Cancelar
                        </Buttons>
                      ) : null}
                      {e.estado === 'FALLIDO' ? (
                        <Buttons size='sm' variant='ghost' loading={procesando === e.envio_id} onClick={() => accion(e, 'reintentar')}>
                          Reintentar
                        </Buttons>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className='flex flex-wrap items-center justify-between gap-3 text-sm'>
        <span className='text-muted-foreground'>
          {desde}–{hasta} de {pagina.total_elements}
        </span>
        <div className='flex gap-2'>
          <Buttons size='sm' variant='outline' disabled={pagina.page <= 0} onClick={() => irAPagina(pagina.page - 1)}>Anterior</Buttons>
          <span className='px-2 py-1 tabular-nums text-muted-foreground'>Página {pagina.page + 1} de {Math.max(1, pagina.total_pages)}</span>
          <Buttons size='sm' variant='outline' disabled={pagina.page + 1 >= pagina.total_pages} onClick={() => irAPagina(pagina.page + 1)}>Siguiente</Buttons>
          <Buttons size='sm' variant='ghost' onClick={() => router.refresh()}>Actualizar</Buttons>
        </div>
      </div>

      <Modal size='xl' title='Detalle del envío' open={detalle !== null} onOpenChange={(open) => !open && setDetalle(null)} hideDefaultFooter>
        {detalle ? <DetalleEnvio envioId={detalle} /> : null}
      </Modal>
      <Modal size='lg' title='Enviar email de prueba' open={probando} onOpenChange={setProbando} hideDefaultFooter>
        <FormEnvioPrueba
          tipos={opcionesTipo}
          plantillas={plantillas.filter((p) => !p.eliminado).map((p) => ({ value: p.codigo, label: `${p.codigo} — ${p.nombre}` }))}
          onEnviado={(id) => {
            setProbando(false);
            setDetalle(id);
          }}
        />
      </Modal>
    </section>
  );
}
