/** @format */

'use client';

import { useState } from 'react';
import { HiOutlinePlus, HiOutlineTrash } from 'react-icons/hi2';
import { Buttons } from '@repo/ui/buttons/scenes';
import type { IContacto, IGuardarContacto, ILista } from '@/server/domains/administre/audiencias/types';

const claseInput =
  'h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30';
const ATRIBUTO = /^[a-zA-Z][a-zA-Z0-9_]{0,49}$/;
const RESERVADOS = ['email', 'telefono', 'nombre', 'apellido', 'documento', 'url_baja', 'nombre_completo'];

/** Alta o edición de un contacto: datos, suscripción, listas y atributos (variables {{atributo}} de las plantillas). */
export function FormContacto({
  contacto,
  listas,
  onGuardar,
  onCancelar,
}: {
  contacto?: IContacto | null;
  listas: ILista[];
  onGuardar: (p: IGuardarContacto) => Promise<boolean>;
  onCancelar: () => void;
}) {
  const [v, setV] = useState({
    email: contacto?.email ?? '',
    telefono: contacto?.telefono ?? '',
    nombre: contacto?.nombre ?? '',
    apellido: contacto?.apellido ?? '',
    documento: contacto?.documento ?? '',
    suscrito_email: contacto?.suscrito_email ?? true,
    suscrito_sms: contacto?.suscrito_sms ?? true,
  });
  const [enListas, setEnListas] = useState<Set<number>>(new Set(contacto?.listas ?? []));
  const [atributos, setAtributos] = useState<{ k: string; v: string }[]>(Object.entries(contacto?.atributos ?? {}).map(([k, x]) => ({ k, v: x })));
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (k: keyof typeof v) => (x: string | boolean) => setV((p) => ({ ...p, [k]: x }));

  const guardar = async () => {
    setError(null);
    if (!v.email.trim() && !v.telefono.trim()) return setError('Indica email o teléfono');
    const malos = atributos.filter((a) => a.k.trim() && (!ATRIBUTO.test(a.k.trim()) || RESERVADOS.includes(a.k.trim().toLowerCase())));
    if (malos.length) return setError(`Atributo no válido: ${malos[0]!.k} (letras, números y _; no use nombres de campos)`);
    const attrs: Record<string, string> = {};
    atributos.forEach((a) => a.k.trim() && a.v.trim() && (attrs[a.k.trim()] = a.v.trim()));
    setGuardando(true);
    const ok = await onGuardar({
      email: v.email.trim() || null,
      telefono: v.telefono.trim() || null,
      nombre: v.nombre.trim() || null,
      apellido: v.apellido.trim() || null,
      documento: v.documento.trim() || null,
      suscrito_email: v.suscrito_email,
      suscrito_sms: v.suscrito_sms,
      atributos: attrs,
      listas: [...enListas],
    });
    setGuardando(false);
    if (!ok) setError(null);
  };

  return (
    <div className='space-y-4'>
      <div className='grid gap-3 sm:grid-cols-2'>
        {(
          [
            ['email', 'Email', 'ana@empresa.com'],
            ['telefono', 'Teléfono', '300 123 4567'],
            ['nombre', 'Nombre', ''],
            ['apellido', 'Apellido', ''],
            ['documento', 'Documento', ''],
          ] as const
        ).map(([k, etiqueta, ph]) => (
          <label key={k} className='space-y-1 text-sm font-medium'>
            {etiqueta}
            <input className={claseInput} value={v[k]} placeholder={ph} onChange={(e) => set(k)(e.target.value)} />
          </label>
        ))}
      </div>
      <div className='flex flex-wrap gap-4 text-sm'>
        <label className='flex items-center gap-2'>
          <input type='checkbox' className='h-4 w-4 accent-primary' checked={v.suscrito_email} onChange={(e) => set('suscrito_email')(e.target.checked)} />
          Recibe campañas por email
        </label>
        <label className='flex items-center gap-2'>
          <input type='checkbox' className='h-4 w-4 accent-primary' checked={v.suscrito_sms} onChange={(e) => set('suscrito_sms')(e.target.checked)} />
          Recibe campañas por SMS
        </label>
      </div>
      {contacto && !contacto.suscrito_email && v.suscrito_email ? (
        <p className='rounded-lg bg-amber-500/10 p-2 text-xs text-amber-800 dark:text-amber-200'>
          Este contacto se había dado de baja. Vuelve a suscribirlo solo si te lo pidió: si además está en Bajas y supresiones, tampoco recibirá campañas
          hasta que lo quites de allí.
        </p>
      ) : null}
      <fieldset className='space-y-2'>
        <legend className='text-sm font-medium'>Listas</legend>
        {listas.length ? (
          <div className='flex flex-wrap gap-2'>
            {listas.map((l) => (
              <label key={l.id} className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs ${enListas.has(l.id) ? 'border-primary bg-primary/10 text-primary' : 'border-border'}`}>
                <input
                  type='checkbox'
                  className='sr-only'
                  checked={enListas.has(l.id)}
                  onChange={() =>
                    setEnListas((s) => {
                      const n = new Set(s);
                      if (n.has(l.id)) n.delete(l.id);
                      else n.add(l.id);
                      return n;
                    })
                  }
                />
                {l.nombre}
              </label>
            ))}
          </div>
        ) : (
          <p className='text-xs text-muted-foreground'>Aún no hay listas.</p>
        )}
      </fieldset>
      <fieldset className='space-y-2'>
        <legend className='text-sm font-medium'>Atributos</legend>
        <p className='text-xs text-muted-foreground'>Datos para personalizar los correos: un atributo <code>ciudad</code> se usa como {'{{ciudad}}'} en la plantilla.</p>
        {atributos.map((a, i) => (
          <div key={i} className='flex gap-2'>
            <input className={`${claseInput} font-mono`} placeholder='atributo' value={a.k} onChange={(e) => setAtributos((l) => l.map((x, j) => (j === i ? { ...x, k: e.target.value } : x)))} />
            <input className={claseInput} placeholder='valor' value={a.v} onChange={(e) => setAtributos((l) => l.map((x, j) => (j === i ? { ...x, v: e.target.value } : x)))} />
            <button type='button' aria-label='Quitar atributo' onClick={() => setAtributos((l) => l.filter((_, j) => j !== i))} className='rounded-md px-2 text-muted-foreground hover:bg-muted'>
              <HiOutlineTrash className='h-4 w-4' />
            </button>
          </div>
        ))}
        <button type='button' onClick={() => setAtributos((l) => [...l, { k: '', v: '' }])} className='inline-flex items-center gap-1 text-xs font-medium text-primary'>
          <HiOutlinePlus className='h-3.5 w-3.5' /> Agregar atributo
        </button>
      </fieldset>
      {error ? <p className='text-sm text-destructive'>{error}</p> : null}
      <div className='flex justify-end gap-2 border-t border-border pt-3'>
        <Buttons type='button' variant='outline' onClick={onCancelar}>
          Cancelar
        </Buttons>
        <Buttons type='button' loading={guardando} onClick={() => void guardar()}>
          Guardar
        </Buttons>
      </div>
    </div>
  );
}
