/** @format */

'use client';

import { useState, type ReactNode } from 'react';
import { HiOutlineComputerDesktop, HiOutlineDevicePhoneMobile } from 'react-icons/hi2';

/** Botón de las barras del editor y de la vista previa. */
export function BotonBarra({ titulo, onClick, disabled, activo, children }: { titulo: string; onClick: () => void; disabled?: boolean; activo?: boolean; children: ReactNode }) {
  return (
    <button
      type='button'
      title={titulo}
      aria-label={titulo}
      aria-pressed={activo}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium transition disabled:opacity-40 ${activo ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:bg-background/70 hover:text-foreground'}`}>
      {children}
    </button>
  );
}

/** Vista previa escritorio / móvil del HTML final, aislada en un iframe sin scripts. */
export function VistaDispositivos({ html, alto = 560 }: { html: string; alto?: number }) {
  const [movil, setMovil] = useState(false);
  return (
    <div className='space-y-3'>
      <div className='flex justify-center'>
        <div className='inline-flex rounded-lg bg-muted p-1' role='group' aria-label='Dispositivo'>
          <BotonBarra titulo='Escritorio' activo={!movil} onClick={() => setMovil(false)}>
            <HiOutlineComputerDesktop className='h-4 w-4' /> Escritorio
          </BotonBarra>
          <BotonBarra titulo='Móvil' activo={movil} onClick={() => setMovil(true)}>
            <HiOutlineDevicePhoneMobile className='h-4 w-4' /> Móvil
          </BotonBarra>
        </div>
      </div>
      <div className='flex justify-center rounded-lg bg-muted/40 p-3'>
        <div className={movil ? 'rounded-[2rem] border-[10px] border-slate-800 bg-slate-800 shadow-xl' : 'w-full'}>
          <iframe
            title={movil ? 'Vista previa móvil' : 'Vista previa escritorio'}
            sandbox=''
            srcDoc={html}
            className={`block rounded-lg bg-white ${movil ? 'w-[375px]' : 'w-full'}`}
            style={{ height: alto }}
          />
        </div>
      </div>
    </div>
  );
}
