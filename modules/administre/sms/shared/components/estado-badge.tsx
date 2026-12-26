/** @format */

import { Estado } from '@/components/estado';

/** Activo / Inactivo según el soft delete del gateway (eliminado = true ⇒ inactivo). */
export function EstadoBadge({ eliminado }: { eliminado: boolean }) {
  return <Estado tono={eliminado ? 'neutro' : 'exito'}>{eliminado ? 'Inactivo' : 'Activo'}</Estado>;
}

/** Sí/No compacto para columnas booleanas. */
export function SiNoBadge({ valor, si = 'Sí', no = 'No' }: { valor: boolean; si?: string; no?: string }) {
  return <span className={valor ? 'text-foreground' : 'text-muted-foreground'}>{valor ? si : no}</span>;
}
