/** @format */

import { TonoBadge, estadoLegible as legible, type Tono } from '@/modules/administre/shared';

const ESTADO: Record<string, Tono> = {
  ENVIADO: 'success',
  PENDIENTE: 'neutral',
  EN_PROCESO: 'info',
  REINTENTO: 'warning',
  FALLIDO: 'danger',
  CANCELADO: 'neutral',
};

const ENTREGA: Record<string, Tono> = {
  ENTREGADO: 'success',
  ABIERTO: 'success',
  CLIC: 'success',
  SOLICITADO: 'neutral',
  DIFERIDO: 'warning',
  REBOTE_SUAVE: 'warning',
  DESUSCRITO: 'warning',
  SPAM: 'danger',
  REBOTE_DURO: 'danger',
  INVALIDO: 'danger',
  BLOQUEADO: 'danger',
  ERROR: 'danger',
};

/** Estado de procesamiento en la cola. */
export function EstadoEnvioBadge({ estado }: { estado: string }) {
  return <TonoBadge tono={ESTADO[estado] ?? 'neutral'}>{legible(estado)}</TonoBadge>;
}

/** Estado de entrega reportado por el proveedor (webhooks). */
export function EstadoEntregaBadge({ estado }: { estado?: string | null }) {
  if (!estado) return <span className='text-xs text-muted-foreground'>—</span>;
  return <TonoBadge tono={ENTREGA[estado] ?? 'neutral'}>{legible(estado)}</TonoBadge>;
}
