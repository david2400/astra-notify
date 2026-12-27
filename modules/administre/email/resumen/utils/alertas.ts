/** @format */

import type { ICuenta } from '@/server/domains/administre/email/cuentas/types';
import type { IProveedor } from '@/server/domains/administre/email/proveedores/types';
import type { IRuta } from '@/server/domains/administre/email/rutas/types';
import type { Alerta } from '@/shared/alerta';

const BASE = '/administre/email';

/** Solo lo que se revisa: el inicio guarda las cuentas en caché sin sus credenciales. */
type CuentaRevisada = Pick<ICuenta, 'codigo' | 'proveedor' | 'credencial_disponible' | 'remitente_email' | 'eliminado'>;

/** Problemas de la configuración de email. Una fuente en null (no se pudo leer) no genera alertas propias. */
export function alertasEmail({ proveedores, cuentas, rutas }: { proveedores: IProveedor[] | null; cuentas: CuentaRevisada[] | null; rutas: IRuta[] | null }): Alerta[] {
  const alertas: Alerta[] = [];
  const enRutas = new Set((rutas ?? []).filter((r) => !r.eliminado).flatMap((r) => r.pasos.map((p) => p.cuenta)));
  for (const p of proveedores ?? []) {
    if (!p.eliminado && !p.implementado) alertas.push({ texto: `El proveedor ${p.codigo} no tiene implementación en el gateway.`, href: `${BASE}/proveedores` });
  }
  for (const c of cuentas ?? []) {
    if (!c.eliminado && enRutas.has(c.codigo) && !c.credencial_disponible && c.proveedor !== 'MOCK') {
      alertas.push({ texto: `La cuenta ${c.codigo} se usa en rutas pero no tiene credenciales disponibles.`, href: `${BASE}/cuentas` });
    }
    if (!c.eliminado && /CAMBIAR/i.test(c.remitente_email)) {
      alertas.push({ texto: `La cuenta ${c.codigo} tiene un remitente de ejemplo (${c.remitente_email}).`, href: `${BASE}/cuentas` });
    }
  }
  for (const r of rutas ?? []) {
    if (!r.eliminado && r.pasos.length === 0) alertas.push({ texto: `La ruta ${r.proveedor ?? 'CENTRAL'} / ${r.tipo_mensaje} no tiene pasos.`, href: `${BASE}/rutas` });
  }
  return alertas;
}
