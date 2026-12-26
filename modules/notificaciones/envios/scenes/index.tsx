/** @format */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Paginacion } from '@/components/data-table/paginacion';
import { PanelLateral } from '@/components/layout/panel-lateral';
import { EstadoEnvioBadge, type OpcionSelect } from '@/modules/administre/email/shared';
import { EnviosVacio } from '../components/envios-vacio';
import { DetalleSms } from '../components/detalle-sms';
import { FiltrosSms } from '../components/filtros-sms';
import { fechaSms, type IPaginaSms } from '../models/envio.interface';
import type { FiltroSms } from '../schemas/filtro-envios.schemas';

interface Props {
  pagina: IPaginaSms;
  filtro: FiltroSms;
  tipos: OpcionSelect[];
  proveedores: OpcionSelect[];
}

/** Historial de SMS paginado en sms_gateway, con filtros en la URL y detalle de intentos. */
export function HistorialSmsScene({ pagina, filtro, tipos, proveedores }: Props) {
  const router = useRouter();
  const [detalle, setDetalle] = useState<string | null>(null);

  const irAPagina = (page: number) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(filtro)) if (v !== undefined && v !== '' && k !== 'page' && !(k === 'size' && v === 20)) q.set(k, String(v));
    q.set('page', String(page));
    router.push(`?${q.toString()}`, { scroll: false });
  };

  const hayFiltros = Object.entries(filtro).some(([k, v]) => v !== undefined && k !== 'page' && k !== 'size');

  return (
    <section className='flex flex-col gap-4'>
      <FiltrosSms key={JSON.stringify({ ...filtro, page: 0 })} filtro={filtro} tipos={tipos} proveedores={proveedores} hayFiltros={hayFiltros} />

      {pagina.content.length === 0 ? (
        <EnviosVacio canal='SMS' />
      ) : (
        <div className='overflow-hidden rounded-lg border border-border bg-card'>
          <div className='relative overflow-x-auto'>
            <table className='block w-full text-sm md:table md:min-w-[860px]'>
              <thead className='hidden border-b border-border bg-muted/50 text-left text-xs text-muted-foreground md:table-header-group'>
                <tr>
                  <th scope='col' className='px-4 py-2.5 font-medium'>Creado</th>
                  <th scope='col' className='px-4 py-2.5 font-medium'>Destino</th>
                  <th scope='col' className='px-4 py-2.5 font-medium'>Estado</th>
                  <th scope='col' className='px-4 py-2.5 font-medium'>Mensaje</th>
                  <th scope='col' className='px-4 py-2.5 font-medium'>Tipo</th>
                  <th scope='col' className='px-4 py-2.5 font-medium'>Proveedor y cuenta</th>
                  <th scope='col' className='px-4 py-2.5 text-right font-medium'>Intentos</th>
                </tr>
              </thead>
              <tbody className='block divide-y divide-border md:table-row-group'>
                {pagina.content.map((e) => (
                  <tr
                    key={e.envio_id}
                    onClick={() => setDetalle(e.envio_id)}
                    className={`grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] gap-x-3 px-4 py-3 transition-colors md:table-row md:p-0 ${detalle === e.envio_id ? 'bg-primary/10' : 'hover:bg-muted/40'}`}>
                    <td className='order-2 whitespace-nowrap text-right text-xs tabular-nums text-muted-foreground md:px-4 md:py-2.5 md:text-left'>{fechaSms(e.fecha_creacion)}</td>
                    <td className='order-1 md:px-4 md:py-2.5'>
                      {/* La fila entera abre el detalle; este botón es su acceso con teclado. */}
                      <button type='button' className='rounded font-medium tabular-nums text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring' aria-label={`Ver detalle del SMS a ${e.destino}`}>
                        {e.destino}
                      </button>
                    </td>
                    <td className='order-4 md:px-4 md:py-2.5'>
                      <EstadoEnvioBadge estado={e.estado} />
                      {e.codigo_error ? <p className='text-xs text-destructive'>{e.codigo_error}</p> : null}
                    </td>
                    <td className='order-3 truncate text-muted-foreground md:w-2/5 md:max-w-0 md:px-4 md:py-2.5 md:text-foreground'>{e.mensaje}</td>
                    <td className='hidden whitespace-nowrap md:table-cell md:px-4 md:py-2.5'>{e.tipo_mensaje}</td>
                    <td className='hidden whitespace-nowrap md:table-cell md:px-4 md:py-2.5'>{e.proveedor_final ? `${e.proveedor_final} / ${e.cuenta_final ?? '--'}` : '--'}</td>
                    <td className='hidden text-right tabular-nums md:table-cell md:px-4 md:py-2.5'>{e.total_intentos}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginacion page={pagina.page} size={pagina.size} total={pagina.total_elements} paginas={pagina.total_pages} onIr={irAPagina} />
        </div>
      )}

      <PanelLateral titulo='Detalle del SMS' abierto={detalle !== null} onCerrar={() => setDetalle(null)}>
        {detalle ? <DetalleSms key={detalle} envioId={detalle} /> : null}
      </PanelLateral>
    </section>
  );
}
