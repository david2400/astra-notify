/** @format */

'use client';

import { useState, type ReactNode } from 'react';
import { BiChevronDown } from 'react-icons/bi';
import { HiOutlineExclamationCircle, HiOutlineExclamationTriangle } from 'react-icons/hi2';
import { Alert, AlertDescription } from '@repo/ui/alerts/scenes/alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@repo/ui/card/scenes/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@repo/ui/collapse/scenes/collapsible';
import { cn } from '@repo/ui/utils';

/** Card de @repo/ui con la densidad de los formularios de envío. */
const CARD = 'gap-0 rounded-xl border-border bg-card p-0 shadow-[var(--shadow-xs)] backdrop-blur-none';

/** Bloque titulado del formulario de envío (Card de @repo/ui). */
export function Bloque({ titulo, descripcion, children, acciones }: { titulo: string; descripcion?: string; children: ReactNode; acciones?: ReactNode }) {
  return (
    <Card className={CARD}>
      <CardHeader className='flex flex-wrap items-start justify-between gap-2 border-b border-border px-5 py-4 [.border-b]:pb-4'>
        <div className='space-y-0.5'>
          <CardTitle className='text-[15px] font-semibold'>{titulo}</CardTitle>
          {descripcion ? <CardDescription className='text-sm text-muted-foreground'>{descripcion}</CardDescription> : null}
        </div>
        {acciones}
      </CardHeader>
      <CardContent className='space-y-4 px-5 py-5'>{children}</CardContent>
    </Card>
  );
}

/**
 * Sección plegable (Collapsible de @repo/ui) para opciones avanzadas. Empieza
 * cerrada, como el <details> al que reemplaza.
 */
export function SeccionPlegable({ titulo, descripcion, children, enTarjeta = true }: { titulo: string; descripcion?: string; children: ReactNode; enTarjeta?: boolean }) {
  const [abierto, setAbierto] = useState(false);
  const contenido = (
    <Collapsible open={abierto} onOpenChange={setAbierto}>
      <CollapsibleTrigger
        className={cn(
          'focus-ring group flex w-full items-center justify-between gap-3 rounded-lg text-left',
          enTarjeta ? 'px-5 py-4' : 'py-1',
        )}>
        <span>
          <span className='block text-sm font-semibold text-foreground'>{titulo}</span>
          {descripcion ? <span className='block text-sm text-muted-foreground'>{descripcion}</span> : null}
        </span>
        <BiChevronDown aria-hidden='true' className={cn('h-5 w-5 shrink-0 text-muted-foreground transition-transform', abierto && 'rotate-180')} />
      </CollapsibleTrigger>
      <CollapsibleContent className={cn(enTarjeta ? 'border-t border-border px-5 py-5' : 'pt-3')}>{children}</CollapsibleContent>
    </Collapsible>
  );
  return enTarjeta ? <Card className={CARD}>{contenido}</Card> : contenido;
}

/** Opción de radio en forma de pastilla (texto libre / plantilla, etc.). Radio nativo: accesible por teclado. */
export function OpcionRadio({ nombre, valor, actual, onChange, children }: { nombre: string; valor: string; actual: string; onChange: (v: string) => void; children: ReactNode }) {
  const activo = valor === actual;
  return (
    <label
      className={cn(
        'flex h-9 cursor-pointer items-center gap-2 rounded-md border px-3 text-sm transition-colors has-[:focus-visible]:shadow-[0_0_0_3px_hsl(var(--ring)/0.2)]',
        activo ? 'border-primary/50 bg-accent font-medium text-accent-foreground' : 'border-input bg-card text-muted-foreground hover:bg-muted hover:text-foreground',
      )}>
      <input type='radio' name={nombre} value={valor} checked={activo} onChange={() => onChange(valor)} className='accent-[hsl(var(--primary))]' />
      {children}
    </label>
  );
}

/** Mensaje de validación del formulario (Alert destructivo de @repo/ui). */
export function AvisoError({ mensaje }: { mensaje: string | null }) {
  if (!mensaje) return null;
  return (
    <Alert variant='destructive' className='border-destructive/25 bg-destructive/5'>
      <HiOutlineExclamationCircle aria-hidden='true' />
      <AlertDescription className='text-destructive'>{mensaje}</AlertDescription>
    </Alert>
  );
}

/** Advertencia no bloqueante (Alert de @repo/ui en tono ámbar). */
export function AvisoAdvertencia({ children, compacto = false }: { children: ReactNode; compacto?: boolean }) {
  return (
    <Alert role='status' className={cn('border-warning/35 bg-warning/5', compacto && 'px-3 py-2 text-xs')}>
      <HiOutlineExclamationTriangle aria-hidden='true' className='text-[hsl(30_80%_38%)] dark:text-warning' />
      <AlertDescription className={cn('text-foreground', compacto && 'text-xs')}>{children}</AlertDescription>
    </Alert>
  );
}

/** Subtítulo de un grupo de campos dentro de un bloque. */
export function Subtitulo({ children }: { children: ReactNode }) {
  return <p className='text-xs font-medium text-muted-foreground'>{children}</p>;
}
