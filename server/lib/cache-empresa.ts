import 'server-only';

import type { CanalAdmin } from './server-fetch';
import { sesionActual } from './sesion';

/**
 * Caché de los catálogos de un canal, separada por empresa: cada empresa puede tener sus propios proveedores y cuentas.
 *
 * - Solo para las pantallas de envío, historial e inicio. Administración siempre lee el dato actual.
 * - Otras aplicaciones también cambian estos datos: aquí se ven como máximo {@link VIGENCIA_MS} después.
 * - Un cambio hecho en Astra Notify la vacía de inmediato con {@link olvidarCatalogos}.
 * - Sin empresa en la sesión no se guarda nada. Los errores tampoco se guardan.
 *
 * Vive en la memoria del proceso. No se usa la caché de datos de Next porque, al vencer, entrega una vez más el dato
 * viejo mientras lo renueva, y porque su clave incluiría el token de cada usuario. Con varias instancias, un cambio
 * hecho en una se ve en las demás al vencer el plazo.
 */
const VIGENCIA_MS = 60_000;

interface Entrada {
  datos: unknown;
  vence: number;
}

/** El objeto de un canal se reemplaza al vaciarlo: una lectura que empezó antes guarda en el anterior y se descarta. */
type Almacen = Record<CanalAdmin, Map<string, Entrada>>;

// En globalThis: las páginas y las server actions se compilan por separado y cada una tendría su propia copia.
const global = globalThis as typeof globalThis & { __astraNotifyCatalogos?: Almacen };
const almacen = (global.__astraNotifyCatalogos ??= { sms: new Map(), email: new Map() });

/** Devuelve el catálogo guardado de la empresa actual o lo lee con `leer` y lo guarda. */
export async function catalogoDeEmpresa<T>(canal: CanalAdmin, recurso: string, leer: () => Promise<T>): Promise<T> {
  const empresa = (await sesionActual().catch(() => null))?.user?.companyId;
  if (!empresa) return leer();

  const entradas = almacen[canal];
  const clave = `${empresa}:${recurso}`;
  const ahora = Date.now();
  const guardada = entradas.get(clave);
  if (guardada && guardada.vence > ahora) return guardada.datos as T;

  const datos = await leer();
  for (const [k, e] of entradas) if (e.vence <= ahora) entradas.delete(k);
  // El plazo cuenta desde que se pidió el dato, no desde que llegó.
  entradas.set(clave, { datos, vence: ahora + VIGENCIA_MS });
  return datos;
}

/** Vacía los catálogos de un canal en todas las empresas (un proveedor o una cuenta puede ser compartido). */
export function olvidarCatalogos(canal: CanalAdmin): void {
  almacen[canal] = new Map();
}

/**
 * Ejecuta un cambio de un catálogo y vacía la caché del canal. También si falla: tras un tiempo agotado, el cambio pudo
 * haberse guardado.
 */
export async function cambiandoCatalogo<T>(canal: CanalAdmin, cambio: () => Promise<T>): Promise<T> {
  try {
    return await cambio();
  } finally {
    olvidarCatalogos(canal);
  }
}
