import { CargaPagina } from '@/components/feedback/carga-pagina';
import { TableSkeleton } from '@/components/feedback/table-skeleton';
import { SMS_PROVEEDORES } from '@/shared/encabezados';

export default function Loading() {
  return (
    <CargaPagina {...SMS_PROVEEDORES} accion>
      <TableSkeleton />
    </CargaPagina>
  );
}
