/** @format */

import { HiOutlineExclamationTriangle } from 'react-icons/hi2';
import { Link } from '@/shared/i18n/routing';
import type { Alerta } from '@/shared/alerta';

/** Aviso con los problemas de configuración y el enlace a la página donde se corrige cada uno. */
export function AlertasConfiguracion({ alertas }: { alertas: Alerta[] }) {
  if (!alertas.length) return null;
  return (
    <section aria-label='Revisa la configuración' className='rounded-lg border border-warning/50 bg-warning/10 px-4 py-3'>
      <p className='flex items-center gap-2 text-sm font-semibold text-foreground'>
        <HiOutlineExclamationTriangle className='h-4 w-4' aria-hidden='true' />
        Revisa la configuración
      </p>
      <ul className='mt-1.5 space-y-1 text-sm'>
        {alertas.map((a) => (
          <li key={a.texto} className='flex flex-wrap gap-x-2'>
            <span className='text-foreground'>{a.texto}</span>
            <Link href={a.href} className='font-medium text-primary underline-offset-4 hover:underline'>
              Revisar
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
