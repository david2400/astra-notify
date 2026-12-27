import 'server-only';

import { getCuentasEmail } from '@/server/domains/administre/email/cuentas';
import { getPlantillasEmail } from '@/server/domains/administre/email/plantillas';
import { getProveedoresEmail } from '@/server/domains/administre/email/proveedores';
import { getRutasEmail } from '@/server/domains/administre/email/rutas';
import { getTiposMensajeEmail } from '@/server/domains/administre/email/tipos-mensaje';
import { getCuentas } from '@/server/domains/administre/sms/cuentas';
import { getPlantillas } from '@/server/domains/administre/sms/plantillas';
import { getProveedores } from '@/server/domains/administre/sms/proveedores';
import { getRutas } from '@/server/domains/administre/sms/rutas';
import { getTiposMensaje } from '@/server/domains/administre/sms/tipos-mensaje';
import { catalogoDeEmpresa } from '@/server/lib/cache-empresa';

/**
 * Catálogos para las pantallas de envío, historial e inicio: hasta 60 segundos guardados por empresa.
 * Las pantallas de /administre usan las consultas de su dominio, que siempre leen el dato actual.
 */

// ─── SMS ────────────────────────────────────────────────────────────────────

export const catalogoTiposSms = () => catalogoDeEmpresa('sms', 'tipos-mensaje', getTiposMensaje);
export const catalogoPlantillasSms = () => catalogoDeEmpresa('sms', 'plantillas', getPlantillas);
export const catalogoProveedoresSms = () => catalogoDeEmpresa('sms', 'proveedores', getProveedores);
export const catalogoRutasSms = () => catalogoDeEmpresa('sms', 'rutas', getRutas);

/** Sin usuario, variable de la clave ni parámetros: esas pantallas no los usan y no deben quedar en memoria. */
export const catalogoCuentasSms = () =>
  catalogoDeEmpresa('sms', 'cuentas', async () =>
    (await getCuentas()).map(({ codigo, proveedor_codigo, remitente, credencial_disponible, rutas, eliminado }) => ({
      codigo,
      proveedor_codigo,
      remitente,
      credencial_disponible,
      rutas,
      eliminado,
    })),
  );

// ─── Email ──────────────────────────────────────────────────────────────────

export const catalogoTiposEmail = () => catalogoDeEmpresa('email', 'tipos-mensaje', getTiposMensajeEmail);
export const catalogoPlantillasEmail = () => catalogoDeEmpresa('email', 'plantillas', getPlantillasEmail);
export const catalogoProveedoresEmail = () => catalogoDeEmpresa('email', 'proveedores', getProveedoresEmail);
export const catalogoRutasEmail = () => catalogoDeEmpresa('email', 'rutas', getRutasEmail);

/** Sin usuario, variable de la clave ni parámetros (igual que en SMS). */
export const catalogoCuentasEmail = () =>
  catalogoDeEmpresa('email', 'cuentas', async () =>
    (await getCuentasEmail()).map(({ codigo, proveedor, remitente_email, credencial_disponible, eliminado }) => ({
      codigo,
      proveedor,
      remitente_email,
      credencial_disponible,
      eliminado,
    })),
  );
