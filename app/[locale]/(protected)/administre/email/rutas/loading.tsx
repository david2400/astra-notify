import { CargaPagina } from '@/components/feedback/carga-pagina';
import { TableSkeleton } from '@/components/feedback/table-skeleton';
import { EMAIL_RUTAS } from '@/shared/encabezados';

export default function Loading() {
  return (
    <CargaPagina {...EMAIL_RUTAS} accion>
      <TableSkeleton filters={1} />
    </CargaPagina>
  );
}
