/** @format */

import { EstadoEnvioBadge } from '@/modules/administre/email/shared';
import { buscarEnviosEmail } from '@/server/domains/administre/email/envios';
import { buscarEnviosSms } from '@/server/domains/notificaciones/sms';
import { Link } from '@/shared/i18n/routing';
import { horaCorta, momento } from '../utils/fechas';

const FILAS = 8;

interface Fila {
  id: string;
  canal: 'SMS' | 'Correo';
  t: number;
  destino: string;
  contenido: string;
  proveedor: string | null;
  estado: string;
}

/** Los envíos más recientes de los dos canales, mezclados por fecha. */
export async function UltimosEnvios() {
  const [sms, correo] = await Promise.allSettled([buscarEnviosSms({ size: FILAS }), buscarEnviosEmail({ size: FILAS })]);
  const filas: Fila[] = [
    ...(sms.status === 'fulfilled'
      ? sms.value.content.map((e): Fila => ({ id: e.envio_id, canal: 'SMS', t: momento('SMS', e.fecha_creacion), destino: e.destino, contenido: e.mensaje, proveedor: e.proveedor_final ?? null, estado: e.estado }))
      : []),
    ...(correo.status === 'fulfilled'
      ? correo.value.content.map((e): Fila => ({ id: e.envio_id, canal: 'Correo', t: momento('Correo', e.created_at), destino: e.destino_principal, contenido: e.asunto ?? e.plantilla ?? '', proveedor: e.proveedor ?? null, estado: e.estado }))
      : []),
  ]
    .sort((a, b) => b.t - a.t)
    .slice(0, FILAS);
  const caidos = [sms.status === 'rejected' ? 'SMS' : null, correo.status === 'rejected' ? 'correo' : null].filter(Boolean);

  return (
    <section aria-labelledby='ultimos-envios' className='overflow-hidden rounded-lg border border-border bg-card'>
      <div className='flex items-center justify-between gap-4 border-b border-border px-4 py-3'>
        <h2 id='ultimos-envios' className='text-sm font-semibold text-foreground'>
          Últimos envíos
        </h2>
        <Link href='/notificaciones/envios' className='text-sm font-medium text-primary underline-offset-4 hover:underline'>
          Ver historial
        </Link>
      </div>
      {caidos.length ? (
        <p role='status' className='border-b border-border bg-warning/10 px-4 py-2.5 text-sm text-foreground'>
          No se pudo leer el historial de {caidos.join(' ni el de ')}.
        </p>
      ) : null}
      {filas.length ? (
        <table className='block w-full text-sm md:table'>
          <thead className='hidden border-b border-border bg-muted/50 text-left text-xs text-muted-foreground md:table-header-group'>
            <tr>
              <th scope='col' className='px-4 py-2.5 font-medium'>Creado</th>
              <th scope='col' className='px-4 py-2.5 font-medium'>Canal</th>
              <th scope='col' className='px-4 py-2.5 font-medium'>Destino</th>
              <th scope='col' className='px-4 py-2.5 font-medium'>Contenido</th>
              <th scope='col' className='px-4 py-2.5 font-medium'>Proveedor</th>
              <th scope='col' className='px-4 py-2.5 font-medium'>Estado</th>
            </tr>
          </thead>
          <tbody className='block divide-y divide-border md:table-row-group'>
            {filas.map((f) => (
              <tr key={`${f.canal}-${f.id}`} className='grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 px-4 py-2.5 md:table-row md:p-0'>
                <td className='order-2 whitespace-nowrap text-right text-xs tabular-nums text-muted-foreground md:px-4 md:py-2.5 md:text-left'>{horaCorta(f.t)}</td>
                <td className='hidden md:table-cell md:px-4 md:py-2.5'>{f.canal}</td>
                <td className='order-1 max-w-52 truncate font-medium text-foreground md:px-4 md:py-2.5'>{f.destino}</td>
                <td className='order-3 truncate text-muted-foreground md:max-w-0 md:w-2/5 md:px-4 md:py-2.5'>{f.contenido}</td>
                <td className='hidden md:table-cell md:px-4 md:py-2.5'>{f.proveedor ?? '--'}</td>
                <td className='order-4 md:px-4 md:py-2.5'>
                  <EstadoEnvioBadge estado={f.estado} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : caidos.length < 2 ? (
        <p className='px-4 py-10 text-center text-sm text-muted-foreground'>Aún no hay envíos. Empieza con Enviar SMS o Enviar correo.</p>
      ) : null}
    </section>
  );
}
