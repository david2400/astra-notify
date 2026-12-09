/** @format */

import { AlertaConfiguracion, KpiCard, ModuloCard } from '@/modules/administre/shared';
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
  alertas: string[];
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
  const cola = [
    { label: 'Pendientes', valor: data.cola.pendientes, href: '/administre/email/envios?estado=PENDIENTE' },
    { label: 'En reintento', valor: data.cola.reintento, href: '/administre/email/envios?estado=REINTENTO' },
    { label: 'Fallidos', valor: data.cola.fallidos, href: '/administre/email/envios?estado=FALLIDO', alerta: true },
  ];
  return (
    <div className='space-y-6'>
      <AlertaConfiguracion alertas={data.alertas} />
      <section aria-labelledby='cola-email' className='space-y-3'>
        <h3 id='cola-email' className='text-sm font-semibold text-foreground'>
          Cola de envíos
        </h3>
        <div className='grid gap-3 sm:grid-cols-3'>
          {cola.map((c) => (
            <KpiCard key={c.label} label={c.label} valor={c.valor} href={c.href} alerta={c.alerta} />
          ))}
        </div>
      </section>
      <section aria-labelledby='modulos-email' className='space-y-3'>
        <h3 id='modulos-email' className='text-sm font-semibold text-foreground'>
          Configuración
        </h3>
        <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
          {EMAIL_ADMIN_SECCIONES.filter((s) => s.href !== '/administre/email').map((seccion) => {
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
      </section>
    </div>
  );
}
