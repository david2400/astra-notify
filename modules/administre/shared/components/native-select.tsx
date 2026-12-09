/** @format */

'use client';

import { forwardRef, type SelectHTMLAttributes } from 'react';

export interface OpcionSelect {
  value: string;
  label: string;
}

interface NativeSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  opciones: OpcionSelect[];
  /** Primera opción vacía (ej. "Selecciona..." o "Todos"). */
  placeholder?: string;
}

/**
 * Select nativo con el mismo estilo que los inputs de la app. Se usa en listas
 * dinámicas (pasos de ruta, variables) y filtros, donde register() es más
 * simple que un Select controlado.
 */
export const NativeSelect = forwardRef<HTMLSelectElement, NativeSelectProps>(
  ({ label, error, opciones, placeholder, className, id, ...rest }, ref) => (
    <div className={`space-y-1.5 ${className ?? ''}`}>
      {label ? (
        <label htmlFor={id} className='text-sm font-medium text-foreground'>
          {label}
        </label>
      ) : null}
      <div className='relative'>
        <select
          ref={ref}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error && id ? `${id}-error` : undefined}
          className='h-9 w-full appearance-none rounded-md border border-input bg-card pl-3 pr-9 text-sm text-foreground shadow-[var(--shadow-xs)] outline-none transition-[border-color,box-shadow] hover:border-muted-foreground/45 focus-visible:border-ring focus-visible:shadow-[0_0_0_3px_hsl(var(--ring)/0.16)] disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive'
          {...rest}>
          {placeholder !== undefined ? <option value=''>{placeholder}</option> : null}
          {opciones.map((opcion) => (
            <option key={opcion.value} value={opcion.value}>
              {opcion.label}
            </option>
          ))}
        </select>
        <svg
          aria-hidden='true'
          viewBox='0 0 20 20'
          fill='currentColor'
          className='pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground'>
          <path fillRule='evenodd' d='M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z' clipRule='evenodd' />
        </svg>
      </div>
      {error ? (
        <p id={id ? `${id}-error` : undefined} className='text-xs text-destructive'>
          {error}
        </p>
      ) : null}
    </div>
  ),
);
NativeSelect.displayName = 'NativeSelect';
