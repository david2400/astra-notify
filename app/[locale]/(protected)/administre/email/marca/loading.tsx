import { CargaPagina } from '@/components/feedback/carga-pagina';
import { FormSkeleton } from '@/components/feedback/page-skeletons';
import { EMAIL_MARCA } from '@/shared/encabezados';

export default function Loading() {
  return (
    <CargaPagina {...EMAIL_MARCA} className='gap-8'>
      <FormSkeleton />
    </CargaPagina>
  );
}
