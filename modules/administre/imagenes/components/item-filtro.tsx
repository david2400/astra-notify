/** @format */

import type { ReactNode } from 'react';

export function ItemFiltro({ activo, onClick, icono, texto, cantidad }: { activo: boolean; onClick: () => void; icono: ReactNode; texto: string; cantidad?: number }) {
  return (
    <li>
      <button
        type='button'
        onClick={onClick}
        title={texto}
        className={`flex w-full items-center gap-2 rounded-lg py-1.5 pl-2 pr-2 text-left ${activo ? 'bg-primary/10 font-semibold text-primary' : 'text-foreground hover:bg-muted'}`}>
        {icono}
        <span className='min-w-0 flex-1 truncate'>{texto}</span>
        {cantidad !== undefined ? <span className='text-xs text-muted-foreground'>{cantidad}</span> : null}
      </button>
    </li>
  );
}
