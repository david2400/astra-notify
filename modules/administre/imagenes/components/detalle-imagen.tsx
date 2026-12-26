/** @format */

'use client';

import { useEffect, useMemo, useState } from 'react';
import { HiCheck, HiOutlineArchiveBox, HiOutlineClipboardDocument, HiOutlineExclamationTriangle, HiOutlineTrash, HiOutlineXMark } from 'react-icons/hi2';
import { Buttons } from '@repo/ui/buttons/scenes';
import { Link } from '@/shared/i18n/routing';
import {
  actualizarImagenServerAction,
  eliminarImagenServerAction,
  estadoImagenServerAction,
  usosImagenServerAction,
} from '@/app/[locale]/(protected)/administre/email/imagenes/actions';
import type { IImagen, IUsosImagen } from '@/server/domains/administre/imagenes/types';
import { confirmar, ejecutarAccion } from '../../email/shared/utils/feedback';
import { claseInput, CUADROS } from '../utils/estilos';
import { formatoBytes } from '../utils/optimizar';

const RUTA_USO: Record<string, (codigo: string) => string | null> = {
  PLANTILLA: (c) => `/administre/email/plantillas/${encodeURIComponent(c)}/versiones`,
  COMPONENTE: () => '/administre/email/marca',
  MARCA: () => '/administre/email/marca',
};

/** Datos, URL pública, usos y acciones de una imagen. */
export function DetalleImagen({
  img,
  carpetas,
  onCambio,
  onQuitada,
  onCerrar,
}: {
  img: IImagen;
  carpetas: string[];
  onCambio: (img: IImagen) => void;
  onQuitada: () => void;
  onCerrar: () => void;
}) {
  const [nombre, setNombre] = useState(img.nombre);
  const [alt, setAlt] = useState(img.alt ?? '');
  const [carpeta, setCarpeta] = useState(img.carpeta);
  const [etiquetas, setEtiquetas] = useState(img.etiquetas.join(', '));
  const [guardando, setGuardando] = useState(false);
  const [usos, setUsos] = useState<IUsosImagen | null>(null);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    let vivo = true;
    void usosImagenServerAction(img.id).then((r) => {
      if (vivo) setUsos(r.success ? r.data : { verificado: false, usos: [], mensaje: r.error });
    });
    return () => {
      vivo = false;
    };
  }, [img.id]);

  const cambios = nombre.trim() !== img.nombre || alt.trim() !== (img.alt ?? '') || carpeta.trim() !== img.carpeta || etiquetas !== img.etiquetas.join(', ');
  const etiquetasLista = useMemo(
    () =>
      etiquetas
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
    [etiquetas],
  );

  const guardar = async () => {
    if (!nombre.trim()) return;
    setGuardando(true);
    const r = await ejecutarAccion(() => actualizarImagenServerAction(img.id, { nombre: nombre.trim(), alt: alt.trim(), carpeta: carpeta.trim(), etiquetas: etiquetasLista }), {
      exito: 'Imagen actualizada',
      error: 'No se pudo guardar.',
    });
    setGuardando(false);
    if (r) onCambio(r);
  };

  const archivar = async () => {
    const archivar = img.estado === 'ACTIVA';
    const r = await ejecutarAccion(() => estadoImagenServerAction(img.id, archivar), {
      exito: archivar ? 'Imagen archivada' : 'Imagen restaurada',
      error: 'No se pudo cambiar el estado.',
    });
    if (r) onQuitada();
  };

  const eliminar = async () => {
    if (
      !(await confirmar(
        `¿Borrar "${img.nombre}"?`,
        'Se elimina de S3. Los correos YA ENVIADOS que la muestran la verán rota. Si dudas, archívala (oculta, pero su URL sigue funcionando).',
        'Sí, borrar',
      ))
    )
      return;
    const r = await ejecutarAccion(() => eliminarImagenServerAction(img.id), { exito: 'Imagen borrada', error: 'No se pudo borrar.' });
    if (r !== null) onQuitada();
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(img.url);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1500);
    } catch {
      // sin permiso de portapapeles: el usuario puede seleccionar el texto
    }
  };

  const enUso = usos?.verificado && usos.usos.length > 0;
  const idCarpetas = `carpetas-${img.id}`;

  return (
    <div className='space-y-4'>
      <div className='flex items-start justify-between gap-2'>
        <h3 className='min-w-0 truncate text-sm font-semibold' title={img.nombre}>
          {img.nombre}
        </h3>
        <button type='button' aria-label='Cerrar detalle' onClick={onCerrar} className='rounded p-1 text-muted-foreground hover:bg-muted'>
          <HiOutlineXMark className='h-4 w-4' />
        </button>
      </div>
      <a href={img.url} target='_blank' rel='noreferrer' className='flex h-44 items-center justify-center overflow-hidden rounded-lg border border-border' style={CUADROS} title='Abrir en otra pestaña'>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img.url} alt={img.alt ?? ''} className='max-h-full max-w-full object-contain' />
      </a>
      <dl className='grid grid-cols-2 gap-x-3 gap-y-1 text-xs'>
        <dt className='text-muted-foreground'>Dimensiones</dt>
        <dd>{img.ancho ? `${img.ancho} × ${img.alto} px` : '—'}</dd>
        <dt className='text-muted-foreground'>Peso</dt>
        <dd>
          {formatoBytes(img.bytes)} · {img.extension.toUpperCase()}
        </dd>
        <dt className='text-muted-foreground'>Subida</dt>
        <dd>
          {img.created_at ? new Date(img.created_at).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'America/Bogota' }) : '—'}
          {img.creado_por_nombre ? ` · ${img.creado_por_nombre}` : ''}
        </dd>
      </dl>
      {img.ancho && img.ancho < 600 && img.ancho > 0 ? (
        <p className='flex gap-1.5 rounded-lg bg-amber-500/10 p-2 text-[11px] text-amber-800 dark:text-amber-200'>
          <HiOutlineExclamationTriangle className='h-4 w-4 shrink-0' /> Menos de 600 px: a todo el ancho del correo se verá borrosa en pantallas retina.
        </p>
      ) : null}
      <div className='space-y-1'>
        <p className='text-xs font-medium'>URL pública</p>
        <div className='flex gap-1.5'>
          <input readOnly value={img.url} className={`${claseInput} font-mono text-[11px]`} onFocus={(e) => e.target.select()} aria-label='URL pública' />
          <Buttons type='button' size='sm' variant='outline' onClick={() => void copiar()} title='Copiar URL'>
            {copiado ? <HiCheck className='h-4 w-4' /> : <HiOutlineClipboardDocument className='h-4 w-4' />}
          </Buttons>
        </div>
      </div>

      <div className='space-y-2 border-t border-border pt-3'>
        <label className='block space-y-1 text-xs font-medium'>
          Nombre
          <input className={claseInput} value={nombre} maxLength={150} onChange={(e) => setNombre(e.target.value)} />
        </label>
        <label className='block space-y-1 text-xs font-medium'>
          Texto alternativo (alt)
          <input className={claseInput} value={alt} maxLength={255} placeholder='Describe la imagen' onChange={(e) => setAlt(e.target.value)} />
          <span className='block font-normal text-muted-foreground'>Se usa al insertarla en un correo; lo ven quienes bloquean imágenes.</span>
        </label>
        <label className='block space-y-1 text-xs font-medium'>
          Carpeta
          <input className={claseInput} value={carpeta} maxLength={80} list={idCarpetas} placeholder='Raíz' onChange={(e) => setCarpeta(e.target.value)} />
          <datalist id={idCarpetas}>
            {carpetas.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </label>
        <label className='block space-y-1 text-xs font-medium'>
          Etiquetas
          <input className={claseInput} value={etiquetas} placeholder='logo, navidad, banner' onChange={(e) => setEtiquetas(e.target.value)} />
          <span className='block font-normal text-muted-foreground'>Separadas por coma.</span>
        </label>
        <Buttons type='button' size='sm' className='w-full' disabled={!cambios || !nombre.trim()} loading={guardando} onClick={() => void guardar()}>
          Guardar cambios
        </Buttons>
      </div>

      <div className='space-y-1.5 border-t border-border pt-3'>
        <p className='text-xs font-medium'>Dónde se usa</p>
        {usos === null ? <p className='text-xs text-muted-foreground'>Consultando…</p> : null}
        {usos && !usos.verificado ? <p className='text-xs text-amber-700'>No se pudo verificar: {usos.mensaje}</p> : null}
        {usos?.verificado && !usos.usos.length ? <p className='text-xs text-muted-foreground'>En ninguna plantilla, componente ni en la marca.</p> : null}
        {enUso ? (
          <ul className='space-y-1 text-xs'>
            {usos!.usos.map((u) => {
              const href = RUTA_USO[u.tipo]?.(u.codigo);
              return (
                <li key={`${u.tipo}-${u.codigo}`} className='rounded-lg bg-muted/50 px-2 py-1.5'>
                  <span className='mr-1 text-[10px] font-semibold uppercase text-muted-foreground'>{u.tipo.toLowerCase()}</span>
                  {href ? (
                    <Link href={href} className='font-medium underline'>
                      {u.nombre || u.codigo}
                    </Link>
                  ) : (
                    <span className='font-medium'>{u.nombre || u.codigo}</span>
                  )}
                  {u.detalle ? <span className='block text-muted-foreground'>{u.detalle}</span> : null}
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>

      <div className='flex flex-wrap gap-2 border-t border-border pt-3'>
        <Buttons type='button' size='sm' variant='outline' onClick={() => void archivar()}>
          <HiOutlineArchiveBox className='h-4 w-4' /> {img.estado === 'ACTIVA' ? 'Archivar' : 'Restaurar'}
        </Buttons>
        <Buttons
          type='button'
          size='sm'
          variant='ghost'
          className='text-destructive hover:text-destructive/80'
          disabled={!usos || !usos.verificado || enUso}
          title={enUso ? 'Está en uso: quítala de esas plantillas o archívala' : !usos?.verificado ? 'No se pudo verificar el uso' : 'Borrar definitivamente'}
          onClick={() => void eliminar()}>
          <HiOutlineTrash className='h-4 w-4' /> Borrar
        </Buttons>
      </div>
    </div>
  );
}
