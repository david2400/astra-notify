/** @format */

import type { ReactNode } from 'react';
import { EncabezadoPagina } from '@/components/layout/encabezado-pagina';
import { HistorialTabs } from '@/modules/notificaciones/envios';

export default function HistorialLayout({ children }: { children: ReactNode }) {
  return (
    <div className='flex flex-col gap-4'>
      <EncabezadoPagina title='Historial de envíos' actions={<HistorialTabs />} />
      {children}
    </div>
  );
}
