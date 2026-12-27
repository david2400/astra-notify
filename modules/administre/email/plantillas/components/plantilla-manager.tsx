/** @format */

'use client';

import { Suspense, use, useEffect, useMemo, useState } from 'react';
import { useRouter } from '@/shared/i18n/routing';
import type { ColumnDef } from '@tanstack/react-table';
import { HiOutlineChartBar, HiOutlineClock, HiOutlineDocumentDuplicate, HiOutlineEye, HiOutlinePower } from 'react-icons/hi2';
import { Modal } from '@repo/ui/modals/scenes';
import { Badge } from '@repo/ui/badges/scenes/badge';
import { cambiarEstadoPlantillaEmailServerAction } from '@/app/[locale]/(protected)/administre/email/plantillas/actions';
import { DataTable } from '@/components/data-table';
import { AccionesFila } from '@/components/data-table/acciones-fila';
import { EmptyState } from '@/components/feedback/empty-state';
import { EMAIL_PLANTILLAS } from '@/shared/encabezados';
import { EstadoBadge } from '../../shared/components/estado-badge';
import { ManagerHeader } from '../../shared/components/manager-header';
import { confirmar, ejecutarAccion } from '../../shared/utils/feedback';
import type { IPlantilla } from '../models/plantilla.interface';
import type { IEstadisticasEnvio } from '@/server/domains/administre/email/envios/types';
import { PlantillaEmailPreview } from './plantilla-preview';
import { VersionResumen } from './aprobacion-badge';

const pct = (v: number | null | undefined) => (v === null || v === undefined ? '—' : `${v.toLocaleString('es-CO', { maximumFractionDigits: 1 })}%`);

/** Envíos de los últimos 30 días de una plantilla: llegan después del listado. */
function MetricasPlantilla({ codigo, estadisticas }: { codigo: string; estadisticas: Promise<IEstadisticasEnvio[]> }) {
  const e = use(estadisticas).find((x) => x.plantilla === codigo);
  if (!e) return <span className='text-xs text-muted-foreground'>Sin envíos</span>;
  return (
    <div className='space-y-0.5 text-xs'>
      <p>
        <strong className='text-sm tabular-nums text-foreground'>{e.totales.enviados.toLocaleString('es-CO')}</strong> <span className='text-muted-foreground'>enviados</span>
      </p>
      <p className='text-muted-foreground'>
        Apertura <strong className='text-foreground'>{pct(e.tasas.apertura)}</strong> · Clic <strong className='text-foreground'>{pct(e.tasas.clic)}</strong>
      </p>
    </div>
  );
}

export function PlantillaEmailManager({ initialData, estadisticas }: { initialData: IPlantilla[]; estadisticas: Promise<IEstadisticasEnvio[]> }) {
  const router = useRouter();
  const [plantillas, setPlantillas] = useState(initialData);
  const [previsualizando, setPrevisualizando] = useState<IPlantilla | null>(null);
  const [procesando, setProcesando] = useState<string | null>(null);

  useEffect(() => setPlantillas(initialData), [initialData]);

  const cambiarEstado = async (p: IPlantilla) => {
    const desactivar = !p.eliminado;
    if (!(await confirmar(desactivar ? `¿Desactivar ${p.codigo}?` : `¿Activar ${p.codigo}?`, desactivar ? 'Los envíos con esta plantilla responderán 422 PLANTILLA_NO_ENCONTRADA.' : undefined))) return;
    setProcesando(p.codigo);
    const r = await ejecutarAccion(() => cambiarEstadoPlantillaEmailServerAction(p.codigo, desactivar), {
      exito: desactivar ? 'Plantilla desactivada' : 'Plantilla activada',
      error: 'No se pudo cambiar el estado.',
    });
    setProcesando(null);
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
        accessorKey: 'asunto',
        header: 'Asunto',
        cell: ({ row }) => <span className='line-clamp-2 max-w-md font-mono text-xs text-muted-foreground'>{row.original.asunto}</span>,
      },
      {
        accessorKey: 'tipo_mensaje',
        header: 'Tipo',
        cell: ({ row }) =>
          row.original.tipo_mensaje ? <Badge variant='outline'>{row.original.tipo_mensaje}</Badge> : <span className='text-xs text-muted-foreground'>Del request</span>,
      },
      {
        id: 'envios',
        header: 'Envíos (30 días)',
        cell: ({ row }) => (
          <Suspense fallback={<span className='text-xs text-muted-foreground'>Cargando…</span>}>
            <MetricasPlantilla codigo={row.original.codigo} estadisticas={estadisticas} />
          </Suspense>
        ),
      },
      {
        accessorKey: 'version',
        header: 'Versión',
        cell: ({ row }) => <VersionResumen version={row.original.version} estado={row.original.estado_aprobacion} publicada={row.original.version_publicada} />,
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
            registro={row.original.nombre}
            principal={{ label: 'Editar', href: `/administre/email/plantillas/${encodeURIComponent(row.original.codigo)}/editar` }}
            ocupado={procesando === row.original.codigo}
            opciones={[
              { label: 'Vista previa', icon: HiOutlineEye, onSelect: () => setPrevisualizando(row.original) },
              { label: 'Seguimiento', icon: HiOutlineChartBar, href: `/administre/email/plantillas/${encodeURIComponent(row.original.codigo)}/estadisticas` },
              { label: 'Versiones y aprobación', icon: HiOutlineClock, href: `/administre/email/plantillas/${encodeURIComponent(row.original.codigo)}/versiones` },
              { label: 'Duplicar', icon: HiOutlineDocumentDuplicate, href: `/administre/email/plantillas/nueva?desde=${encodeURIComponent(row.original.codigo)}` },
              { label: row.original.eliminado ? 'Activar' : 'Desactivar', icon: HiOutlinePower, peligro: !row.original.eliminado, onSelect: () => cambiarEstado(row.original) },
            ]}
          />
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [procesando, estadisticas],
  );

  return (
    <section className='flex flex-col gap-6'>
      <ManagerHeader
        {...EMAIL_PLANTILLAS}
        actionLabel='Nueva plantilla'
        onAction={() => router.push('/administre/email/plantillas/nueva')}
      />

      {plantillas.length === 0 ? (
        <EmptyState title='No hay plantillas' description='Crea una para enviar con "plantilla" y "variables" en el request.' />
      ) : (
        <DataTable data={plantillas} columns={columns} anchoMinimo={1000} />
      )}

      <Modal
        size='xl'
        title={previsualizando ? `Vista previa de ${previsualizando.codigo}` : 'Vista previa'}
        open={previsualizando !== null}
        onOpenChange={(open) => !open && setPrevisualizando(null)}
        hideDefaultFooter>
        {previsualizando ? <PlantillaEmailPreview codigo={previsualizando.codigo} /> : null}
      </Modal>
    </section>
  );
}
