/** @format */

'use client';

import { useState } from 'react';
import { Buttons } from '@repo/ui/buttons/scenes';
import { Link, useRouter } from '@/shared/i18n/routing';
import {
  cancelarCampanaServerAction,
  desprogramarCampanaServerAction,
  eliminarCampanaServerAction,
  programarCampanaServerAction,
  validarCampanaServerAction,
} from '@/app/[locale]/(protected)/administre/email/campanas/actions';
import type { ICampana } from '@/server/domains/administre/campanas/types';
import type { ActionResult } from '@/server/lib/types/action.type';
import { confirmar, ejecutarAccion } from '../../shared/utils/feedback';

/** Acciones de una campaña en el listado: solo las que permite su estado. */
export function AccionesCampana({ campana: c }: { campana: ICampana }) {
  const router = useRouter();
  const [procesando, setProcesando] = useState<string | null>(null);
  const borrador = c.estado === 'BORRADOR';
  const programada = c.estado === 'PROGRAMADA';

  const ejecutar = async <T,>(clave: string, fn: () => Promise<ActionResult<T>>, exito: string) => {
    setProcesando(clave);
    await ejecutarAccion(fn, { exito, error: 'No se pudo completar.' });
    setProcesando(null);
    // También si falló: el estado pudo cambiar mientras tanto.
    router.refresh();
  };

  const enviar = async () => {
    setProcesando('enviar');
    const v = await ejecutarAccion(() => validarCampanaServerAction(c.id), { error: 'No se pudo revisar la campaña.' });
    setProcesando(null);
    if (!v) return;
    if (!v.ok) {
      if (await confirmar('Todavía no se puede enviar', v.problemas.join(' · '), 'Abrir la campaña')) router.push(`/administre/email/campanas/${c.id}`);
      return;
    }
    const n = v.audiencia.enviables;
    const texto = [`"${c.nombre}" sale en unos segundos y ya no se puede detener.`, ...v.advertencias].join(' · ');
    if (!(await confirmar(`¿Enviar ahora a ${n.toLocaleString('es-CO')} ${n === 1 ? 'contacto' : 'contactos'}?`, texto, 'Sí, enviar'))) return;
    await ejecutar('enviar', () => programarCampanaServerAction(c.id, null), 'Campaña en camino: se envía en unos segundos');
  };

  const cancelar = async () => {
    if (!(await confirmar(`¿Anular la campaña "${c.nombre}"?`, 'No se enviará y no podrá volver a borrador.', 'Sí, anular'))) return;
    await ejecutar('cancelar', () => cancelarCampanaServerAction(c.id), 'Campaña cancelada');
  };

  const borrar = async () => {
    if (!(await confirmar(`¿Borrar la campaña "${c.nombre}"?`, undefined, 'Sí, borrar'))) return;
    await ejecutar('borrar', () => eliminarCampanaServerAction(c.id), 'Campaña borrada');
  };

  const boton = (clave: string, texto: string, onClick: () => Promise<void>, variante?: 'outline' | 'ghost', clase?: string) => (
    <Buttons
      type='button'
      size='sm'
      variant={variante}
      className={clase}
      aria-label={`${texto}: ${c.nombre}`}
      loading={procesando === clave}
      disabled={procesando !== null}
      onClick={() => void onClick()}>
      {texto}
    </Buttons>
  );

  return (
    <div className='flex flex-wrap items-center gap-1.5'>
      {borrador ? boton('enviar', 'Enviar', enviar) : null}
      {programada
        ? boton('desprogramar', 'Desprogramar', () => ejecutar('desprogramar', () => desprogramarCampanaServerAction(c.id), 'Vuelve a borrador'), 'outline')
        : null}
      <Buttons asChild size='sm' variant='outline'>
        <Link href={`/administre/email/campanas/${c.id}`} aria-label={`${borrador ? 'Abrir' : 'Ver'}: ${c.nombre}`}>
          {borrador ? 'Abrir' : 'Ver'}
        </Link>
      </Buttons>
      {borrador || programada ? boton('cancelar', 'Anular', cancelar, 'ghost', 'text-destructive') : null}
      {borrador || c.estado === 'CANCELADA' ? boton('borrar', 'Borrar', borrar, 'ghost', 'text-destructive') : null}
    </div>
  );
}
