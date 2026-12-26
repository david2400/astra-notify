/** @format */

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { HiOutlineArrowUpTray, HiOutlineMagnifyingGlass, HiOutlinePencilSquare, HiOutlinePlus, HiOutlineTrash, HiOutlineUserGroup } from 'react-icons/hi2';
import { Buttons } from '@repo/ui/buttons/scenes';
import { Modal } from '@repo/ui/modals/scenes';
import {
  actualizarContactoServerAction,
  agregarAListaServerAction,
  buscarContactosServerAction,
  crearContactoServerAction,
  eliminarContactoServerAction,
  obtenerContactoServerAction,
  quitarDeListaServerAction,
} from '@/app/[locale]/(protected)/administre/audiencias/actions';
import { Estado } from '@/components/estado';
import { EncabezadoPagina } from '@/components/layout/encabezado-pagina';
import { useRouter } from '@/shared/i18n/routing';
import { useCargaConIniciales } from '@/shared/hooks/use-carga-con-iniciales';
import type { IContacto, IGuardarContacto, ILista, IPagina } from '@/server/domains/administre/audiencias/types';
import { confirmar, ejecutarAccion } from '../../email/shared/utils/feedback';
import { CONTACTOS_POR_PAGINA as TAM } from '../utils/paginas';
import { FormContacto } from './form-contacto';
import { ImportarContactos } from './importar-contactos';

const claseInput = 'h-9 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30';

interface Props {
  listas: ILista[];
  listaInicial?: number;
  /** Primera página de `listaInicial` (o de todos); null si el servidor no pudo leerla. */
  contactosIniciales: IPagina<IContacto> | null;
}

export function ContactosManager({ listas, listaInicial, contactosIniciales }: Props) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [lista, setLista] = useState<number | undefined>(listaInicial);
  const [suscrito, setSuscrito] = useState<'' | 'si' | 'no'>('');
  const [pagina, setPagina] = useState(0);
  const [datos, setDatos] = useState(contactosIniciales);
  const [error, setError] = useState<string | null>(null);
  const [marcados, setMarcados] = useState<Set<number>>(new Set());
  const [editando, setEditando] = useState<IContacto | 'nuevo' | null>(null);
  const [importando, setImportando] = useState(false);
  const consulta = useRef(0);

  useEffect(() => {
    const t = setTimeout(() => setBusqueda(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);
  useEffect(() => setPagina(0), [busqueda, lista, suscrito]);

  const cargar = useCallback(async () => {
    const n = ++consulta.current;
    const r = await buscarContactosServerAction({
      q: busqueda || undefined,
      lista_id: lista,
      suscrito_email: suscrito === '' ? undefined : suscrito === 'si',
      page: pagina,
      size: TAM,
    });
    if (n !== consulta.current) return;
    if (r.success) {
      setDatos(r.data);
      setError(null);
    } else setError(r.error);
  }, [busqueda, lista, suscrito, pagina]);

  /** Los conteos de las listas vienen con la página; refrescarla también descarta lo guardado de otras pantallas. */
  const recargarListas = () => router.refresh();

  useCargaConIniciales(cargar, contactosIniciales);
  useEffect(() => setMarcados(new Set()), [datos]);

  const abrir = async (c: IContacto) => {
    // el detalle trae las listas del contacto
    const r = await obtenerContactoServerAction(c.id);
    setEditando(r.success ? r.data : c);
  };

  const guardar = async (p: IGuardarContacto) => {
    const nuevo = editando === 'nuevo';
    const r = await ejecutarAccion(
      () => (nuevo ? crearContactoServerAction(p) : actualizarContactoServerAction((editando as IContacto).id, p)),
      { exito: nuevo ? 'Contacto creado' : 'Contacto actualizado', error: 'No se pudo guardar el contacto.' },
    );
    if (!r) return false;
    setEditando(null);
    void cargar();
    recargarListas();
    return true;
  };

  const eliminar = async (c: IContacto) => {
    if (!(await confirmar(`¿Borrar a ${c.email ?? c.telefono}?`, 'Se borran sus datos y sus listas. Si se había dado de baja, la supresión se conserva para no volver a escribirle.', 'Sí, borrar'))) return;
    const r = await ejecutarAccion(() => eliminarContactoServerAction(c.id), { exito: 'Contacto borrado', error: 'No se pudo borrar.' });
    if (r !== null) {
      void cargar();
      recargarListas();
    }
  };

  const enLote = async (accion: 'agregar' | 'quitar') => {
    const { default: Swal } = await import('sweetalert2');
    const opciones = Object.fromEntries(listas.map((l) => [String(l.id), l.nombre]));
    const r = await Swal.fire({
      title: accion === 'agregar' ? `Agregar ${marcados.size} a la lista` : `Quitar ${marcados.size} de la lista`,
      input: 'select',
      inputOptions: opciones,
      inputValue: lista ? String(lista) : undefined,
      inputPlaceholder: 'Elige la lista',
      showCancelButton: true,
      confirmButtonText: accion === 'agregar' ? 'Agregar' : 'Quitar',
      cancelButtonText: 'Cancelar',
      inputValidator: (v) => (v ? null : 'Elige una lista'),
    });
    if (!r.isConfirmed) return;
    const id = Number(r.value);
    const ok = await ejecutarAccion<unknown>(() => (accion === 'agregar' ? agregarAListaServerAction(id, [...marcados]) : quitarDeListaServerAction(id, [...marcados])), {
      exito: accion === 'agregar' ? 'Agregados a la lista' : 'Quitados de la lista',
      error: 'No se pudo actualizar la lista.',
    });
    if (ok) {
      void cargar();
      recargarListas();
    }
  };

  const contactos = datos?.contenido ?? [];
  const total = datos?.total ?? 0;
  const paginas = Math.max(1, Math.ceil(total / TAM));
  const todos = contactos.length > 0 && contactos.every((c) => marcados.has(c.id));

  return (
    <section className='space-y-4'>
      <EncabezadoPagina
        title='Contactos'
        description='Personas con los datos que usan las plantillas para personalizar. Agrúpalas en listas para enviarles campañas.'
        actions={
          <>
            <Buttons type='button' size='sm' variant='outline' leftIcon={<HiOutlineArrowUpTray className='h-4 w-4' aria-hidden='true' />} onClick={() => setImportando(true)}>
              Importar CSV
            </Buttons>
            <Buttons type='button' size='sm' leftIcon={<HiOutlinePlus className='h-4 w-4' aria-hidden='true' />} onClick={() => setEditando('nuevo')}>
              Nuevo contacto
            </Buttons>
          </>
        }
      />
      <div className='flex flex-wrap items-end justify-between gap-3'>
        <div className='flex flex-wrap items-end gap-2'>
          <div className='relative w-full sm:w-auto'>
            <HiOutlineMagnifyingGlass className='pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
            <input type='search' aria-label='Buscar contactos' placeholder='Email, nombre, documento o teléfono' value={q} onChange={(e) => setQ(e.target.value)} className={`${claseInput} w-full pl-8 sm:w-72`} />
          </div>
          <select aria-label='Lista' className={claseInput} value={lista ?? ''} onChange={(e) => setLista(e.target.value ? Number(e.target.value) : undefined)}>
            <option value=''>Todas las listas</option>
            {listas.map((l) => (
              <option key={l.id} value={l.id}>
                {l.nombre} ({l.contactos})
              </option>
            ))}
          </select>
          <select aria-label='Suscripción' className={claseInput} value={suscrito} onChange={(e) => setSuscrito(e.target.value as '' | 'si' | 'no')}>
            <option value=''>Suscritos y bajas</option>
            <option value='si'>Suscritos a email</option>
            <option value='no'>Dados de baja de email</option>
          </select>
        </div>
      </div>

      <div className='flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground'>
        <span>{total.toLocaleString('es-CO')} contacto(s)</span>
        {marcados.size ? (
          <span className='flex items-center gap-2'>
            {marcados.size} seleccionado(s)
            <Buttons type='button' size='sm' variant='outline' onClick={() => void enLote('agregar')} disabled={!listas.length}>
              <HiOutlineUserGroup className='h-4 w-4' /> Agregar a lista
            </Buttons>
            <Buttons type='button' size='sm' variant='outline' onClick={() => void enLote('quitar')} disabled={!listas.length}>
              Quitar de lista
            </Buttons>
          </span>
        ) : null}
      </div>
      {error ? <p className='rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive'>{error}</p> : null}

      <div className='relative overflow-x-auto rounded-lg border border-border bg-card'>
        <table className='w-full min-w-[900px] text-sm'>
          <thead className='bg-muted/40 text-left text-xs text-muted-foreground'>
            <tr>
              <th className='w-10 px-3 py-2'>
                <input
                  type='checkbox'
                  aria-label='Seleccionar todos'
                  className='h-4 w-4 accent-primary'
                  checked={todos}
                  onChange={() => setMarcados(todos ? new Set() : new Set(contactos.map((c) => c.id)))}
                />
              </th>
              <th className='px-3 py-2'>Contacto</th>
              <th className='px-3 py-2'>Teléfono</th>
              <th className='px-3 py-2'>Atributos</th>
              <th className='px-3 py-2'>Email</th>
              <th className='px-3 py-2'>Origen</th>
              <th className='px-3 py-2 text-right'>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {datos === null ? (
              <tr>
                <td colSpan={7} className='px-3 py-6 text-center text-muted-foreground'>
                  Cargando…
                </td>
              </tr>
            ) : !contactos.length ? (
              <tr>
                <td colSpan={7} className='px-3 py-8 text-center text-muted-foreground'>
                  {busqueda || lista || suscrito ? 'No hay contactos con este filtro.' : 'Aún no hay contactos: créalos o importa un CSV.'}
                </td>
              </tr>
            ) : (
              contactos.map((c) => (
                <tr key={c.id} className='border-t border-border/70 align-top'>
                  <td className='px-3 py-2.5'>
                    <input
                      type='checkbox'
                      aria-label={`Seleccionar ${c.email ?? c.telefono}`}
                      className='h-4 w-4 accent-primary'
                      checked={marcados.has(c.id)}
                      onChange={() =>
                        setMarcados((s) => {
                          const n = new Set(s);
                          if (n.has(c.id)) n.delete(c.id);
                          else n.add(c.id);
                          return n;
                        })
                      }
                    />
                  </td>
                  <td className='px-3 py-2.5'>
                    <p className='font-medium text-foreground'>{[c.nombre, c.apellido].filter(Boolean).join(' ') || '—'}</p>
                    <p className='text-xs text-muted-foreground'>{c.email ?? 'Sin email'}</p>
                    {c.documento ? <p className='text-xs text-muted-foreground'>Doc. {c.documento}</p> : null}
                  </td>
                  <td className='px-3 py-2.5 tabular-nums text-muted-foreground'>{c.telefono ?? '—'}</td>
                  <td className='max-w-[260px] px-3 py-2.5'>
                    <div className='flex flex-wrap gap-1'>
                      {Object.entries(c.atributos ?? {})
                        .slice(0, 4)
                        .map(([k, v]) => (
                          <span key={k} className='rounded bg-muted px-1.5 py-0.5 text-[11px]' title={`${k}: ${v}`}>
                            <span className='font-mono text-muted-foreground'>{k}</span> {v.length > 18 ? `${v.slice(0, 17)}…` : v}
                          </span>
                        ))}
                      {Object.keys(c.atributos ?? {}).length > 4 ? <span className='text-[11px] text-muted-foreground'>+{Object.keys(c.atributos).length - 4}</span> : null}
                    </div>
                  </td>
                  <td className='px-3 py-2.5'>
                    <Estado tono={c.suscrito_email ? 'exito' : 'neutro'}>{c.suscrito_email ? 'Suscrito' : 'Baja'}</Estado>
                  </td>
                  <td className='px-3 py-2.5 text-xs text-muted-foreground'>{c.origen === 'IMPORTACION' ? 'Importado' : c.origen === 'API' ? 'API' : 'Manual'}</td>
                  <td className='px-3 py-2.5'>
                    <div className='flex justify-end gap-1'>
                      <Buttons type='button' size='sm' variant='ghost' title='Editar' onClick={() => void abrir(c)}>
                        <HiOutlinePencilSquare className='h-4 w-4' />
                      </Buttons>
                      <Buttons type='button' size='sm' variant='ghost' title='Borrar' className='text-destructive' onClick={() => void eliminar(c)}>
                        <HiOutlineTrash className='h-4 w-4' />
                      </Buttons>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {paginas > 1 ? (
        <div className='flex items-center justify-end gap-2 text-sm'>
          <Buttons type='button' size='sm' variant='outline' disabled={pagina === 0} onClick={() => setPagina((p) => p - 1)}>
            Anterior
          </Buttons>
          <span className='text-muted-foreground'>
            Página {pagina + 1} de {paginas}
          </span>
          <Buttons type='button' size='sm' variant='outline' disabled={pagina + 1 >= paginas} onClick={() => setPagina((p) => p + 1)}>
            Siguiente
          </Buttons>
        </div>
      ) : null}

      <Modal size='lg' title={editando === 'nuevo' ? 'Nuevo contacto' : 'Editar contacto'} open={editando !== null} onOpenChange={(o) => !o && setEditando(null)} hideDefaultFooter>
        {editando !== null ? (
          <FormContacto key={editando === 'nuevo' ? 'nuevo' : editando.id} contacto={editando === 'nuevo' ? null : editando} listas={listas} onGuardar={guardar} onCancelar={() => setEditando(null)} />
        ) : null}
      </Modal>
      <Modal size='xl' title='Importar contactos' open={importando} onOpenChange={setImportando} hideDefaultFooter>
        {importando ? (
          <ImportarContactos
            listas={listas}
            onTerminado={() => {
              void cargar();
              recargarListas();
            }}
          />
        ) : null}
      </Modal>
    </section>
  );
}
