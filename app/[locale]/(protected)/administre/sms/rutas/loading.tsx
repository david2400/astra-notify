import { CargaPagina } from '@/components/feedback/carga-pagina';
import { TableSkeleton } from '@/components/feedback/table-skeleton';
import { SMS_RUTAS } from '@/shared/encabezados';

export default function Loading() {
  return (
    <CargaPagina {...SMS_RUTAS} accion>
      <TableSkeleton filters={1} />
    </CargaPagina>
  );
}
