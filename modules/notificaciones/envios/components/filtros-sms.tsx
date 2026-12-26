/** @format */

'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Buttons } from '@repo/ui/buttons/scenes';
import { Input } from '@repo/ui/inputs/scenes/input';
import { Label } from '@repo/ui/label/scenes/label';
import { NativeSelect, type OpcionSelect } from '@/modules/administre/email/shared';
import { ESTADOS_SMS } from '../models/envio.interface';
import type { FiltroSms } from '../schemas/filtro-envios.schemas';

interface Props {
  filtro: FiltroSms;
  tipos: OpcionSelect[];
  proveedores: OpcionSelect[];
  hayFiltros: boolean;
}

/** Filtros del historial de SMS: se reflejan en la URL y los aplica la página en el servidor. */
export function FiltrosSms({ filtro, tipos, proveedores, hayFiltros }: Props) {
  const router = useRouter();
  const [v, setV] = useState({
    destino: filtro.destino ?? '',
    estado: filtro.estado ?? '',
    tipo_mensaje: filtro.tipo_mensaje ?? '',
    proveedor: filtro.proveedor ?? '',
    desde: filtro.desde?.slice(0, 16) ?? '',
    hasta: filtro.hasta?.slice(0, 16) ?? '',
  });
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV((p) => ({ ...p, [k]: e.target.value }));

  const aplicar = (e?: FormEvent) => {
    e?.preventDefault();
    const q = new URLSearchParams();
    for (const [k, val] of Object.entries(v)) if (val.trim()) q.set(k, val.trim());
    if (filtro.size !== 20) q.set('size', String(filtro.size));
    // Con los mismos filtros se pide de nuevo: la caché de navegación devolvería lo que ya está en pantalla.
    if (q.toString() === new URLSearchParams(window.location.search).toString()) router.refresh();
    else router.push(`?${q.toString()}`, { scroll: false });
  };

  return (
    <form onSubmit={aplicar} className='grid grid-cols-2 items-end gap-3 rounded-lg border border-border bg-card p-3 md:grid-cols-4 xl:grid-cols-[minmax(9rem,1.2fr)_repeat(3,minmax(7rem,1fr))_repeat(2,minmax(11rem,1fr))_auto]'>
      <div className='col-span-2 space-y-1.5 md:col-span-1'>
        <Label htmlFor='fs-destino'>Celular</Label>
        <Input id='fs-destino' inputMode='tel' placeholder='3001234567' value={v.destino} onChange={set('destino')} className='h-9 px-3' />
      </div>
      <NativeSelect id='fs-estado' label='Estado' placeholder='Todos' opciones={ESTADOS_SMS} value={v.estado} onChange={set('estado')} />
      <NativeSelect id='fs-tipo' label='Tipo' placeholder='Todos' opciones={tipos} value={v.tipo_mensaje} onChange={set('tipo_mensaje')} />
      <NativeSelect id='fs-proveedor' label='Proveedor' placeholder='Todos' opciones={proveedores} value={v.proveedor} onChange={set('proveedor')} />
      <div className='space-y-1.5'>
        <Label htmlFor='fs-desde'>Desde</Label>
        <Input id='fs-desde' type='datetime-local' value={v.desde} onChange={set('desde')} className='h-9 px-2' />
      </div>
      <div className='col-span-2 space-y-1.5 md:col-span-1'>
        <Label htmlFor='fs-hasta'>Hasta</Label>
        <Input id='fs-hasta' type='datetime-local' value={v.hasta} onChange={set('hasta')} className='h-9 px-2' />
      </div>
      <div className='col-span-2 flex gap-2 xl:col-span-1'>
        <Buttons type='submit' size='sm'>Filtrar</Buttons>
        {hayFiltros ? (
          <Buttons type='button' size='sm' variant='outline' onClick={() => router.push('?', { scroll: false })}>
            Limpiar
          </Buttons>
        ) : null}
      </div>
    </form>
  );
}
