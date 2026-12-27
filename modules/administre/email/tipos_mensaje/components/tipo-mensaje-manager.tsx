/** @format */

'use client';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import type { ColumnDef } from '@tanstack/react-table';
import { HiOutlinePower } from 'react-icons/hi2';
import { Modal } from '@repo/ui/modals/scenes';
import { Badge } from '@repo/ui/badges/scenes/badge';
import { cambiarEstadoTipoMensajeEmailServerAction } from '@/app/[locale]/(protected)/administre/email/tipos-mensaje/actions';
import { DataTable } from '@/components/data-table';
import { AccionesFila } from '@/components/data-table/acciones-fila';
import { EmptyState } from '@/components/feedback/empty-state';
import { FormSkeleton } from '@/components/feedback/page-skeletons';
import { EMAIL_TIPOS_MENSAJE } from '@/shared/encabezados';
import { EstadoBadge, SiNoBadge } from '../../shared/components/estado-badge';
import { ManagerHeader } from '../../shared/components/manager-header';
import { confirmar, ejecutarAccion } from '../../shared/utils/feedback';
import type { ITipoMensaje } from '../models/tipo-mensaje.interface';

// Se descargan al abrir su modal. No exportarlos desde el index.ts del módulo: volverían a la carga inicial.
const RegisterTipoMensaje = dynamic(() => import('./form').then((m) => m.RegisterTipoMensaje), { loading: () => <FormSkeleton /> });
const UpdateTipoMensaje = dynamic(() => import('./form').then((m) => m.UpdateTipoMensaje), { loading: () => <FormSkeleton /> });

export function TipoMensajeEmailManager({ initialData }: { initialData: ITipoMensaje[] }) {
  const router = useRouter();
  const [tipos, setTipos] = useState(initialData);
  const [creando, setCreando] = useState(false);
  const [editando, setEditando] = useState<ITipoMensaje | null>(null);
  const [procesando, setProcesando] = useState<string | null>(null);

  useEffect(() => setTipos(initialData), [initialData]);

  const cambiarEstado = async (t: ITipoMensaje) => {
    const desactivar = !t.eliminado;
    if (!(await confirmar(desactivar ? `¿Desactivar ${t.codigo}?` : `¿Activar ${t.codigo}?`, desactivar ? 'Los envíos de este tipo responderán 422 TIPO_MENSAJE_NO_VALIDO.' : undefined))) return;
    setProcesando(t.codigo);
    const r = await ejecutarAccion(() => cambiarEstadoTipoMensajeEmailServerAction(t.codigo, desactivar), {
      exito: desactivar ? 'Tipo desactivado' : 'Tipo activado',
      error: 'No se pudo cambiar el estado.',
    });
    setProcesando(null);
    if (r) router.refresh();
  };

  const columns: ColumnDef<ITipoMensaje>[] = useMemo(
    () => [
      {
        accessorKey: 'codigo',
        header: 'Código',
        cell: ({ row }) => <span className='font-semibold text-foreground'>{row.original.codigo}</span>,
      },
      {
        accessorKey: 'descripcion',
        header: 'Descripción',
        cell: ({ row }) => <span className='line-clamp-2 text-sm text-muted-foreground'>{row.original.descripcion || '--'}</span>,
      },
      {
        accessorKey: 'prioridad',
        header: 'Prioridad',
        cell: ({ row }) => (
          <Badge variant={row.original.prioridad <= 2 ? 'default' : row.original.prioridad >= 8 ? 'outline' : 'secondary'}>
            {row.original.prioridad}
          </Badge>
        ),
      },
      { accessorKey: 'masivo', header: 'Masivo', cell: ({ row }) => <SiNoBadge valor={row.original.masivo} /> },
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
        {...EMAIL_TIPOS_MENSAJE}
        actionLabel='Nuevo tipo'
        onAction={() => setCreando(true)}
      />

      {tipos.length === 0 ? (
        <EmptyState title='No hay tipos de mensaje' description='Ejecuta admin_canales_datos.sql de notificacion o crea OTP y TRANSACCIONAL.' />
      ) : (
        <DataTable data={tipos} columns={columns} anchoMinimo={750} />
      )}

      <Modal size='md' title='Nuevo tipo de mensaje' open={creando} onOpenChange={setCreando} hideDefaultFooter>
        <RegisterTipoMensaje handleClose={() => setCreando(false)} />
      </Modal>
      <Modal
        size='md'
        title={editando ? `Editar ${editando.codigo}` : 'Editar tipo'}
        open={editando !== null}
        onOpenChange={(open) => !open && setEditando(null)}
        hideDefaultFooter>
        {editando ? <UpdateTipoMensaje tipo={editando} handleClose={() => setEditando(null)} /> : null}
      </Modal>
    </section>
  );
}
