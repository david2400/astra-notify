/** @format */

import { Badge } from '@repo/ui/badges/scenes/badge';
import { TONO_BADGE } from '@/modules/administre/shared';
import type { EstadoAprobacion } from '../models/plantilla.interface';

export const ESTADOS_APROBACION: Record<EstadoAprobacion, { etiqueta: string; clase: string }> = {
  BORRADOR: { etiqueta: 'Borrador', clase: TONO_BADGE.neutral },
  EN_REVISION: { etiqueta: 'En revisión', clase: TONO_BADGE.warning },
  APROBADA: { etiqueta: 'Aprobada', clase: TONO_BADGE.info },
  RECHAZADA: { etiqueta: 'Rechazada', clase: TONO_BADGE.danger },
  PUBLICADA: { etiqueta: 'Publicada', clase: TONO_BADGE.success },
  REEMPLAZADA: { etiqueta: 'Reemplazada', clase: TONO_BADGE.neutral },
  DESCARTADA: { etiqueta: 'Descartada', clase: `${TONO_BADGE.neutral} line-through` },
};

/** Estado de aprobación de una versión de plantilla (solo la PUBLICADA se envía). */
export function AprobacionBadge({ estado }: { estado?: EstadoAprobacion | null }) {
  const e = ESTADOS_APROBACION[estado ?? 'BORRADOR'] ?? ESTADOS_APROBACION.BORRADOR;
  return <Badge className={e.clase}>{e.etiqueta}</Badge>;
}

/** Resumen de versión para el listado: versión actual, su estado y cuál se envía. */
export function VersionResumen({ version, estado, publicada }: { version: number; estado?: EstadoAprobacion | null; publicada?: number | null }) {
  const enviaOtra = publicada != null && publicada !== version;
  return (
    <div className='space-y-1'>
      <div className='flex items-center gap-1.5'>
        <span className='text-sm font-semibold tabular-nums text-foreground'>v{version}</span>
        <AprobacionBadge estado={estado} />
      </div>
      <p className='text-[11px] text-muted-foreground'>
        {publicada == null ? <span className='font-medium text-destructive'>Sin versión publicada: no se envía</span> : enviaOtra ? `Se envía la v${publicada}` : 'Es la que se envía'}
      </p>
    </div>
  );
}
