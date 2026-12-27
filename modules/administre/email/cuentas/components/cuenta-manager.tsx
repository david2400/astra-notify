/** @format */

'use client';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import type { ColumnDef } from '@tanstack/react-table';
import { abrirDialogo } from '@/shared/dialogo';
import { HiOutlinePower, HiOutlineSignal } from 'react-icons/hi2';
import { Modal } from '@repo/ui/modals/scenes';
import { Badge } from '@repo/ui/badges/scenes/badge';
import { cambiarEstadoCuentaEmailServerAction, probarCuentaEmailServerAction } from '@/app/[locale]/(protected)/administre/email/cuentas/actions';
import { DataTable } from '@/components/data-table';
import { AccionesFila } from '@/components/data-table/acciones-fila';
import { EmptyState } from '@/components/feedback/empty-state';
import { FormSkeleton } from '@/components/feedback/page-skeletons';
import type { IProveedor } from '@/server/domains/administre/email/proveedores/types';
import { EMAIL_CUENTAS } from '@/shared/encabezados';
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
  /** Filtro activo (?proveedor=CODIGO). */
  proveedor?: string;
}

/** Cómo resuelve la cuenta su secreto: clave cifrada, variable de entorno o nada. */
function Credenciales({ cuenta }: { cuenta: ICuenta }) {
  if (cuenta.proveedor === 'MOCK') return <Badge variant='outline'>No requiere</Badge>;
  if (cuenta.tiene_clave_cifrada) {
    return cuenta.credencial_disponible ? <Badge variant='default'>Clave cifrada</Badge> : <Badge variant='destructive'>No se puede descifrar</Badge>;
  }
  if (cuenta.secret_ref) {
    return cuenta.credencial_disponible ? (
      <Badge variant='secondary'>Env: {cuenta.secret_ref}</Badge>
    ) : (
      <Badge variant='destructive'>Falta env {cuenta.secret_ref}</Badge>
    );
  }
  return <Badge variant='destructive'>Sin clave</Badge>;
}

export function CuentaEmailManager({ initialData, proveedores, proveedor }: Props) {
  const router = useRouter();
  const [cuentas, setCuentas] = useState(initialData);
  const [creando, setCreando] = useState(false);
  const [editando, setEditando] = useState<ICuenta | null>(null);
  const [procesando, setProcesando] = useState<string | null>(null);

  useEffect(() => setCuentas(initialData), [initialData]);

  const opcionesProveedor = useMemo(
    () => proveedores.map((p) => ({ value: p.codigo, label: `${p.codigo} — ${p.nombre}` })),
    [proveedores],
  );

  const cambiarEstado = async (c: ICuenta) => {
    const desactivar = !c.eliminado;
    const ok = await confirmar(
      desactivar ? `¿Desactivar ${c.codigo}?` : `¿Activar ${c.codigo}?`,
      desactivar ? 'Las rutas que la usan la saltarán (fallback al siguiente paso).' : undefined,
    );
    if (!ok) return;
    setProcesando(c.codigo);
    const r = await ejecutarAccion(() => cambiarEstadoCuentaEmailServerAction(c.codigo, desactivar), {
      exito: desactivar ? 'Cuenta desactivada' : 'Cuenta activada',
      error: 'No se pudo cambiar el estado.',
    });
    setProcesando(null);
    if (r) router.refresh();
  };

  const probar = async (c: ICuenta) => {
    setProcesando(c.codigo);
    const r = await probarCuentaEmailServerAction(c.codigo);
    setProcesando(null);
    if (!r.success) {
      await abrirDialogo({ title: 'Error', text: r.error, icon: 'error' });
      return;
    }
    await abrirDialogo({
      title: r.data.ok ? 'Conexión correcta' : 'La prueba falló',
      text: `${r.data.detalle ?? ''} (${r.data.duracion_ms} ms)`,
      icon: r.data.ok ? 'success' : 'error',
    });
  };

  const columns: ColumnDef<ICuenta>[] = useMemo(
    () => [
      {
        accessorKey: 'codigo',
        header: 'Cuenta',
        cell: ({ row }) => (
          <div className='space-y-0.5'>
            <p className='font-semibold text-foreground'>{row.original.codigo}</p>
            <p className='text-xs text-muted-foreground'>{row.original.proveedor}</p>
          </div>
        ),
      },
      {
        accessorKey: 'remitente_email',
        header: 'Remitente',
        cell: ({ row }) => (
          <div className='space-y-0.5 text-sm'>
            <p className={/CAMBIAR/i.test(row.original.remitente_email) ? 'text-destructive' : ''}>{row.original.remitente_email}</p>
            {row.original.remitente_nombre ? <p className='text-xs text-muted-foreground'>{row.original.remitente_nombre}</p> : null}
          </div>
        ),
      },
      {
        id: 'auth',
        header: 'Autenticación',
        cell: ({ row }) => {
          const modo = (row.original.parametros as Record<string, unknown> | null | undefined)?.authMode;
          return row.original.proveedor === 'GMAIL' ? (
            <Badge variant='outline'>{modo === 'OAUTH2' ? 'OAuth2' : 'App password'}</Badge>
          ) : (
            <span className='text-xs text-muted-foreground'>{row.original.proveedor === 'BREVO' ? 'API key' : '--'}</span>
          );
        },
      },
      {
        id: 'credenciales',
        header: 'Credenciales',
        cell: ({ row }) => <Credenciales cuenta={row.original} />,
      },
      {
        id: 'limites',
        header: 'Límites',
        cell: ({ row }) => {
          const p = (row.original.parametros ?? {}) as Record<string, unknown>;
          const partes = [
            p.dailyLimit ? `${p.dailyLimit}/día` : null,
            p.rateLimitPerSecond ? `${p.rateLimitPerSecond}/s` : p.rateLimitPerMinute ? `${p.rateLimitPerMinute}/min` : null,
            p.batchSize ? `lote ${p.batchSize}` : null,
            p.sandbox === true || p.sandbox === 'true' ? 'sandbox' : null,
          ].filter(Boolean);
          return <span className='text-xs text-muted-foreground'>{partes.join(' · ') || '--'}</span>;
        },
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
              { label: 'Probar conexión', icon: HiOutlineSignal, onSelect: () => void probar(row.original) },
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
        {...EMAIL_CUENTAS}
        actionLabel='Nueva cuenta'
        onAction={() => setCreando(true)}
        filters={
          <NativeSelect
            id='filtro-proveedor'
            label='Proveedor'
            placeholder='Todos'
            opciones={opcionesProveedor}
            value={proveedor ?? ''}
            className='w-full md:w-72'
            onChange={(e) => router.push(e.target.value ? `?proveedor=${e.target.value}` : '?', { scroll: false })}
          />
        }
      />

      {cuentas.length === 0 ? (
        <EmptyState title='No hay cuentas' description='Registra una cuenta para poder usarla en las rutas.' />
      ) : (
        <DataTable data={cuentas} columns={columns} anchoMinimo={1000} />
      )}

      <Modal size='lg' title='Nueva cuenta' open={creando} onOpenChange={setCreando} hideDefaultFooter>
        <RegisterCuenta proveedores={opcionesProveedor} proveedor={proveedor} handleClose={() => setCreando(false)} />
      </Modal>
      <Modal
        size='lg'
        title={editando ? `Editar ${editando.codigo}` : 'Editar cuenta'}
        open={editando !== null}
        onOpenChange={(open) => !open && setEditando(null)}
        hideDefaultFooter>
        {editando ? <UpdateCuenta cuenta={editando} proveedores={opcionesProveedor} handleClose={() => setEditando(null)} /> : null}
      </Modal>
    </section>
  );
}
