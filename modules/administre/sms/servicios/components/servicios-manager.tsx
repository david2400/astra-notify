/** @format */

'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { HiOutlineAdjustmentsHorizontal } from 'react-icons/hi2';
import { Buttons } from '@repo/ui/buttons/scenes';
import { TonoBadge } from '@/modules/administre/shared';
import { reemplazarServiciosServerAction } from '@/app/[locale]/(protected)/administre/sms/servicios/actions';
import { EmptyState } from '@/components/feedback/empty-state';
import type { IProveedor } from '@/server/domains/administre/sms/proveedores/types';
import type { ITipoMensaje } from '@/server/domains/administre/sms/tipos-mensaje/types';
import { ManagerHeader } from '../../shared/components/manager-header';
import { NativeSelect } from '../../shared/components/native-select';
import { ejecutarAccion } from '../../shared/utils/feedback';
import type { IServiciosProveedor } from '../models/servicio.interface';

interface Props {
  proveedores: IProveedor[];
  tipos: ITipoMensaje[];
  /** Servicios del proveedor seleccionado (null si no hay proveedores). */
  servicios: IServiciosProveedor | null;
}

/**
 * Tipos de mensaje que atiende cada proveedor. El motor rechaza con 422 SERVICIO_NO_SOPORTADO un
 * envío de un tipo que el proveedor no tiene y lo salta en el fallback.
 */
export function ServiciosManager({ proveedores, tipos, servicios }: Props) {
  const router = useRouter();
  const [seleccion, setSeleccion] = useState<Set<string>>(new Set(servicios?.tipos_mensaje ?? []));
  const [guardando, setGuardando] = useState(false);

  useEffect(() => setSeleccion(new Set(servicios?.tipos_mensaje ?? [])), [servicios]);

  const original = useMemo(() => [...(servicios?.tipos_mensaje ?? [])].sort().join(','), [servicios]);
  const cambiado = [...seleccion].sort().join(',') !== original;

  const alternar = (codigo: string) =>
    setSeleccion((prev) => {
      const siguiente = new Set(prev);
      if (siguiente.has(codigo)) siguiente.delete(codigo);
      else siguiente.add(codigo);
      return siguiente;
    });

  const guardar = async () => {
    if (!servicios) return;
    setGuardando(true);
    const r = await ejecutarAccion(
      () => reemplazarServiciosServerAction({ proveedor_id: servicios.proveedor_id, tipos_mensaje: [...seleccion] }),
      { exito: 'Servicios actualizados', error: 'No se pudieron guardar los servicios.' },
    );
    setGuardando(false);
    if (r) router.refresh();
  };

  return (
    <section className='flex flex-col gap-6'>
      <ManagerHeader
        icon={<HiOutlineAdjustmentsHorizontal className='h-6 w-6' />}
        title='Servicios por proveedor'
        description='Marca los tipos de mensaje que atiende cada proveedor. Quitar uno que usan sus rutas no está permitido.'
        filters={
          <NativeSelect
            id='servicios-proveedor'
            label='Proveedor'
            opciones={proveedores.map((p) => ({ value: String(p.id), label: `${p.codigo} — ${p.nombre}` }))}
            value={servicios ? String(servicios.proveedor_id) : ''}
            className='w-full md:w-80'
            onChange={(e) => router.push(`?proveedor=${e.target.value}`, { scroll: false })}
          />
        }
      />

      {!servicios ? (
        <EmptyState title='No hay proveedores' description='Crea un proveedor para configurar sus servicios.' />
      ) : (
        <div className='rounded-lg border border-border bg-card p-5 shadow-[var(--shadow-xs)]'>
          <div className='mb-4 flex flex-wrap items-center justify-between gap-3'>
            <p className='text-sm text-muted-foreground'>
              <span className='font-semibold text-foreground'>{servicios.proveedor_codigo}</span> atiende{' '}
              {seleccion.size} de {tipos.length} tipos.
            </p>
            {cambiado ? <TonoBadge tono='primary' dot={false}>Cambios sin guardar</TonoBadge> : null}
          </div>
          <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {tipos.map((tipo) => {
              const marcado = seleccion.has(tipo.codigo);
              return (
                <label
                  key={tipo.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors has-[:focus-visible]:shadow-[0_0_0_3px_hsl(var(--ring)/0.2)] ${
                    marcado ? 'border-primary/40 bg-accent/60' : 'border-border bg-card hover:bg-muted/40'
                  }`}>
                  <input
                    type='checkbox'
                    className='mt-0.5 h-4 w-4 accent-[hsl(var(--primary))]'
                    checked={marcado}
                    onChange={() => alternar(tipo.codigo)}
                    aria-label={tipo.codigo}
                  />
                  <span className='space-y-1'>
                    <span className='flex items-center gap-2'>
                      <span className='text-sm font-semibold text-foreground'>{tipo.codigo}</span>
                      <TonoBadge tono='neutral' dot={false}>{tipo.canal}</TonoBadge>
                      {tipo.eliminado ? <TonoBadge tono='neutral'>Inactivo</TonoBadge> : null}
                    </span>
                    <span className='block text-xs text-muted-foreground'>{tipo.descripcion || '--'}</span>
                  </span>
                </label>
              );
            })}
          </div>
          <div className='mt-5 flex justify-end gap-2 border-t border-border pt-4'>
            <Buttons
              variant='outline'
              disabled={!cambiado || guardando}
              onClick={() => setSeleccion(new Set(servicios.tipos_mensaje))}>
              Descartar
            </Buttons>
            <Buttons loading={guardando} disabled={!cambiado} onClick={guardar}>
              Guardar servicios
            </Buttons>
          </div>
        </div>
      )}
    </section>
  );
}
