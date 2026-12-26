/** @format */

import { AlertasConfiguracion } from '@/components/feedback/alertas-configuracion';
import { TiraEstados, type EstadoContado } from '@/components/estado/tira-estados';
import { EncabezadoPagina } from '@/components/layout/encabezado-pagina';
import type { Alerta } from '@/shared/alerta';
import { Link } from '@/shared/i18n/routing';
import { EMAIL_ADMIN_SECCIONES } from '../../shared/utils/secciones';

export interface ResumenEmail {
  proveedores: number | null;
  cuentas: number | null;
  tiposMensaje: number | null;
  rutas: number | null;
  plantillas: number | null;
  /** Conteo de la cola por estado (null si no se pudo leer). */
  cola: { pendientes: number | null; reintento: number | null; fallidos: number | null };
  /** Problemas que harían fallar envíos (calculados con los datos del gateway). */
  alertas: Alerta[];
}

const CONTEOS: Record<string, keyof Omit<ResumenEmail, 'alertas' | 'cola'>> = {
  '/administre/email/proveedores': 'proveedores',
  '/administre/email/cuentas': 'cuentas',
  '/administre/email/tipos-mensaje': 'tiposMensaje',
  '/administre/email/rutas': 'rutas',
  '/administre/email/plantillas': 'plantillas',
};

/** Estado de la cola, tarjetas por módulo y alertas de configuración. */
export function ResumenEmailScene({ data }: { data: ResumenEmail }) {
  const cola: EstadoContado[] = [
    { etiqueta: 'Pendientes', tono: 'neutro', valor: data.cola.pendientes, href: '/administre/email/envios?estado=PENDIENTE' },
    { etiqueta: 'En reintento', tono: 'aviso', valor: data.cola.reintento, href: '/administre/email/envios?estado=REINTENTO' },
    { etiqueta: 'Fallidos', tono: 'error', valor: data.cola.fallidos, href: '/administre/email/envios?estado=FALLIDO' },
  ];
  return (
    <div className='space-y-6'>
      <EncabezadoPagina title='Resumen de email' description='Estado de la cola y de la configuración del gateway de email.' />
      <AlertasConfiguracion alertas={data.alertas} />
      <TiraEstados estados={cola} />
      <ul className='divide-y divide-border overflow-hidden rounded-lg border border-border bg-card'>
        {EMAIL_ADMIN_SECCIONES.filter((s) => s.href !== '/administre/email').map((seccion) => {
          const clave = CONTEOS[seccion.href];
          const valor = clave ? data[clave] : undefined;
          return (
            <li key={seccion.href}>
              <Link
                href={seccion.href}
                className='grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-4 py-3 text-sm transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:grid-cols-[13rem_minmax(0,1fr)_auto]'>
                <span className='font-medium text-foreground'>{seccion.label}</span>
                <span className='col-span-2 row-start-2 text-muted-foreground sm:col-span-1 sm:col-start-2 sm:row-start-1'>{seccion.descripcion}</span>
                <span className='text-right font-semibold tabular-nums text-foreground'>{valor === undefined ? null : (valor ?? '—')}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
