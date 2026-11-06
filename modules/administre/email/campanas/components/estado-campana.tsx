/** @format */

import { Badge } from '@repo/ui/badges/scenes/badge';
import type { EstadoCampana } from '@/server/domains/administre/campanas/types';

export const ESTADOS_CAMPANA: Record<EstadoCampana, { etiqueta: string; clase: string }> = {
  BORRADOR: { etiqueta: 'Borrador', clase: 'border-slate-400/50 bg-slate-500/10 text-slate-700 dark:text-slate-300' },
  PROGRAMADA: { etiqueta: 'Programada', clase: 'border-sky-500/50 bg-sky-500/15 text-sky-800 dark:text-sky-300' },
  ENVIANDO: { etiqueta: 'Enviando', clase: 'border-amber-500/50 bg-amber-500/15 text-amber-800 dark:text-amber-300' },
  ENVIADA: { etiqueta: 'Enviada', clase: 'border-emerald-600/50 bg-emerald-600/15 text-emerald-800 dark:text-emerald-300' },
  FALLIDA: { etiqueta: 'Fallida', clase: 'border-destructive/40 bg-destructive/15 text-destructive' },
  CANCELADA: { etiqueta: 'Cancelada', clase: 'border-border/70 bg-transparent text-muted-foreground' },
};

export function EstadoCampanaBadge({ estado }: { estado: EstadoCampana }) {
  const e = ESTADOS_CAMPANA[estado] ?? ESTADOS_CAMPANA.BORRADOR;
  return <Badge className={e.clase}>{e.etiqueta}</Badge>;
}

export const fechaHora = (f?: string | null) =>
  f ? new Date(f).toLocaleString('es-CO', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'America/Bogota' }) : '—';
