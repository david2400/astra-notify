/** @format */

'use client';

import { Buttons } from '@repo/ui/buttons/scenes';
import { Progress } from '@repo/ui/progresses/scenes/progress';

interface Props {
  /** Bloques de la cola ya procesados y total del lote. */
  procesados: number;
  total: number;
  detenido: boolean;
  error: string | null;
  onReanudar: () => void;
}

/** Barra de avance de un lote en la cola (por bloques) y aviso cuando se deja de consultar. */
export function AvanceLote({ procesados, total, detenido, error, onReanudar }: Props) {
  const porcentaje = total ? Math.round((procesados / total) * 100) : 0;
  return (
    <div className='space-y-2'>
      <Progress value={porcentaje} aria-label='Avance del envío' />
      <div className='flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground'>
        <span className='tabular-nums'>
          {procesados} de {total} {total === 1 ? 'bloque procesado' : 'bloques procesados'}
        </span>
        <span className='font-medium tabular-nums text-foreground'>{porcentaje}%</span>
      </div>
      {detenido ? (
        <AvisoDetenido error={error} onReanudar={onReanudar} />
      ) : (
        <p className='text-sm text-muted-foreground'>El avance se actualiza solo. Puedes salir de esta pantalla: el envío continúa y queda en el historial.</p>
      )}
    </div>
  );
}

/** Se dejó de consultar (tiempo máximo o errores seguidos): el envío sigue y se puede volver a consultar. */
export function AvisoDetenido({ error, onReanudar }: { error: string | null; onReanudar: () => void }) {
  return (
    <div role='alert' className='flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm'>
      <span>{error ? `No se pudo consultar el avance: ${error}` : 'El envío sigue en la cola, pero ya no se consulta automáticamente.'}</span>
      <Buttons type='button' size='sm' variant='outline' onClick={onReanudar}>Volver a consultar</Buttons>
    </div>
  );
}
