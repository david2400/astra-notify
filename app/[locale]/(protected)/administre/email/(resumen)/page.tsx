/** @format */

import type { Metadata } from 'next';
import { getProveedoresEmail } from '@/server/domains/administre/email/proveedores';
import { getCuentasEmail } from '@/server/domains/administre/email/cuentas';
import { getTiposMensajeEmail } from '@/server/domains/administre/email/tipos-mensaje';
import { getRutasEmail } from '@/server/domains/administre/email/rutas';
import { getPlantillasEmail } from '@/server/domains/administre/email/plantillas';
import { buscarEnviosEmail } from '@/server/domains/administre/email/envios';
import { alertasEmail, ResumenEmailScene, type ResumenEmail } from '@/modules/administre/email/resumen';

export const metadata: Metadata = { title: 'Configuración Email' };

/** Resumen: cada fuente puede fallar por separado (la tarjeta muestra '—'). */
export default async function AdministreEmailPage() {
  const [proveedores, cuentas, tipos, rutas, plantillas, fallidos, pendientes, reintento] = await Promise.allSettled([
    getProveedoresEmail(),
    getCuentasEmail(),
    getTiposMensajeEmail(),
    getRutasEmail(),
    getPlantillasEmail(),
    buscarEnviosEmail({ estado: 'FALLIDO', size: 1 }),
    buscarEnviosEmail({ estado: 'PENDIENTE', size: 1 }),
    buscarEnviosEmail({ estado: 'REINTENTO', size: 1 }),
  ]);
  const valor = <T,>(r: PromiseSettledResult<T>) => (r.status === 'fulfilled' ? r.value : null);
  const total = (r: PromiseSettledResult<{ total_elements: number }>) => valor(r)?.total_elements ?? null;

  const alertas = alertasEmail({ proveedores: valor(proveedores), cuentas: valor(cuentas), rutas: valor(rutas) });
  if ([proveedores, cuentas, tipos, rutas, plantillas].some((r) => r.status === 'rejected')) {
    alertas.unshift({
      texto: 'No se pudo leer parte de la configuración: verifica que notificacion (configuración) y email_gateway (plantillas y envíos) estén disponibles.',
      href: '/administre/email',
    });
  }

  const data: ResumenEmail = {
    proveedores: valor(proveedores)?.length ?? null,
    cuentas: valor(cuentas)?.length ?? null,
    tiposMensaje: valor(tipos)?.length ?? null,
    rutas: valor(rutas)?.length ?? null,
    plantillas: valor(plantillas)?.length ?? null,
    cola: { fallidos: total(fallidos), pendientes: total(pendientes), reintento: total(reintento) },
    alertas,
  };
  return <ResumenEmailScene data={data} />;
}
