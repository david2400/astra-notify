/** @format */

import type { ICuenta } from '@/server/domains/administre/sms/cuentas/types';
import type { IProveedor } from '@/server/domains/administre/sms/proveedores/types';
import type { IRuta } from '@/server/domains/administre/sms/rutas/types';
import type { Alerta } from '@/shared/alerta';

const BASE = '/administre/sms';

/** Solo lo que se revisa: el inicio guarda las cuentas en caché sin sus credenciales. */
type CuentaRevisada = Pick<ICuenta, 'codigo' | 'credencial_disponible' | 'rutas' | 'eliminado'>;

/** Problemas de la configuración de SMS. Una fuente en null (no se pudo leer) no genera alertas propias. */
export function alertasSms({ proveedores, cuentas, rutas }: { proveedores: IProveedor[] | null; cuentas: CuentaRevisada[] | null; rutas: IRuta[] | null }): Alerta[] {
  const alertas: Alerta[] = [];
  for (const p of proveedores ?? []) {
    if (!p.eliminado && !p.implementado) alertas.push({ texto: `El proveedor ${p.codigo} no tiene módulo implementado en el gateway.`, href: `${BASE}/proveedores` });
  }
  for (const c of cuentas ?? []) {
    if (!c.eliminado && c.rutas.length && !c.credencial_disponible) {
      alertas.push({ texto: `La cuenta ${c.codigo} se usa en rutas pero no tiene credenciales.`, href: `${BASE}/cuentas` });
    }
  }
  for (const r of rutas ?? []) {
    if (!r.eliminado && r.pasos.length === 0) alertas.push({ texto: `La ruta ${r.proveedor_codigo} / ${r.tipo_mensaje} no tiene pasos.`, href: `${BASE}/rutas` });
  }
  return alertas;
}
