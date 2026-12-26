/** @format */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { HiOutlinePaperAirplane } from 'react-icons/hi2';
import { Modal } from '@repo/ui/modals/scenes';
import { Buttons } from '@repo/ui/buttons/scenes';
import { cancelarEnvioEmailServerAction, reintentarEnvioEmailServerAction } from '@/app/[locale]/(protected)/administre/email/envios/actions';
import { Paginacion } from '@/components/data-table/paginacion';
import { PanelLateral } from '@/components/layout/panel-lateral';
import { EmptyState } from '@/components/feedback/empty-state';
import type { ITipoMensaje } from '@/server/domains/administre/email/tipos-mensaje/types';
import type { IPlantilla } from '@/server/domains/administre/email/plantillas/types';
import { EstadoEntregaBadge, EstadoEnvioBadge } from '../../shared/components/estado-envio-badge';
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
  /** Historial de una sola plantilla (página de seguimiento): oculta el filtro de plantilla y el envío de prueba. */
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
  return (
    <section className='flex flex-col gap-4'>
      {mostrarPrueba && !plantillaFija ? (
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <h2 className='text-base font-semibold text-foreground'>Correos enviados</h2>
          <Buttons size='sm' leftIcon={<HiOutlinePaperAirplane className='h-4 w-4' aria-hidden='true' />} onClick={() => setProbando(true)}>
            Enviar prueba
          </Buttons>
        </div>
      ) : null}

      <FiltrosEnvios
        key={JSON.stringify({ ...filtro, page: 0 })}
        filtro={filtro}
        tipos={opcionesTipo}
        plantillaFija={plantillaFija}
        plantillas={plantillas.map((p) => ({ value: p.codigo, label: `${p.codigo} — ${p.nombre}` }))}
      />
      <PestanasEntrega filtro={plantillaFija ? { ...filtro, plantilla: undefined } : filtro} />

      {pagina.content.length === 0 ? (
        <EmptyState title='No hay envíos' description='Ajusta los filtros o haz un envío.' />
      ) : (
        <div className='overflow-hidden rounded-lg border border-border bg-card'>
          <div className='relative overflow-x-auto'>
            <table className='block w-full text-sm md:table md:min-w-[940px]'>
              <thead className='hidden border-b border-border bg-muted/50 text-left text-xs text-muted-foreground md:table-header-group'>
                <tr>
                  <th scope='col' className='px-4 py-2.5 font-medium'>Creado</th>
                  <th scope='col' className='px-4 py-2.5 font-medium'>Destinatario</th>
                  <th scope='col' className='px-4 py-2.5 font-medium'>Estado</th>
                  <th scope='col' className='px-4 py-2.5 font-medium'>Asunto</th>
                  <th scope='col' className='px-4 py-2.5 font-medium'>Tipo</th>
                  <th scope='col' className='px-4 py-2.5 font-medium'>Proveedor y cuenta</th>
                  <th scope='col' className='px-4 py-2.5 text-right font-medium'>Intentos</th>
                  <th scope='col' className='px-4 py-2.5 font-medium'>Entrega</th>
                  <th scope='col' className='w-12 px-2 py-2.5'><span className='sr-only'>Acciones</span></th>
                </tr>
              </thead>
              <tbody className='block divide-y divide-border md:table-row-group'>
                {pagina.content.map((e) => {
                  const cancelable = e.estado === 'PENDIENTE' || e.estado === 'REINTENTO';
                  return (
                    <tr
                      key={e.envio_id}
                      onClick={() => setDetalle(e.envio_id)}
                      className={`grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] gap-x-3 px-4 py-3 transition-colors md:table-row md:p-0 ${detalle === e.envio_id ? 'bg-primary/10' : 'hover:bg-muted/40'}`}>
                      <td className='order-2 whitespace-nowrap text-right text-xs tabular-nums text-muted-foreground md:px-4 md:py-2.5 md:text-left'>{fechaCorta(e.created_at)}</td>
                      <td className='order-1 min-w-0 md:max-w-56 md:px-4 md:py-2.5'>
                        {/* La fila entera abre el detalle; este botón es su acceso con teclado. */}
                        <button type='button' className='block max-w-full truncate rounded font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring' aria-label={`Ver detalle del correo a ${e.destino_principal}`}>
                          {e.destino_principal}
                        </button>
                        {(e.total_destinatarios ?? 1) > 1 ? <p className='text-xs text-muted-foreground'>+{(e.total_destinatarios ?? 1) - 1} más</p> : null}
                      </td>
                      <td className='order-4 md:px-4 md:py-2.5'>
                        <EstadoEnvioBadge estado={e.estado} />
                        {e.codigo_error ? <p className='text-xs text-destructive'>{e.codigo_error}</p> : null}
                      </td>
                      <td className='order-3 min-w-0 md:w-1/3 md:max-w-0 md:px-4 md:py-2.5'>
                        <p className='truncate'>{e.asunto}</p>
                        {e.plantilla ? <p className='truncate text-xs text-muted-foreground'>{e.plantilla}</p> : null}
                      </td>
                      <td className='hidden whitespace-nowrap md:table-cell md:px-4 md:py-2.5'>{e.tipo_mensaje}</td>
                      <td className='hidden whitespace-nowrap md:table-cell md:px-4 md:py-2.5'>{e.proveedor ? `${e.proveedor} / ${e.cuenta}` : '--'}</td>
                      <td className='hidden text-right tabular-nums md:table-cell md:px-4 md:py-2.5'>{e.total_intentos ?? 0}</td>
                      <td className='hidden md:table-cell md:px-4 md:py-2.5'><EstadoEntregaBadge estado={e.estado_entrega} /></td>
                      {/* Este botón no debe abrir además el detalle de la fila. */}
                      <td className={`order-5 col-span-2 md:px-2 md:py-1 ${cancelable || e.estado === 'FALLIDO' ? '' : 'hidden md:table-cell'}`} onClick={(ev) => ev.stopPropagation()}>
                        {cancelable || e.estado === 'FALLIDO' ? (
                          <Buttons
                            size='sm'
                            variant='link'
                            className={`px-2 ${cancelable ? 'text-destructive hover:text-destructive' : ''}`}
                            loading={procesando === e.envio_id}
                            onClick={() => accion(e, cancelable ? 'cancelar' : 'reintentar')}>
                            {cancelable ? 'Cancelar' : 'Reintentar'}
                          </Buttons>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Paginacion page={pagina.page} size={pagina.size} total={pagina.total_elements} paginas={pagina.total_pages} onIr={irAPagina} />
        </div>
      )}

      <PanelLateral titulo='Detalle del envío' abierto={detalle !== null} onCerrar={() => setDetalle(null)}>
        {detalle ? <DetalleEnvio key={detalle} envioId={detalle} /> : null}
      </PanelLateral>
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
