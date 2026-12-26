/** @format */

import { HiCheck, HiOutlineExclamationTriangle } from 'react-icons/hi2';
import type { Paso } from './pasos-plantilla';

interface Punto {
  ok: boolean;
  texto: string;
  /** Paso donde se corrige. */
  paso: Paso;
  /** Recomendación: no impide guardar. */
  aviso?: boolean;
}

/** Lo que falta antes de guardar la plantilla; cada punto lleva al paso donde se corrige. */
export function ListaVerificacion({ puntos, onIr }: { puntos: Punto[]; onIr: (paso: Paso) => void }) {
  return (
    <div className='rounded-lg border border-border bg-background p-4'>
      <h3 className='mb-3 text-sm font-semibold'>Lista de verificación</h3>
      <ul className='space-y-2 text-sm'>
        {puntos.map((c) => (
          <li key={c.texto} className='flex items-start gap-2'>
            <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${c.ok ? 'bg-emerald-600 text-white' : c.aviso ? 'bg-amber-500 text-white' : 'bg-destructive text-white'}`}>
              {c.ok ? <HiCheck className='h-3 w-3' /> : <HiOutlineExclamationTriangle className='h-3 w-3' />}
            </span>
            <button type='button' onClick={() => onIr(c.paso)} className='text-left hover:underline'>
              {c.texto}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
