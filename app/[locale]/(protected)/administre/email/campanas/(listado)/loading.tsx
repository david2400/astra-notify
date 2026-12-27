import { CargaPagina } from '@/components/feedback/carga-pagina';
import { TableSkeleton } from '@/components/feedback/table-skeleton';
import { EMAIL_CAMPANAS } from '@/shared/encabezados';

export default function Loading() {
  return (
    <CargaPagina {...EMAIL_CAMPANAS} accion>
      <TableSkeleton rows={8} />
    </CargaPagina>
  );
}
