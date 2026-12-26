/** @format */

import { alertasEmail } from '@/modules/administre/email/resumen';
import { alertasSms } from '@/modules/administre/sms/resumen';
import { getCuentasEmail } from '@/server/domains/administre/email/cuentas';
import { getProveedoresEmail } from '@/server/domains/administre/email/proveedores';
import { getRutasEmail } from '@/server/domains/administre/email/rutas';
import { getCuentas } from '@/server/domains/administre/sms/cuentas';
import { getProveedores } from '@/server/domains/administre/sms/proveedores';
import { getRutas } from '@/server/domains/administre/sms/rutas';
import type { Alerta } from '@/shared/alerta';
import { Link } from '@/shared/i18n/routing';

const VISIBLES = 5;

/** Configuración que haría fallar envíos. El detalle completo está en el resumen de cada canal. */
export async function RequiereAtencion() {
  const [pe, ce, re, ps, cs, rs] = await Promise.allSettled([getProveedoresEmail(), getCuentasEmail(), getRutasEmail(), getProveedores(), getCuentas(), getRutas()]);
  const valor = <T,>(r: PromiseSettledResult<T>) => (r.status === 'fulfilled' ? r.value : null);
  const canales = [
    {
      nombre: 'Email',
      href: '/administre/email',
      completo: [pe, ce, re].every((r) => r.status === 'fulfilled'),
      alertas: alertasEmail({ proveedores: valor(pe), cuentas: valor(ce), rutas: valor(re) }),
    },
    {
      nombre: 'SMS',
      href: '/administre/sms',
      completo: [ps, cs, rs].every((r) => r.status === 'fulfilled'),
      alertas: alertasSms({ proveedores: valor(ps), cuentas: valor(cs), rutas: valor(rs) }),
    },
  ];
  const alertas: (Alerta & { canal: string })[] = canales.flatMap((c) => [
    ...(c.completo ? [] : [{ texto: 'No se pudo leer parte de la configuración.', href: c.href, canal: c.nombre }]),
    ...c.alertas.map((a) => ({ ...a, canal: c.nombre })),
  ]);

  return (
    <section aria-labelledby='requiere-atencion' className='overflow-hidden rounded-lg border border-border bg-card'>
      <div className='flex items-center justify-between gap-4 border-b border-border px-4 py-3'>
        <h2 id='requiere-atencion' className='text-sm font-semibold text-foreground'>
          Requiere atención
        </h2>
        {alertas.length ? <span className='text-sm tabular-nums text-muted-foreground'>{alertas.length}</span> : null}
      </div>
      {alertas.length ? (
        <ul className='divide-y divide-border'>
          {alertas.slice(0, VISIBLES).map((a) => (
            <li key={`${a.canal}-${a.texto}`} className='px-4 py-3 text-sm'>
              <p className='text-xs text-muted-foreground'>{a.canal}</p>
              <p className='mt-0.5 text-foreground'>{a.texto}</p>
              <Link href={a.href} className='mt-1 inline-block font-medium text-primary underline-offset-4 hover:underline'>
                Revisar
              </Link>
            </li>
          ))}
          {alertas.length > VISIBLES ? (
            <li className='flex gap-4 px-4 py-3 text-sm text-muted-foreground'>
              <span>Y {alertas.length - VISIBLES} más:</span>
              {canales
                .filter((c) => c.alertas.length)
                .map((c) => (
                  <Link key={c.href} href={c.href} className='font-medium text-primary underline-offset-4 hover:underline'>
                    {c.nombre}
                  </Link>
                ))}
            </li>
          ) : null}
        </ul>
      ) : (
        <p className='px-4 py-6 text-sm text-muted-foreground'>La configuración de los dos canales está completa.</p>
      )}
    </section>
  );
}
