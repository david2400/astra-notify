/** @format */

import type { Metadata } from 'next';
import { getProveedores } from '@/server/domains/administre/sms/proveedores';
import { getCuentas } from '@/server/domains/administre/sms/cuentas';
import { getTiposMensaje } from '@/server/domains/administre/sms/tipos-mensaje';
import { getRutas } from '@/server/domains/administre/sms/rutas';
import { getPlantillas } from '@/server/domains/administre/sms/plantillas';
import { alertasSms, ResumenScene, type ResumenSms } from '@/modules/administre/sms/resumen';

export const metadata: Metadata = { title: 'Configuración SMS' };

/** Resumen: cada fuente puede fallar por separado (la tarjeta muestra '—'). */
export default async function AdministreSmsPage() {
  const [proveedores, cuentas, tipos, rutas, plantillas] = await Promise.allSettled([
    getProveedores(),
    getCuentas(),
    getTiposMensaje(),
    getRutas(),
    getPlantillas(),
  ]);
  const valor = <T,>(r: PromiseSettledResult<T[]>) => (r.status === 'fulfilled' ? r.value : null);

  const alertas = alertasSms({ proveedores: valor(proveedores), cuentas: valor(cuentas), rutas: valor(rutas) });
  if ([proveedores, cuentas, tipos, rutas, plantillas].some((r) => r.status === 'rejected')) {
    alertas.unshift({
      texto: 'No se pudo leer parte de la configuración: verifica que notificacion (configuración) y sms_gateway (plantillas) estén disponibles.',
      href: '/administre/sms',
    });
  }

  const data: ResumenSms = {
    proveedores: valor(proveedores)?.length ?? null,
    cuentas: valor(cuentas)?.length ?? null,
    tiposMensaje: valor(tipos)?.length ?? null,
    rutas: valor(rutas)?.length ?? null,
    plantillas: valor(plantillas)?.length ?? null,
    alertas,
  };
  return <ResumenScene data={data} />;
}
