import { CargaPagina } from '@/components/feedback/carga-pagina';
import { FormSkeleton } from '@/components/feedback/page-skeletons';
import { ENVIAR_CORREO } from '@/shared/encabezados';

export default function Loading() {
  return (
    <CargaPagina {...ENVIAR_CORREO} className='gap-5'>
      <FormSkeleton />
    </CargaPagina>
  );
}
