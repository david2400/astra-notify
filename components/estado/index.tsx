/** @format */

import type { ReactNode } from 'react';
import { cn } from '@repo/ui/utils';

export type Tono = 'exito' | 'proceso' | 'aviso' | 'error' | 'neutro';

const PUNTO: Record<Tono, string> = {
  exito: 'bg-success',
  proceso: 'bg-primary',
  aviso: 'bg-warning',
  error: 'bg-destructive',
  neutro: 'bg-muted-foreground/50',
};

/** Estado de una fila: punto de color y palabra, para que no dependa solo del color. */
export function Estado({ tono, children, className }: { tono: Tono; children: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 whitespace-nowrap text-sm text-foreground', className)}>
      <span className={cn('h-2 w-2 shrink-0 rounded-full', PUNTO[tono])} aria-hidden='true' />
      {children}
    </span>
  );
}

/** EN_PROCESO → "En proceso". */
export function textoEstado(codigo: string) {
  const texto = codigo.replaceAll('_', ' ').toLowerCase();
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
