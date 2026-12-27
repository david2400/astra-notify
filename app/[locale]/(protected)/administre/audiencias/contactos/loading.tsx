import { CargaPagina } from '@/components/feedback/carga-pagina';
import { TableSkeleton } from '@/components/feedback/table-skeleton';
import { CONTACTOS } from '@/shared/encabezados';

export default function Loading() {
  return (
    <CargaPagina {...CONTACTOS} accion className='gap-4'>
      <TableSkeleton filters={4} rows={8} />
    </CargaPagina>
  );
}
