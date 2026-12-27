/** @format */

'use client';

import dynamic from 'next/dynamic';
import type { IImagen } from '@/server/domains/administre/imagenes/types';
import { CUADROS } from '../utils/estilos';
import { admiteMiniatura } from '../utils/miniatura';
import { formatoBytes } from '../utils/optimizar';

/** Se carga aparte: sin origen de imágenes configurado, next/image no llega al navegador. */
const Miniatura = dynamic(() => import('./miniatura').then((m) => m.Miniatura));

/** Arrastre de una imagen de la biblioteca al editor de correo. */
export const MIME_IMAGEN = 'application/x-astra-imagen';

/** Imagen de la grilla: vista previa, selección y arrastre al editor. */
export function TarjetaImagen({
  img,
  compacto,
  activa,
  marcada,
  onMarcar,
  onClick,
  onArrastrar,
}: {
  img: IImagen;
  compacto?: boolean;
  activa: boolean;
  marcada: boolean;
  onMarcar?: () => void;
  onClick: () => void;
  onArrastrar?: (img: IImagen | null, dt?: DataTransfer) => void;
}) {
  return (
    <div className={`group relative overflow-hidden rounded-lg border bg-background transition ${activa || marcada ? 'border-primary ring-1 ring-primary' : 'border-border hover:border-primary/50 hover:shadow-sm'}`}>
      <button
        type='button'
        onClick={onClick}
        draggable={Boolean(onArrastrar)}
        onDragStart={(e) => {
          if (!onArrastrar) return;
          e.dataTransfer.setData(MIME_IMAGEN, String(img.id));
          e.dataTransfer.setData('text/uri-list', img.url);
          e.dataTransfer.effectAllowed = 'copy';
          onArrastrar(img, e.dataTransfer);
        }}
        onDragEnd={() => onArrastrar?.(null)}
        title={`${img.nombre}${img.ancho ? ` · ${img.ancho}×${img.alto}` : ''}`}
        className={`block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${onArrastrar ? 'cursor-grab active:cursor-grabbing' : ''}`}>
        <span className={`relative flex items-center justify-center overflow-hidden ${compacto ? 'h-20' : 'h-32'}`} style={CUADROS}>
          {admiteMiniatura(img) ? (
            <Miniatura src={img.url} alt={img.alt ?? ''} />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img.url} alt={img.alt ?? ''} loading='lazy' className='max-h-full max-w-full object-contain' draggable={false} />
          )}
        </span>
        <span className='block border-t border-border px-2 py-1.5'>
          <span className='block truncate text-xs font-medium text-foreground'>{img.nombre}</span>
          {!compacto ? (
            <span className='block text-[11px] text-muted-foreground'>
              {img.ancho ? `${img.ancho}×${img.alto}` : img.extension.toUpperCase()} · {formatoBytes(img.bytes)}
            </span>
          ) : null}
        </span>
      </button>
      {onMarcar ? (
        <label className={`absolute left-1.5 top-1.5 flex h-6 w-6 cursor-pointer items-center justify-center rounded bg-background/90 shadow ${marcada ? '' : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'}`}>
          <input type='checkbox' aria-label={`Seleccionar ${img.nombre}`} className='h-4 w-4 accent-primary' checked={marcada} onChange={onMarcar} />
        </label>
      ) : null}
      {img.estado === 'ARCHIVADA' ? <span className='absolute right-1.5 top-1.5 rounded bg-foreground/80 px-1.5 py-0.5 text-[10px] font-semibold text-background'>Archivada</span> : null}
    </div>
  );
}
