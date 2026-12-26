/** @format */

import type { ReactNode } from 'react';

/** Bloque titulado del formulario de envío; `paso` lo numera. */
export function Bloque({ paso, titulo, descripcion, children, acciones }: { paso?: number; titulo: string; descripcion?: string; children: ReactNode; acciones?: ReactNode }) {
  return (
    <section className='space-y-5 rounded-lg border border-border bg-card p-5'>
      <div className='flex flex-wrap items-start justify-between gap-2'>
        <div className='flex items-start gap-3'>
          {paso ? (
            <span aria-hidden='true' className='flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary'>
              {paso}
            </span>
          ) : null}
          <div>
            <h2 className='text-base font-semibold leading-7 text-foreground'>{titulo}</h2>
            {descripcion ? <p className='text-sm text-muted-foreground'>{descripcion}</p> : null}
          </div>
        </div>
        {acciones}
      </div>
      {children}
    </section>
  );
}

/** Opción de radio en forma de pastilla (texto libre / plantilla, etc.). */
export function OpcionRadio({ nombre, valor, actual, onChange, children }: { nombre: string; valor: string; actual: string; onChange: (v: string) => void; children: ReactNode }) {
  const activo = valor === actual;
  return (
    <label
      className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition ${
        activo ? 'border-primary bg-primary/10 text-foreground' : 'border-border text-muted-foreground hover:text-foreground'
      }`}>
      <input type='radio' name={nombre} value={valor} checked={activo} onChange={() => onChange(valor)} className='accent-primary' />
      {children}
    </label>
  );
}

/** Mensaje de validación del formulario. */
export function AvisoError({ mensaje }: { mensaje: string | null }) {
  if (!mensaje) return null;
  return (
    <p role='alert' className='rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive'>
      {mensaje}
    </p>
  );
}
