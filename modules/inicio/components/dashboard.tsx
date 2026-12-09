/** @format */

import type { ReactNode } from 'react';
import {
  HiArrowTrendingDown,
  HiArrowTrendingUp,
  HiMinus,
  HiOutlineCheckCircle,
  HiOutlinePaperAirplane,
  HiOutlineServerStack,
  HiOutlineXCircle,
} from 'react-icons/hi2';
import { BiChevronRight } from 'react-icons/bi';
import { Card } from '@repo/ui/card/scenes/card';
import { cn } from '@repo/ui/utils';
import { Link } from '@/shared/i18n/routing';
import { TonoBadge } from '@/modules/administre/shared';
import { getResumenInicio, type IComparativo, type IProveedorResumen } from '@/server/domains/inicio';
import { GraficaEnvios } from './grafica-envios';

const CARD = 'gap-0 rounded-xl border-border bg-card p-0 shadow-[var(--shadow-xs)] backdrop-blur-none';
const fmt = (n: number) => n.toLocaleString('es-CO');

function Variacion({ dato, menosEsMejor = false }: { dato: IComparativo; menosEsMejor?: boolean }) {
  if (dato.hoy === null || dato.ayer === null) return <span className='text-xs text-muted-foreground'>Sin comparación</span>;
  if (dato.ayer === 0) {
    return <span className='text-xs text-muted-foreground'>{dato.hoy === 0 ? 'Igual que ayer' : 'Ayer: 0'}</span>;
  }
  const pct = ((dato.hoy - dato.ayer) / dato.ayer) * 100;
  const sube = pct > 0.05;
  const baja = pct < -0.05;
  const bueno = menosEsMejor ? baja : sube;
  const malo = menosEsMejor ? sube : baja;
  const Icono = sube ? HiArrowTrendingUp : baja ? HiArrowTrendingDown : HiMinus;
  return (
    <span className={cn('inline-flex items-center gap-1 text-xs font-medium', bueno ? 'text-success' : malo ? 'text-destructive' : 'text-muted-foreground')}>
      <Icono className='h-3.5 w-3.5' aria-hidden='true' />
      {`${pct > 0 ? '+' : ''}${pct.toLocaleString('es-CO', { maximumFractionDigits: 1 })} %`}
      <span className='font-normal text-muted-foreground'>vs. ayer</span>
    </span>
  );
}

function Kpi({ titulo, icono, tono, valor, pie }: { titulo: string; icono: ReactNode; tono: string; valor: number | null; pie: ReactNode }) {
  return (
    <Card className={cn(CARD, 'flex-row items-start gap-3 p-4')}>
      <span aria-hidden='true' className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-lg [&_svg]:h-5 [&_svg]:w-5', tono)}>
        {icono}
      </span>
      <div className='min-w-0 space-y-1'>
        <p className='text-sm text-muted-foreground'>{titulo}</p>
        <p className='text-2xl font-semibold tabular-nums tracking-tight text-foreground'>{valor === null ? '—' : fmt(valor)}</p>
        {pie}
      </div>
    </Card>
  );
}

function EstadoProveedor({ p }: { p: IProveedorResumen }) {
  if (!p.activo) return <TonoBadge tono='neutral'>Inactivo</TonoBadge>;
  if (!p.implementado) return <TonoBadge tono='warning'>Sin módulo</TonoBadge>;
  return <TonoBadge tono='success'>Activo</TonoBadge>;
}

const FUENTES = { sms_gateway: 'sms_gateway', email_gateway: 'email_gateway', proveedores: 'la configuración de proveedores' } as const;

/**
 * Dashboard de inicio (como el concepto de diseño): KPIs de hoy con variación contra ayer,
 * envíos de los últimos 7 días por canal y estado de los proveedores configurados. Solo muestra
 * datos reales; lo que un gateway no entregó queda en "—" con un aviso.
 */
export async function Dashboard() {
  const r = await getResumenInicio();
  const activos = r.proveedores?.filter((p) => p.activo).length ?? null;
  const totalSemana = r.serie.reduce<number | null>((acc, d) => (d.sms === null && d.correo === null ? acc : (acc ?? 0) + (d.sms ?? 0) + (d.correo ?? 0)), null);

  return (
    <div className='flex flex-col gap-5'>
      {r.sinDatos.length ? (
        <p role='status' className='rounded-lg border border-warning/35 bg-warning/5 px-4 py-2.5 text-sm text-foreground'>
          Datos parciales: no respondió {r.sinDatos.map((f) => FUENTES[f]).join(' ni ')}. Las cifras de esa fuente aparecen como “—”.
        </p>
      ) : null}

      <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
        <Kpi titulo='Envíos hoy' icono={<HiOutlinePaperAirplane />} tono='bg-accent text-primary' valor={r.envios.hoy} pie={<Variacion dato={r.envios} />} />
        <Kpi titulo='Enviados con éxito' icono={<HiOutlineCheckCircle />} tono='bg-success/10 text-success' valor={r.exitosos.hoy} pie={<Variacion dato={r.exitosos} />} />
        <Kpi titulo='Fallidos' icono={<HiOutlineXCircle />} tono='bg-destructive/10 text-destructive' valor={r.fallidos.hoy} pie={<Variacion dato={r.fallidos} menosEsMejor />} />
        <Kpi
          titulo='Proveedores activos'
          icono={<HiOutlineServerStack />}
          tono='bg-muted text-muted-foreground'
          valor={activos}
          pie={<span className='text-xs text-muted-foreground'>{r.proveedores ? `de ${r.proveedores.length} configurados` : 'Sin datos'}</span>}
        />
      </div>

      <div className='grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]'>
        <Card className={CARD}>
          <div className='flex flex-wrap items-start justify-between gap-2 border-b border-border px-5 py-4'>
            <div>
              <h2 className='text-[15px] font-semibold text-foreground'>Envíos de los últimos 7 días</h2>
              <p className='text-sm text-muted-foreground'>Total de notificaciones enviadas por canal.</p>
            </div>
            {totalSemana !== null ? (
              <p className='text-sm text-muted-foreground'>
                Total: <span className='font-semibold tabular-nums text-foreground'>{fmt(totalSemana)}</span>
              </p>
            ) : null}
          </div>
          <div className='p-5'>
            <GraficaEnvios serie={r.serie} />
          </div>
        </Card>

        <Card className={CARD}>
          <div className='border-b border-border px-5 py-4'>
            <h2 className='text-[15px] font-semibold text-foreground'>Estado de proveedores</h2>
            <p className='text-sm text-muted-foreground'>Activos, inactivos o sin módulo en su gateway.</p>
          </div>
          {r.proveedores === null ? (
            <p className='px-5 py-10 text-center text-sm text-muted-foreground'>No se pudo leer la configuración de proveedores.</p>
          ) : r.proveedores.length === 0 ? (
            <p className='px-5 py-10 text-center text-sm text-muted-foreground'>Aún no hay proveedores configurados.</p>
          ) : (
            <ul className='max-h-80 divide-y divide-border overflow-y-auto'>
              {r.proveedores.map((p) => (
                <li key={`${p.canal}-${p.codigo}`}>
                  <Link
                    href={p.canal === 'SMS' ? '/administre/sms/proveedores' : '/administre/email/proveedores'}
                    className='focus-ring group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-muted/40'>
                    <span className='min-w-0 flex-1'>
                      <span className='block truncate text-sm font-semibold text-foreground'>{p.nombre}</span>
                      <span className='text-xs text-muted-foreground'>
                        {p.canal} · <span className='font-mono'>{p.codigo}</span>
                      </span>
                    </span>
                    <EstadoProveedor p={p} />
                    <BiChevronRight className='h-4 w-4 text-muted-foreground/50 transition group-hover:translate-x-0.5' aria-hidden='true' />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

/** Esqueleto mientras llegan los datos (la página de inicio no espera a los gateways). */
export function DashboardCargando() {
  return (
    <div role='status' aria-live='polite' aria-busy='true' className='flex animate-pulse flex-col gap-5'>
      <span className='sr-only'>Cargando el resumen…</span>
      <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className='h-[104px] rounded-xl border border-border bg-muted/50' />
        ))}
      </div>
      <div className='grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]'>
        <div className='h-80 rounded-xl border border-border bg-muted/50' />
        <div className='h-80 rounded-xl border border-border bg-muted/50' />
      </div>
    </div>
  );
}
