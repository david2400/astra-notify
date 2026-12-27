import { CargaPagina } from '@/components/feedback/carga-pagina';
import { CardsSkeleton } from '@/components/feedback/page-skeletons';
import { LISTAS } from '@/shared/encabezados';

export default function Loading() {
  return (
    <CargaPagina {...LISTAS} accion className='gap-4'>
      <CardsSkeleton />
    </CargaPagina>
  );
}
