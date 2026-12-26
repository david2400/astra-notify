/** @format */

'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from '@/shared/i18n/routing';
import type { ColumnDef } from '@tanstack/react-table';
import { HiOutlineEye, HiOutlinePower } from 'react-icons/hi2';
import { Modal } from '@repo/ui/modals/scenes';
import { Badge } from '@repo/ui/badges/scenes/badge';
import { cambiarEstadoPlantillaServerAction } from '@/app/[locale]/(protected)/administre/sms/plantillas/actions';
import { DataTable } from '@/components/data-table';
import { AccionesFila } from '@/components/data-table/acciones-fila';
import { EmptyState } from '@/components/feedback/empty-state';
import { EstadoBadge } from '../../shared/components/estado-badge';
import { ManagerHeader } from '../../shared/components/manager-header';
import { confirmar, ejecutarAccion } from '../../shared/utils/feedback';
import type { IPlantilla } from '../models/plantilla.interface';
import { PlantillaPreview } from './plantilla-preview';

export function PlantillaManager({ initialData }: { initialData: IPlantilla[] }) {
  const router = useRouter();
  const [plantillas, setPlantillas] = useState(initialData);
  const [previsualizando, setPrevisualizando] = useState<IPlantilla | null>(null);
  const [procesandoId, setProcesandoId] = useState<number | null>(null);

  useEffect(() => setPlantillas(initialData), [initialData]);

  const cambiarEstado = async (p: IPlantilla) => {
    const desactivar = !p.eliminado;
    if (!(await confirmar(desactivar ? `¿Desactivar ${p.codigo}?` : `¿Activar ${p.codigo}?`, desactivar ? 'Los envíos con esta plantilla responderán 422.' : undefined))) return;
    setProcesandoId(p.id);
    const r = await ejecutarAccion(() => cambiarEstadoPlantillaServerAction(p.id, desactivar), {
      exito: desactivar ? 'Plantilla desactivada' : 'Plantilla activada',
      error: 'No se pudo cambiar el estado.',
    });
    setProcesandoId(null);
    if (r) router.refresh();
  };

  const columns: ColumnDef<IPlantilla>[] = useMemo(
    () => [
      {
        accessorKey: 'codigo',
        header: 'Plantilla',
        cell: ({ row }) => (
          <div className='space-y-0.5'>
            <p className='font-semibold text-foreground'>{row.original.codigo}</p>
            <p className='text-xs text-muted-foreground'>{row.original.nombre}</p>
          </div>
        ),
      },
      {
        accessorKey: 'contenido',
        header: 'Contenido',
        cell: ({ row }) => <span className='line-clamp-2 max-w-md text-sm text-muted-foreground'>{row.original.contenido}</span>,
      },
      {
        accessorKey: 'tipo_mensaje',
        header: 'Tipo',
        cell: ({ row }) => (row.original.tipo_mensaje ? <Badge variant='outline'>{row.original.tipo_mensaje}</Badge> : <span className='text-xs text-muted-foreground'>Del request</span>),
      },
      {
        id: 'variables',
        header: 'Variables',
        cell: ({ row }) => <span className='text-sm'>{row.original.variables.length}</span>,
      },
      { accessorKey: 'version', header: 'Versión' },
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
            registro={row.original.nombre}
            principal={{ label: 'Editar', href: `/administre/sms/plantillas/${row.original.id}/editar` }}
            ocupado={procesandoId === row.original.id}
            opciones={[
              { label: 'Previsualizar', icon: HiOutlineEye, onSelect: () => setPrevisualizando(row.original) },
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
        title='Plantillas'
        description='Textos con variables {{nombre}}. El gateway valida tipos, obligatorias y longitud antes de enviar.'
        actionLabel='Nueva plantilla'
        onAction={() => router.push('/administre/sms/plantillas/nueva')}
      />

      {plantillas.length === 0 ? (
        <EmptyState title='No hay plantillas' description='Crea una para enviar con "plantilla" y "variables" en el request.' />
      ) : (
        <DataTable data={plantillas} columns={columns} anchoMinimo={950} />
      )}

      <Modal
        size='lg'
        title={previsualizando ? `Previsualizar ${previsualizando.codigo}` : 'Previsualizar'}
        open={previsualizando !== null}
        onOpenChange={(open) => !open && setPrevisualizando(null)}
        hideDefaultFooter>
        {previsualizando ? <PlantillaPreview plantilla={previsualizando} /> : null}
      </Modal>
    </section>
  );
}
