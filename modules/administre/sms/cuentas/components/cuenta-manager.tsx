/** @format */

'use client';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import type { ColumnDef } from '@tanstack/react-table';
import { HiOutlinePower } from 'react-icons/hi2';
import { Modal } from '@repo/ui/modals/scenes';
import { Badge } from '@repo/ui/badges/scenes/badge';
import { cambiarEstadoCuentaServerAction } from '@/app/[locale]/(protected)/administre/sms/cuentas/actions';
import { DataTable } from '@/components/data-table';
import { AccionesFila } from '@/components/data-table/acciones-fila';
import { EmptyState } from '@/components/feedback/empty-state';
import { FormSkeleton } from '@/components/feedback/page-skeletons';
import type { IProveedor } from '@/server/domains/administre/sms/proveedores/types';
import { SMS_CUENTAS } from '@/shared/encabezados';
import { EstadoBadge } from '../../shared/components/estado-badge';
import { ManagerHeader } from '../../shared/components/manager-header';
import { NativeSelect } from '../../shared/components/native-select';
import { confirmar, ejecutarAccion } from '../../shared/utils/feedback';
import type { ICuenta } from '../models/cuenta.interface';

// Se descargan al abrir su modal. No exportarlos desde el index.ts del módulo: volverían a la carga inicial.
const RegisterCuenta = dynamic(() => import('./form').then((m) => m.RegisterCuenta), { loading: () => <FormSkeleton /> });
const UpdateCuenta = dynamic(() => import('./form').then((m) => m.UpdateCuenta), { loading: () => <FormSkeleton /> });

interface Props {
  initialData: ICuenta[];
  proveedores: IProveedor[];
  /** Filtro activo (?proveedor=). */
  proveedorId?: number;
}

/** Cómo resuelve la cuenta su contraseña: clave cifrada, variable de entorno o nada. */
function Credenciales({ cuenta }: { cuenta: ICuenta }) {
  if (cuenta.clave_configurada) return <Badge variant='default'>Clave cifrada</Badge>;
  if (cuenta.secret_ref) {
    // secret_definido null: notificacion no ve el entorno de sms_gateway (la variable debe existir allá)
    return cuenta.secret_definido === false ? (
      <Badge variant='destructive'>Falta env {cuenta.secret_ref}</Badge>
    ) : (
      <Badge variant='secondary' title='Variable de entorno de sms_gateway'>Env: {cuenta.secret_ref}</Badge>
    );
  }
  return <Badge variant='destructive'>Sin clave</Badge>;
}

export function CuentaManager({ initialData, proveedores, proveedorId }: Props) {
  const router = useRouter();
  const [cuentas, setCuentas] = useState(initialData);
  const [creando, setCreando] = useState(false);
  const [editando, setEditando] = useState<ICuenta | null>(null);
  const [procesandoId, setProcesandoId] = useState<number | null>(null);

  useEffect(() => setCuentas(initialData), [initialData]);

  const opcionesProveedor = useMemo(
    () => proveedores.map((p) => ({ value: String(p.id), label: `${p.codigo} — ${p.nombre}` })),
    [proveedores],
  );
  // El filtro de la URL va por id; el formulario guarda el código.
  const opcionesFormulario = useMemo(
    () => proveedores.map((p) => ({ value: p.codigo, label: `${p.codigo} — ${p.nombre}` })),
    [proveedores],
  );
  const proveedorFiltrado = proveedores.find((p) => p.id === proveedorId)?.codigo;

  const cambiarEstado = async (c: ICuenta) => {
    const desactivar = !c.eliminado;
    const ok = await confirmar(
      desactivar ? `¿Desactivar ${c.codigo}?` : `¿Activar ${c.codigo}?`,
      desactivar && c.rutas.length ? `La usan ${c.rutas.length} ruta(s): el motor la saltará.` : undefined,
    );
    if (!ok) return;
    setProcesandoId(c.id);
    const r = await ejecutarAccion(() => cambiarEstadoCuentaServerAction(c.codigo, desactivar), {
      exito: desactivar ? 'Cuenta desactivada' : 'Cuenta activada',
      error: 'No se pudo cambiar el estado.',
    });
    setProcesandoId(null);
    if (r) router.refresh();
  };

  const columns: ColumnDef<ICuenta>[] = useMemo(
    () => [
      {
        accessorKey: 'codigo',
        header: 'Cuenta',
        cell: ({ row }) => (
          <div className='space-y-0.5'>
            <p className='font-semibold text-foreground'>{row.original.codigo}</p>
            <p className='text-xs text-muted-foreground'>{row.original.proveedor_codigo}</p>
          </div>
        ),
      },
      {
        accessorKey: 'usuario',
        header: 'Usuario',
        cell: ({ row }) => <span className='text-sm'>{row.original.usuario || '--'}</span>,
      },
      {
        id: 'credenciales',
        header: 'Credenciales',
        cell: ({ row }) => <Credenciales cuenta={row.original} />,
      },
      {
        accessorKey: 'remitente',
        header: 'Remitente',
        cell: ({ row }) => <span className='text-sm'>{row.original.remitente || '--'}</span>,
      },
      {
        id: 'rutas',
        header: 'Rutas',
        cell: ({ row }) => <span className='text-sm'>{row.original.rutas.length}</span>,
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
            ocupado={procesandoId === row.original.id}
            opciones={[
              { label: row.original.eliminado ? 'Activar' : 'Desactivar', icon: HiOutlinePower, peligro: !row.original.eliminado, onSelect: () => cambiarEstado(row.original) },
            ]}
          />
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [procesandoId],
  );

  return (
    <section className='flex flex-col gap-6'>
      <ManagerHeader
        {...SMS_CUENTAS}
        actionLabel='Nueva cuenta'
        onAction={() => setCreando(true)}
        filters={
          <NativeSelect
            id='filtro-proveedor'
            label='Proveedor'
            placeholder='Todos'
            opciones={opcionesProveedor}
            value={proveedorId ? String(proveedorId) : ''}
            className='w-full md:w-72'
            onChange={(e) =>
              router.push(e.target.value ? `?proveedor=${e.target.value}` : '?', { scroll: false })
            }
          />
        }
      />

      {cuentas.length === 0 ? (
        <EmptyState title='No hay cuentas' description='Registra una cuenta para poder usarla en las rutas.' />
      ) : (
        <DataTable data={cuentas} columns={columns} anchoMinimo={1000} />
      )}

      <Modal size='lg' title='Nueva cuenta' open={creando} onOpenChange={setCreando} hideDefaultFooter>
        <RegisterCuenta proveedores={opcionesFormulario} proveedor={proveedorFiltrado} handleClose={() => setCreando(false)} />
      </Modal>
      <Modal
        size='lg'
        title={editando ? `Editar ${editando.codigo}` : 'Editar cuenta'}
        open={editando !== null}
        onOpenChange={(open) => !open && setEditando(null)}
        hideDefaultFooter>
        {editando ? (
          <UpdateCuenta cuenta={editando} proveedores={opcionesFormulario} handleClose={() => setEditando(null)} />
        ) : null}
      </Modal>
    </section>
  );
}
