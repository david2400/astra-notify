/** @format */

'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Buttons } from '@repo/ui/buttons/scenes';
import { Input } from '@repo/ui/inputs/scenes/input';
import { Label } from '@repo/ui/label/scenes/label';
import { NativeSelect, type OpcionSelect } from '../../shared/components/native-select';
import { ESTADOS_ENTREGA, ESTADOS_ENVIO, PROVEEDORES_ENVIO, type IFiltroEnvios } from '../models/envio.interface';

/** datetime-local (hora local) ↔ ISO UTC que espera el gateway. */
const aLocal = (iso?: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
const aIso = (local: string) => (local ? new Date(local).toISOString() : '');

/** Filtros del historial: se reflejan en la URL (?estado=...&page=0) y los aplica la página en el servidor. */
export function FiltrosEnvios({ filtro, tipos, plantillas = [], plantillaFija }: { filtro: IFiltroEnvios; tipos: OpcionSelect[]; plantillas?: OpcionSelect[]; plantillaFija?: string }) {
  const router = useRouter();
  const [v, setV] = useState({
    destino: filtro.destino ?? '',
    estado: filtro.estado ?? '',
    estado_entrega: filtro.estado_entrega ?? '',
    tipo_mensaje: filtro.tipo_mensaje ?? '',
    proveedor: filtro.proveedor ?? '',
    lote_id: filtro.lote_id ?? '',
    plantilla: plantillaFija ? '' : (filtro.plantilla ?? ''),
    desde: aLocal(filtro.desde),
    hasta: aLocal(filtro.hasta),
  });
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV((p) => ({ ...p, [k]: e.target.value }));

  const aplicar = (e?: FormEvent) => {
    e?.preventDefault();
    const q = new URLSearchParams();
    const valores = { ...v, desde: aIso(v.desde), hasta: aIso(v.hasta) };
    for (const [k, val] of Object.entries(valores)) if (val.trim()) q.set(k, val.trim());
    if (filtro.size && filtro.size !== 20) q.set('size', String(filtro.size));
    // La etiqueta (p. ej. de una campaña) no tiene campo propio: se conserva
    if (filtro.etiqueta) q.set('etiqueta', filtro.etiqueta);
    // Con los mismos filtros se pide de nuevo: la caché de navegación devolvería lo que ya está en pantalla.
    if (q.toString() === new URLSearchParams(window.location.search).toString()) router.refresh();
    else router.push(`?${q.toString()}`, { scroll: false });
  };

  // Los menos usados van plegados, salvo que ya estén filtrando.
  const avanzados = Boolean(v.lote_id || v.plantilla || v.desde || v.hasta || v.estado_entrega);
  const hayFiltros = avanzados || Boolean(v.destino || v.estado || v.tipo_mensaje || v.proveedor || filtro.etiqueta);
  const [abierto, setAbierto] = useState(avanzados);

  return (
    <form onSubmit={aplicar} className='space-y-3 rounded-lg border border-border bg-card p-3'>
      <div className='grid grid-cols-2 items-end gap-3 md:grid-cols-4 xl:grid-cols-[minmax(14rem,1.5fr)_repeat(3,minmax(8rem,1fr))_auto]'>
        <div className='col-span-2 space-y-1.5 md:col-span-1'>
          <Label htmlFor='f-destino'>Destinatario</Label>
          <Input id='f-destino' type='email' placeholder='cliente@correo.com' value={v.destino} onChange={set('destino')} className='h-9 px-3' />
        </div>
        <NativeSelect id='f-estado' label='Estado' placeholder='Todos' opciones={ESTADOS_ENVIO} value={v.estado} onChange={set('estado')} />
        <NativeSelect id='f-tipo' label='Tipo' placeholder='Todos' opciones={tipos} value={v.tipo_mensaje} onChange={set('tipo_mensaje')} />
        <NativeSelect id='f-proveedor' label='Proveedor' placeholder='Todos' opciones={PROVEEDORES_ENVIO} value={v.proveedor} onChange={set('proveedor')} />
        <div className='col-span-2 flex flex-wrap gap-2 md:col-span-4 xl:col-span-1'>
          <Buttons type='submit' size='sm'>Filtrar</Buttons>
          <Buttons type='button' size='sm' variant='outline' aria-expanded={abierto} aria-controls='f-mas' onClick={() => setAbierto((a) => !a)}>
            {abierto ? 'Menos filtros' : 'Más filtros'}
          </Buttons>
          {hayFiltros ? (
            <Buttons type='button' size='sm' variant='outline' onClick={() => router.push('?', { scroll: false })}>
              Limpiar
            </Buttons>
          ) : null}
        </div>
      </div>
      <div id='f-mas' className={abierto ? 'grid grid-cols-2 items-end gap-3 md:grid-cols-3 xl:grid-cols-5' : 'hidden'}>
        <NativeSelect id='f-entrega' label='Entrega' placeholder='Todas' opciones={ESTADOS_ENTREGA} value={v.estado_entrega} onChange={set('estado_entrega')} />
        {!plantillaFija ? <NativeSelect id='f-plantilla' label='Plantilla' placeholder='Todas' opciones={plantillas} value={v.plantilla} onChange={set('plantilla')} /> : null}
        <div className='space-y-1.5'>
          <Label htmlFor='f-lote'>Lote</Label>
          <Input id='f-lote' placeholder='lote_id' value={v.lote_id} onChange={set('lote_id')} className='h-9 px-3' />
        </div>
        <div className='space-y-1.5'>
          <Label htmlFor='f-desde'>Desde</Label>
          <Input id='f-desde' type='datetime-local' value={v.desde} onChange={set('desde')} className='h-9 px-2' />
        </div>
        <div className='space-y-1.5'>
          <Label htmlFor='f-hasta'>Hasta</Label>
          <Input id='f-hasta' type='datetime-local' value={v.hasta} onChange={set('hasta')} className='h-9 px-2' />
        </div>
      </div>
    </form>
  );
}
