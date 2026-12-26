/** @format */

import type { ReactNode } from 'react';

/** Mensaje destacado dentro del formulario de plantilla. */
export function Aviso({ tono, children }: { tono: 'info' | 'alerta' | 'error'; children: ReactNode }) {
  const clase =
    tono === 'error'
      ? 'border-destructive/40 bg-destructive/5 text-destructive'
      : tono === 'alerta'
        ? 'border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-200'
        : 'border-border bg-muted/40 text-foreground';
  return (
    <p role='status' className={`rounded-lg border p-3 text-sm ${clase}`}>
      {children}
    </p>
  );
}
