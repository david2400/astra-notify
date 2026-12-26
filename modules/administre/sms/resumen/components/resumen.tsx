/** @format */

import { AlertasConfiguracion } from '@/components/feedback/alertas-configuracion';
import { EncabezadoPagina } from '@/components/layout/encabezado-pagina';
import type { Alerta } from '@/shared/alerta';
import { Link } from '@/shared/i18n/routing';
import { SMS_ADMIN_SECCIONES } from '../../shared/utils/secciones';

export interface ResumenSms {
  proveedores: number | null;
  cuentas: number | null;
  tiposMensaje: number | null;
  rutas: number | null;
  plantillas: number | null;
  /** Problemas que harían fallar envíos (calculados con los datos del gateway). */
  alertas: Alerta[];
}

const CONTEOS: Record<string, keyof Omit<ResumenSms, 'alertas'>> = {
  '/administre/sms/proveedores': 'proveedores',
  '/administre/sms/cuentas': 'cuentas',
  '/administre/sms/tipos-mensaje': 'tiposMensaje',
  '/administre/sms/rutas': 'rutas',
  '/administre/sms/plantillas': 'plantillas',
};

/** Tarjetas por módulo con su conteo y alertas de configuración. */
export function ResumenScene({ data }: { data: ResumenSms }) {
  return (
    <div className='space-y-6'>
      <EncabezadoPagina title='Resumen de SMS' description='Estado de la configuración del motor de envío de SMS.' />
      <AlertasConfiguracion alertas={data.alertas} />
      <ul className='divide-y divide-border overflow-hidden rounded-lg border border-border bg-card'>
        {SMS_ADMIN_SECCIONES.filter((s) => s.href !== '/administre/sms').map((seccion) => {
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
