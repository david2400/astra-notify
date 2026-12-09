/** @format */

'use client';

import { ToggleGroup, ToggleGroupItem } from '@repo/ui/toggles/scenes/toggle-group';

export type ModoEnvio = 'individual' | 'masivo';

/** Selector Individual / Masivo (ToggleGroup de selección única de @repo/ui). */
export function SelectorModo({ modo, onChange, etiquetaMasivo = 'Masivo' }: { modo: ModoEnvio; onChange: (m: ModoEnvio) => void; etiquetaMasivo?: string }) {
  const opciones: { valor: ModoEnvio; label: string }[] = [
    { valor: 'individual', label: 'Individual' },
    { valor: 'masivo', label: etiquetaMasivo },
  ];
  return (
    <ToggleGroup
      type='single'
      value={modo}
      // Radix permite deseleccionar (valor ""): se ignora para que siempre haya un modo.
      onValueChange={(v) => v && onChange(v as ModoEnvio)}
      aria-label='Modo de envío'
      className='rounded-lg border border-border bg-muted p-0.5'>
      {opciones.map((o) => (
        <ToggleGroupItem
          key={o.valor}
          value={o.valor}
          className='h-8 flex-none rounded-md px-4 text-sm font-medium text-muted-foreground first:rounded-md last:rounded-md hover:bg-transparent hover:text-foreground data-[state=on]:bg-card data-[state=on]:text-foreground data-[state=on]:shadow-[var(--shadow-xs)]'>
          {o.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
