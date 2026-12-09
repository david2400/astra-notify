/** @format */

import type { ReactNode } from 'react';
import { Badge } from '@repo/ui/badges/scenes/badge';
import { cn } from '@repo/ui/utils';
import { TONO_BADGE, type Tono } from '../utils/tonos';

/** Badge de @repo/ui con el color del estado y, opcionalmente, un punto indicador. */
export function TonoBadge({ tono, children, dot = true }: { tono: Tono; children: ReactNode; dot?: boolean }) {
  return (
    <Badge variant='outline' className={TONO_BADGE[tono]}>
      {dot ? <span aria-hidden='true' className={cn('h-1.5 w-1.5 rounded-full bg-current opacity-80')} /> : null}
      {children}
    </Badge>
  );
}

/** Activo / Inactivo según el soft delete del gateway (eliminado = true ⇒ inactivo). */
export function EstadoBadge({ eliminado }: { eliminado: boolean }) {
  return eliminado ? <TonoBadge tono='neutral'>Inactivo</TonoBadge> : <TonoBadge tono='success'>Activo</TonoBadge>;
}

/** Sí/No compacto para columnas booleanas. */
export function SiNoBadge({ valor, si = 'Sí', no = 'No' }: { valor: boolean; si?: string; no?: string }) {
  return valor ? (
    <TonoBadge tono='primary' dot={false}>
      {si}
    </TonoBadge>
  ) : (
    <TonoBadge tono='neutral' dot={false}>
      {no}
    </TonoBadge>
  );
}
