/** @format */

'use client';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import type { ColumnDef } from '@tanstack/react-table';
import { HiOutlineAdjustmentsHorizontal, HiOutlineKey, HiOutlinePower } from 'react-icons/hi2';
import { Modal } from '@repo/ui/modals/scenes';
import { Badge } from '@repo/ui/badges/scenes/badge';
import { cambiarEstadoProveedorEmailServerAction } from '@/app/[locale]/(protected)/administre/email/proveedores/actions';
import { DataTable } from '@/components/data-table';
import { AccionesFila } from '@/components/data-table/acciones-fila';
import { EmptyState } from '@/components/feedback/empty-state';
import { FormSkeleton } from '@/components/feedback/page-skeletons';
import { EMAIL_PROVEEDORES } from '@/shared/encabezados';
import { EstadoBadge, SiNoBadge } from '../../shared/components/estado-badge';
import { ManagerHeader } from '../../shared/components/manager-header';
import { confirmar, ejecutarAccion } from '../../shared/utils/feedback';
import type { IProveedor } from '../models/proveedor.interface';

// Se descargan al abrir su modal. No exportarlos desde el index.ts del módulo: volverían a la carga inicial.
const RegisterProveedor = dynamic(() => import('./form').then((m) => m.RegisterProveedor), { loading: () => <FormSkeleton /> });
const UpdateProveedor = dynamic(() => import('./form').then((m) => m.UpdateProveedor), { loading: () => <FormSkeleton /> });

interface Props {
  initialData: IProveedor[];
  implementados: string[];
}

export function ProveedorEmailManager({ initialData, implementados }: Props) {
  const router = useRouter();
  const [proveedores, setProveedores] = useState(initialData);
  const [creando, setCreando] = useState(false);
  const [editando, setEditando] = useState<IProveedor | null>(null);
  const [procesando, setProcesando] = useState<string | null>(null);

  useEffect(() => setProveedores(initialData), [initialData]);

  const cambiarEstado = async (p: IProveedor) => {
    const desactivar = !p.eliminado;
    const ok = await confirmar(
      desactivar ? `¿Desactivar ${p.codigo}?` : `¿Activar ${p.codigo}?`,
      desactivar ? 'Sus cuentas dejarán de usarse en las rutas (el motor hace fallback).' : undefined,
    );
    if (!ok) return;
    setProcesando(p.codigo);
    const r = await ejecutarAccion(() => cambiarEstadoProveedorEmailServerAction(p.codigo, desactivar), {
      exito: desactivar ? 'Proveedor desactivado' : 'Proveedor activado',
      error: 'No se pudo cambiar el estado.',
    });
    setProcesando(null);
    if (r) router.refresh();
  };

  const columns: ColumnDef<IProveedor>[] = useMemo(
    () => [
      {
        accessorKey: 'codigo',
        header: 'Proveedor',
        cell: ({ row }) => (
          <div className='space-y-0.5'>
            <p className='font-semibold text-foreground'>{row.original.codigo}</p>
            <p className='text-xs text-muted-foreground'>{row.original.nombre}</p>
          </div>
        ),
      },
      {
        accessorKey: 'base_url',
        header: 'URL base / host',
        cell: ({ row }) => <span className='break-all text-sm text-muted-foreground'>{row.original.base_url}</span>,
      },
      {
        id: 'timeouts',
        header: 'Timeouts (ms)',
        cell: ({ row }) => (
          <span className='text-sm'>
            {row.original.connect_timeout_ms} / {row.original.read_timeout_ms}
          </span>
        ),
      },
      {
        id: 'servicios',
        accessorFn: (p) => (p.servicios ?? []).join(' '),
        header: 'Servicios',
        cell: ({ row }) =>
          row.original.servicios?.length ? (
            <div className='flex max-w-xs flex-wrap gap-1'>
              {row.original.servicios.map((s) => (
                <Badge key={s} variant='outline'>{s}</Badge>
              ))}
            </div>
          ) : (
            <span className='text-xs text-destructive'>Sin servicios</span>
          ),
      },
      {
        accessorKey: 'implementado',
        header: 'Implementación',
        cell: ({ row }) => <SiNoBadge valor={row.original.implementado} si='Implementado' no='Sin implementar' />,
      },
      {
        accessorKey: 'eliminado',
        header: 'Estado',
        cell: ({ row }) => <EstadoBadge eliminado={row.original.eliminado} />,
      },
      {
        id: 'acciones',
        header: 'Acciones',
        enableSorting: false,
        cell: ({ row }) => (
          <AccionesFila
            registro={row.original.codigo}
            principal={{ label: 'Editar', onSelect: () => setEditando(row.original) }}
            ocupado={procesando === row.original.codigo}
            opciones={[
              { label: 'Ver servicios', icon: HiOutlineAdjustmentsHorizontal, href: `/administre/email/servicios?proveedor=${row.original.codigo}` },
              { label: 'Ver cuentas', icon: HiOutlineKey, href: `/administre/email/cuentas?proveedor=${row.original.codigo}` },
              { label: row.original.eliminado ? 'Activar' : 'Desactivar', icon: HiOutlinePower, peligro: !row.original.eliminado, onSelect: () => cambiarEstado(row.original) },
            ]}
          />
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [procesando],
  );

  return (
    <section className='flex flex-col gap-6'>
      <ManagerHeader
        {...EMAIL_PROVEEDORES}
        actionLabel='Nuevo proveedor'
        onAction={() => setCreando(true)}
      />

      {proveedores.length === 0 ? (
        <EmptyState title='No hay proveedores' description='Ejecuta admin_canales_datos.sql de notificacion o crea el primero.' />
      ) : (
        <DataTable data={proveedores} columns={columns} anchoMinimo={1000} />
      )}

      <Modal size='md' title='Nuevo proveedor' open={creando} onOpenChange={setCreando} hideDefaultFooter>
        <RegisterProveedor implementados={implementados} handleClose={() => setCreando(false)} />
      </Modal>
      <Modal
        size='md'
        title={editando ? `Editar ${editando.codigo}` : 'Editar proveedor'}
        open={editando !== null}
        onOpenChange={(open) => !open && setEditando(null)}
        hideDefaultFooter>
        {editando ? <UpdateProveedor proveedor={editando} implementados={implementados} handleClose={() => setEditando(null)} /> : null}
      </Modal>
    </section>
  );
}
