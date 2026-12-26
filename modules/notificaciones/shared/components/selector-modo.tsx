/** @format */

'use client';

import { HiOutlineUser, HiOutlineUserGroup } from 'react-icons/hi2';

export type ModoEnvio = 'individual' | 'masivo';

interface Props {
  modo: ModoEnvio;
  onChange: (m: ModoEnvio) => void;
  /** Qué permite cada modo, en una línea. */
  descripciones: Record<ModoEnvio, string>;
}

const OPCIONES = [
  { valor: 'individual', label: 'Individual', Icono: HiOutlineUser },
  { valor: 'masivo', label: 'Masivo', Icono: HiOutlineUserGroup },
] as const;

/** Selector Individual / Masivo en tarjetas, con lo que permite cada uno. */
export function SelectorModo({ modo, onChange, descripciones }: Props) {
  return (
    <div role='radiogroup' aria-label='Modo de envío' className='grid gap-3 sm:grid-cols-2'>
      {OPCIONES.map(({ valor, label, Icono }) => {
        const activo = modo === valor;
        return (
          <button
            key={valor}
            type='button'
            role='radio'
            aria-checked={activo}
            onClick={() => onChange(valor)}
            className={`flex items-center gap-3 rounded-lg border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              activo ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-border bg-card hover:border-primary/40 hover:bg-muted/40'
            }`}>
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${activo ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
              <Icono aria-hidden='true' className='h-5 w-5' />
            </span>
            <span className='min-w-0'>
              <span className='block text-sm font-semibold text-foreground'>{label}</span>
              <span className='block text-xs text-muted-foreground'>{descripciones[valor]}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
