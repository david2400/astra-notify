/** @format */

import { HiCheck } from 'react-icons/hi2';

export type Paso = 'configuracion' | 'diseno' | 'variables' | 'revision';

export const PASOS: { id: Paso; titulo: string; descripcion: string }[] = [
  { id: 'configuracion', titulo: 'Configuración', descripcion: 'Código, nombre y asunto' },
  { id: 'diseno', titulo: 'Diseño', descripcion: 'Contenido del correo' },
  { id: 'variables', titulo: 'Variables', descripcion: 'Tipos y validaciones' },
  { id: 'revision', titulo: 'Revisión', descripcion: 'Vista previa y guardar' },
];

/** Indicador de pasos del formulario de plantilla, con el error o avance de cada uno. */
export function PasosPlantilla({ paso, estado, onIr }: { paso: Paso; estado: (p: Paso) => { conError: boolean; hecho: boolean }; onIr: (p: Paso) => void }) {
  return (
    <nav aria-label='Pasos de la plantilla'>
      <ol className='grid gap-2 sm:grid-cols-4'>
        {PASOS.map((p, i) => {
          const actual = p.id === paso;
          const { conError, hecho } = estado(p.id);
          return (
            <li key={p.id}>
              <button
                type='button'
                onClick={() => onIr(p.id)}
                aria-current={actual ? 'step' : undefined}
                className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  actual ? 'border-primary bg-primary/5 shadow-sm' : 'border-border hover:bg-muted/50'
                }`}>
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                    conError ? 'bg-destructive text-white' : hecho ? 'bg-emerald-600 text-white' : actual ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                  }`}>
                  {conError ? '!' : hecho ? <HiCheck className='h-4 w-4' /> : i + 1}
                </span>
                <span className='min-w-0'>
                  <span className='block text-sm font-semibold text-foreground'>{p.titulo}</span>
                  <span className='block truncate text-xs text-muted-foreground'>{p.descripcion}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
