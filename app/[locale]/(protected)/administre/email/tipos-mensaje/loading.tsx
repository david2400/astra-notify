import { CargaPagina } from '@/components/feedback/carga-pagina';
import { TableSkeleton } from '@/components/feedback/table-skeleton';
import { EMAIL_TIPOS_MENSAJE } from '@/shared/encabezados';

export default function Loading() {
  return (
    <CargaPagina {...EMAIL_TIPOS_MENSAJE} accion>
      <TableSkeleton />
    </CargaPagina>
  );
}
