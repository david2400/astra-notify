/** @format */

import { Estado, textoEstado, type Tono } from '@/components/estado';

const ESTADO: Record<string, Tono> = {
  ENVIADO: 'exito',
  PENDIENTE: 'neutro',
  EN_PROCESO: 'proceso',
  REINTENTO: 'aviso',
  FALLIDO: 'error',
  CANCELADO: 'neutro',
};

const ENTREGA: Record<string, Tono> = {
  ENTREGADO: 'exito',
  ABIERTO: 'exito',
  CLIC: 'exito',
  SOLICITADO: 'neutro',
  DIFERIDO: 'aviso',
  REBOTE_SUAVE: 'aviso',
  DESUSCRITO: 'aviso',
  SPAM: 'error',
  REBOTE_DURO: 'error',
  INVALIDO: 'error',
  BLOQUEADO: 'error',
  ERROR: 'error',
};

/** Estado de procesamiento en la cola. */
export function EstadoEnvioBadge({ estado }: { estado: string }) {
  return <Estado tono={ESTADO[estado] ?? 'neutro'}>{estado === 'REINTENTO' ? 'En reintento' : textoEstado(estado)}</Estado>;
}

/** Estado de entrega reportado por el proveedor (webhooks). */
export function EstadoEntregaBadge({ estado }: { estado?: string | null }) {
  if (!estado) return <span className='text-xs text-muted-foreground'>--</span>;
  return <Estado tono={ENTREGA[estado] ?? 'neutro'}>{textoEstado(estado)}</Estado>;
}
