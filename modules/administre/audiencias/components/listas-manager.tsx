/** @format */

'use client';

import { useState } from 'react';
import { HiOutlinePencilSquare, HiOutlinePlus, HiOutlineTrash, HiOutlineUsers } from 'react-icons/hi2';
import { Buttons } from '@repo/ui/buttons/scenes';
import { Link } from '@/shared/i18n/routing';
import { actualizarListaServerAction, crearListaServerAction, eliminarListaServerAction, listasServerAction } from '@/app/[locale]/(protected)/administre/audiencias/actions';
import type { ILista } from '@/server/domains/administre/audiencias/types';
import { confirmar, ejecutarAccion } from '../../email/shared/utils/feedback';

/** Listas de contactos: una campaña se envía a una o varias listas (sin repetir contactos). */
export function ListasManager({ inicial }: { inicial: ILista[] }) {
  const [listas, setListas] = useState(inicial);

  const recargar = async () => {
    const r = await listasServerAction();
    if (r.success) setListas(r.data);
  };

  const editar = async (l?: ILista) => {
    const { default: Swal } = await import('sweetalert2');
    const r = await Swal.fire({
      title: l ? 'Editar lista' : 'Nueva lista',
      html:
        '<input id="sw-nombre" class="swal2-input" maxlength="120" placeholder="Nombre">' +
        '<textarea id="sw-desc" class="swal2-textarea" maxlength="300" placeholder="Descripción (opcional)"></textarea>',
      didOpen: () => {
        (document.getElementById('sw-nombre') as HTMLInputElement).value = l?.nombre ?? '';
        (document.getElementById('sw-desc') as HTMLTextAreaElement).value = l?.descripcion ?? '';
      },
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Guardar',
      cancelButtonText: 'Cancelar',
      preConfirm: () => {
        const nombre = (document.getElementById('sw-nombre') as HTMLInputElement).value.trim();
        if (!nombre) {
          Swal.showValidationMessage('El nombre es obligatorio');
          return false;
        }
        return { nombre, descripcion: (document.getElementById('sw-desc') as HTMLTextAreaElement).value.trim() || null };
      },
    });
    if (!r.isConfirmed || !r.value) return;
    const v = r.value as { nombre: string; descripcion: string | null };
    const ok = await ejecutarAccion(() => (l ? actualizarListaServerAction(l.id, v.nombre, v.descripcion) : crearListaServerAction(v.nombre, v.descripcion)), {
      exito: l ? 'Lista actualizada' : 'Lista creada',
      error: 'No se pudo guardar la lista.',
    });
    if (ok) void recargar();
  };

  const eliminar = async (l: ILista) => {
    if (!(await confirmar(`¿Borrar la lista "${l.nombre}"?`, 'Los contactos no se borran, solo dejan de estar en esta lista. Las campañas ya enviadas no cambian.', 'Sí, borrar'))) return;
    const ok = await ejecutarAccion(() => eliminarListaServerAction(l.id), { exito: 'Lista borrada', error: 'No se pudo borrar.' });
    if (ok !== null) void recargar();
  };

  return (
    <section className='space-y-4'>
      <div className='flex justify-end'>
        <Buttons type='button' onClick={() => void editar()}>
          <HiOutlinePlus className='h-4 w-4' /> Nueva lista
        </Buttons>
      </div>
      {!listas.length ? (
        <div className='rounded-lg border border-dashed border-border bg-muted/30 p-8 text-center text-sm text-muted-foreground'>
          Crea listas (p. ej. «Afiliados Cali», «Boletín mensual») y agrega contactos desde Contactos o al importar un CSV.
        </div>
      ) : (
        <div className='grid gap-3 sm:grid-cols-2 xl:grid-cols-3'>
          {listas.map((l) => (
            <article key={l.id} className='flex flex-col justify-between gap-3 rounded-lg border border-border bg-card shadow-[var(--shadow-xs)] p-4'>
              <div className='space-y-1'>
                <h3 className='font-semibold'>{l.nombre}</h3>
                {l.descripcion ? <p className='text-sm text-muted-foreground'>{l.descripcion}</p> : null}
                <p className='flex items-center gap-1.5 text-sm'>
                  <HiOutlineUsers className='h-4 w-4 text-muted-foreground' />
                  <strong className='tabular-nums'>{l.contactos.toLocaleString('es-CO')}</strong> contacto(s)
                </p>
              </div>
              <div className='flex flex-wrap gap-2'>
                <Link href={`/administre/audiencias/contactos?lista=${l.id}`} className='rounded-md border border-border px-2.5 py-1.5 text-sm font-medium hover:bg-muted'>
                  Ver contactos
                </Link>
                <Buttons type='button' size='sm' variant='ghost' onClick={() => void editar(l)}>
                  <HiOutlinePencilSquare className='h-4 w-4' /> Editar
                </Buttons>
                <Buttons type='button' size='sm' variant='ghost' className='text-destructive' onClick={() => void eliminar(l)}>
                  <HiOutlineTrash className='h-4 w-4' /> Borrar
                </Buttons>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
