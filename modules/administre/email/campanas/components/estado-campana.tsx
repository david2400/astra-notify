/** @format */

import { Badge } from '@repo/ui/badges/scenes/badge';
import { TONO_BADGE } from '@/modules/administre/shared';
import type { EstadoCampana } from '@/server/domains/administre/campanas/types';

export const ESTADOS_CAMPANA: Record<EstadoCampana, { etiqueta: string; clase: string }> = {
  BORRADOR: { etiqueta: 'Borrador', clase: TONO_BADGE.neutral },
  PROGRAMADA: { etiqueta: 'Programada', clase: TONO_BADGE.info },
  ENVIANDO: { etiqueta: 'Enviando', clase: TONO_BADGE.warning },
  ENVIADA: { etiqueta: 'Enviada', clase: TONO_BADGE.success },
  FALLIDA: { etiqueta: 'Fallida', clase: TONO_BADGE.danger },
  CANCELADA: { etiqueta: 'Cancelada', clase: TONO_BADGE.neutral },
};

export function EstadoCampanaBadge({ estado }: { estado: EstadoCampana }) {
  const e = ESTADOS_CAMPANA[estado] ?? ESTADOS_CAMPANA.BORRADOR;
  return <Badge className={e.clase}>{e.etiqueta}</Badge>;
}

export const fechaHora = (f?: string | null) =>
  f ? new Date(f).toLocaleString('es-CO', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'America/Bogota' }) : '—';
