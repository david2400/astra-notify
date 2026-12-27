/** @format */

'use client';

import Image from 'next/image';

/** Versión pequeña de una imagen, generada por Next. Ocupa el contenedor, que debe tener position: relative. */
export function Miniatura({ src, alt }: { src: string; alt: string }) {
  return <Image src={src} alt={alt} fill sizes='220px' className='object-contain' draggable={false} />;
}
