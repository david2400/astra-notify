/** @format */

import type { Metadata } from 'next';
import { unstable_rethrow } from 'next/navigation';
import {
  catalogoCuentasSms,
  catalogoPlantillasSms,
  catalogoProveedoresSms,
  catalogoRutasSms,
  catalogoTiposSms,
} from '@/server/domains/notificaciones/catalogos';
import { EnviarSmsScene } from '@/modules/notificaciones/sms';

export const metadata: Metadata = { title: 'Enviar SMS' };

/** Catálogos de notificacion y plantillas de sms_gateway para el formulario (si alguno falla, funciona con lo disponible). */
export default async function EnviarSmsPage() {
  const [t, p, pr, c, ru] = await Promise.allSettled([
    catalogoTiposSms(),
    catalogoPlantillasSms(),
    catalogoProveedoresSms(),
    catalogoCuentasSms(),
    catalogoRutasSms(),
  ]);
  const fallidos = [t, p, pr, c].filter((r) => r.status === 'rejected') as PromiseRejectedResult[];
  // Con la sesión vencida se va al login; cualquier otro fallo deja usar el formulario con lo disponible.
  fallidos.forEach((f) => unstable_rethrow(f.reason));
  if (fallidos.length) console.error('[notificaciones/sms] catálogos', fallidos.map((f) => (f.reason as Error)?.message));

  const tipos = t.status === 'fulfilled' ? t.value.filter((x) => !x.eliminado && x.canal === 'SMS') : [];
  const codigosSms = new Set(tipos.map((x) => x.codigo));
  const plantillas =
    p.status === 'fulfilled' ? p.value.filter((x) => !x.eliminado && (!x.tipo_mensaje || codigosSms.size === 0 || codigosSms.has(x.tipo_mensaje))) : [];
  const proveedores = pr.status === 'fulfilled' ? pr.value.filter((x) => !x.eliminado && x.implementado) : [];
  const cuentas = c.status === 'fulfilled' ? c.value.filter((x) => !x.eliminado) : [];
  // Rutas activas con pasos: el envío las pide por código (o por id si no tienen)
  const rutas = ru.status === 'fulfilled' ? ru.value.filter((x) => !x.eliminado && x.pasos.length > 0) : [];

  return (
    <EnviarSmsScene
      tipos={tipos.map((x) => ({ codigo: x.codigo, descripcion: x.descripcion, masivo: x.masivo, otp: x.otp }))}
      plantillas={plantillas.map((x) => ({ codigo: x.codigo, nombre: x.nombre, contenido: x.contenido, tipo_mensaje: x.tipo_mensaje, variables: x.variables }))}
      proveedores={proveedores.map((x) => ({ codigo: x.codigo, nombre: x.nombre }))}
      cuentas={cuentas.map((x) => ({ codigo: x.codigo, proveedor: x.proveedor_codigo, remitente: x.remitente }))}
      rutas={rutas.map((x) => ({
        valor: x.codigo ?? String(x.id),
        etiqueta: `${x.codigo ?? `id ${x.id}`} — ${x.proveedor_codigo === 'CENTRAL' ? 'Central' : x.proveedor_codigo} / ${x.tipo_mensaje} (${x.pasos.length} paso${x.pasos.length === 1 ? '' : 's'})`,
        tipo_mensaje: x.tipo_mensaje,
      }))}
      errorCatalogos={fallidos.length ? ((fallidos[0]?.reason as Error)?.message ?? 'Error desconocido') : undefined}
    />
  );
}
