/** @format */

'use client';

import { useCallback, useState } from 'react';
import { HiOutlineMagnifyingGlass, HiOutlineNoSymbol } from 'react-icons/hi2';
import { Buttons } from '@repo/ui/buttons/scenes';
import { Badge } from '@repo/ui/badges/scenes/badge';
import { EncabezadoPagina } from '@/components/layout/encabezado-pagina';
import { quitarSupresionServerAction, supresionesServerAction, suprimirServerAction } from '@/app/[locale]/(protected)/administre/audiencias/actions';
import { useCargaConIniciales } from '@/shared/hooks/use-carga-con-iniciales';
import type { CanalAudiencia, IPagina, ISupresion, MotivoSupresion } from '@/server/domains/administre/audiencias/types';
import { confirmar, ejecutarAccion } from '../../email/shared/utils/feedback';
import { SUPRESIONES_POR_PAGINA } from '../utils/paginas';

const MOTIVOS: Record<MotivoSupresion, string> = { BAJA: 'Se dio de baja', REBOTE: 'Rebote', QUEJA: 'Marcó como spam', MANUAL: 'Manual' };
const claseInput = 'h-9 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30';
// Node y el navegador separan «p. m.» con espacios Unicode distintos y eso rompe la hidratación: se dejan normales.
const fecha = (f?: string) => (f ? new Date(f).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Bogota' }).replace(/\s/g, ' ') : '—');

/** Destinos que nunca reciben campañas (bajas, rebotes, quejas o bloqueos manuales), estén en las listas que estén. */
export function SupresionesManager({ iniciales }: { iniciales: IPagina<ISupresion> | null }) {
  const [canal, setCanal] = useState<CanalAudiencia | ''>('');
  const [q, setQ] = useState('');
  const [pagina, setPagina] = useState(0);
  const [datos, setDatos] = useState(iniciales);
  const [nuevo, setNuevo] = useState({ canal: 'EMAIL' as CanalAudiencia, destino: '', detalle: '' });
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(async () => {
    const r = await supresionesServerAction({ canal: canal || undefined, q: q.trim() || undefined, page: pagina, size: SUPRESIONES_POR_PAGINA });
    if (r.success) setDatos(r.data);
  }, [canal, q, pagina]);

  useCargaConIniciales(cargar, iniciales, 250);

  const agregar = async () => {
    if (!nuevo.destino.trim()) return;
    setGuardando(true);
    const ok = await ejecutarAccion(() => suprimirServerAction({ canal: nuevo.canal, destino: nuevo.destino.trim(), motivo: 'MANUAL', detalle: nuevo.detalle.trim() || null }), {
      exito: 'Agregado a supresiones',
      error: 'No se pudo agregar.',
    });
    setGuardando(false);
    if (ok) {
      setNuevo((n) => ({ ...n, destino: '', detalle: '' }));
      void cargar();
    }
  };

  const quitar = async (s: ISupresion) => {
    const baja = s.motivo === 'BAJA' || s.motivo === 'QUEJA';
    if (
      !(await confirmar(
        `¿Quitar ${s.destino} de supresiones?`,
        baja
          ? 'Esta persona pidió no recibir más correos. Quítala solo si volvió a autorizar el envío (y vuelve a suscribirla en su contacto).'
          : 'Volverá a recibir campañas si está suscrito y en las listas.',
        'Sí, quitar',
      ))
    )
      return;
    const ok = await ejecutarAccion(() => quitarSupresionServerAction(s.id), { exito: 'Supresión quitada', error: 'No se pudo quitar.' });
    if (ok !== null) void cargar();
  };

  const total = datos?.total ?? 0;
  const paginas = Math.max(1, Math.ceil(total / SUPRESIONES_POR_PAGINA));

  return (
    <section className='space-y-4'>
      <EncabezadoPagina title='Bajas y supresiones' description='Destinos que no reciben campañas: pidieron la baja, rebotaron o se bloquearon a mano.' />
      <div className='rounded-lg border border-border bg-card p-4'>
        <h2 className='mb-2 text-sm font-semibold'>Bloquear un destino</h2>
        <div className='flex flex-wrap gap-2'>
          <select aria-label='Canal' className={claseInput} value={nuevo.canal} onChange={(e) => setNuevo((n) => ({ ...n, canal: e.target.value as CanalAudiencia }))}>
            <option value='EMAIL'>Email</option>
            <option value='SMS'>SMS</option>
          </select>
          <input aria-label='Destino' className={`${claseInput} w-64`} placeholder={nuevo.canal === 'EMAIL' ? 'correo@dominio.com' : '300 123 4567'} value={nuevo.destino} onChange={(e) => setNuevo((n) => ({ ...n, destino: e.target.value }))} />
          <input aria-label='Detalle' className={`${claseInput} flex-1`} placeholder='Motivo (opcional)' maxLength={300} value={nuevo.detalle} onChange={(e) => setNuevo((n) => ({ ...n, detalle: e.target.value }))} />
          <Buttons type='button' loading={guardando} onClick={() => void agregar()}>
            <HiOutlineNoSymbol className='h-4 w-4' /> Bloquear
          </Buttons>
        </div>
      </div>
      <div className='flex flex-wrap items-center gap-2'>
        <div className='relative'>
          <HiOutlineMagnifyingGlass className='pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
          <input type='search' aria-label='Buscar' className={`${claseInput} w-64 pl-8`} placeholder='Buscar destino' value={q} onChange={(e) => { setQ(e.target.value); setPagina(0); }} />
        </div>
        <select aria-label='Canal' className={claseInput} value={canal} onChange={(e) => { setCanal(e.target.value as CanalAudiencia | ''); setPagina(0); }}>
          <option value=''>Todos los canales</option>
          <option value='EMAIL'>Email</option>
          <option value='SMS'>SMS</option>
        </select>
        <span className='text-sm text-muted-foreground'>{total.toLocaleString('es-CO')} destino(s)</span>
      </div>
      <div className='relative overflow-x-auto rounded-lg border border-border bg-card'>
        <table className='w-full min-w-[760px] text-sm'>
          <thead className='bg-muted/40 text-left text-xs text-muted-foreground'>
            <tr>
              <th className='px-3 py-2'>Destino</th>
              <th className='px-3 py-2'>Canal</th>
              <th className='px-3 py-2'>Motivo</th>
              <th className='px-3 py-2'>Fecha</th>
              <th className='px-3 py-2 text-right'>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {(datos?.contenido ?? []).map((s) => (
              <tr key={s.id} className='border-t border-border/70 align-top'>
                <td className='px-3 py-2.5 font-medium'>{s.destino}</td>
                <td className='px-3 py-2.5'>{s.canal}</td>
                <td className='px-3 py-2.5'>
                  <Badge variant={s.motivo === 'MANUAL' ? 'outline' : 'destructive'}>{MOTIVOS[s.motivo] ?? s.motivo}</Badge>
                  {s.detalle ? <p className='mt-1 text-xs text-muted-foreground'>{s.detalle}</p> : null}
                  {s.campana_id ? <p className='text-xs text-muted-foreground'>Campaña #{s.campana_id}</p> : null}
                </td>
                <td className='px-3 py-2.5 text-xs text-muted-foreground'>
                  {fecha(s.created_at)}
                  {s.creado_por_nombre ? ` · ${s.creado_por_nombre}` : ''}
                </td>
                <td className='px-3 py-2.5 text-right'>
                  <Buttons type='button' size='sm' variant='ghost' onClick={() => void quitar(s)}>
                    Quitar
                  </Buttons>
                </td>
              </tr>
            ))}
            {datos && !datos.contenido.length ? (
              <tr>
                <td colSpan={5} className='px-3 py-8 text-center text-muted-foreground'>
                  No hay destinos suprimidos{q ? ' con ese filtro' : ''}.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      {paginas > 1 ? (
        <div className='flex items-center justify-end gap-2 text-sm'>
          <Buttons type='button' size='sm' variant='outline' disabled={pagina === 0} onClick={() => setPagina((p) => p - 1)}>
            Anterior
          </Buttons>
          <span className='text-muted-foreground'>
            Página {pagina + 1} de {paginas}
          </span>
          <Buttons type='button' size='sm' variant='outline' disabled={pagina + 1 >= paginas} onClick={() => setPagina((p) => p + 1)}>
            Siguiente
          </Buttons>
        </div>
      ) : null}
    </section>
  );
}
