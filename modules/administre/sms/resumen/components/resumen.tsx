/** @format */

import { AlertaConfiguracion, ModuloCard } from '@/modules/administre/shared';
import { SMS_ADMIN_SECCIONES } from '../../shared/utils/secciones';

export interface ResumenSms {
  proveedores: number | null;
  cuentas: number | null;
  tiposMensaje: number | null;
  rutas: number | null;
  plantillas: number | null;
  /** Problemas que harían fallar envíos (calculados con los datos del gateway). */
  alertas: string[];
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
      <AlertaConfiguracion alertas={data.alertas} />
      <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
        {SMS_ADMIN_SECCIONES.filter((s) => s.href !== '/administre/sms').map((seccion) => {
          const clave = CONTEOS[seccion.href];
          return (
            <ModuloCard
              key={seccion.href}
              href={seccion.href}
              label={seccion.label}
              descripcion={seccion.descripcion}
              valor={clave ? data[clave] : undefined}
            />
          );
        })}
      </div>
    </div>
  );
}
