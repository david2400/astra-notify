import { CargaPagina } from '@/components/feedback/carga-pagina';
import { GallerySkeleton } from '@/components/feedback/page-skeletons';
import { EMAIL_IMAGENES } from '@/shared/encabezados';

export default function Loading() {
  return (
    <CargaPagina {...EMAIL_IMAGENES} className='gap-4'>
      <GallerySkeleton />
    </CargaPagina>
  );
}
