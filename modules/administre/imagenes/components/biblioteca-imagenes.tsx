/** @format */

'use client';

import { useCallback, useEffect, useRef, useState, type DragEvent } from 'react';
import {
  HiOutlineArrowPath,
  HiOutlineArrowUpTray,
  HiOutlineFolder,
  HiOutlineFolderOpen,
  HiOutlineMagnifyingGlass,
  HiOutlinePhoto,
  HiOutlineTag,
} from 'react-icons/hi2';
import { Buttons } from '@repo/ui/buttons/scenes';
import {
  buscarImagenesServerAction,
  carpetasImagenesServerAction,
  etiquetasImagenesServerAction,
  moverImagenesServerAction,
  subirImagenServerAction,
} from '@/app/[locale]/(protected)/administre/email/imagenes/actions';
import { EncabezadoPagina } from '@/components/layout/encabezado-pagina';
import { useCargaConIniciales } from '@/shared/hooks/use-carga-con-iniciales';
import type { EstadoImagen, IBibliotecaInicial, IConteo, IImagen } from '@/server/domains/administre/imagenes/types';
import { ejecutarAccion } from '../../email/shared/utils/feedback';
import { claseInput } from '../utils/estilos';
import { IMAGENES_POR_PAGINA } from '../utils/paginas';
import { formatoBytes, optimizarImagen } from '../utils/optimizar';
import { ColaSubidas, type EstadoCola, type ItemCola } from './cola-subidas';
import { DetalleImagen } from './detalle-imagen';
import { ItemFiltro } from './item-filtro';
import { TarjetaImagen } from './tarjeta-imagen';

/** Carpeta raíz en los filtros (el backend la normaliza a ""). */
const RAIZ = '/';
interface Props {
  /** administrar: página completa con detalle y acciones; seleccionar: elegir una imagen (modal o panel del editor). */
  modo: 'administrar' | 'seleccionar';
  onSeleccionar?: (imagen: IImagen) => void;
  /** Primera página traída por el servidor; sin ella la biblioteca la pide al abrirse. */
  inicial?: IBibliotecaInicial | null;
  /** Versión angosta para el panel lateral del editor. */
  compacto?: boolean;
  /** Permite arrastrar la imagen (al lienzo del editor); quien recibe marca el DataTransfer con su propio tipo. */
  onArrastrar?: (imagen: IImagen | null, dt?: DataTransfer) => void;
}

/**
 * Biblioteca de imágenes propias (S3 vía notificacion): subida múltiple con optimización en el navegador, carpetas,
 * etiquetas, búsqueda, detalle con URL pública, dónde se usa, archivar y borrar seguro.
 */
export function BibliotecaImagenes({ modo, inicial, onSeleccionar, compacto, onArrastrar }: Props) {
  const administrar = modo === 'administrar';
  const [q, setQ] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [carpeta, setCarpeta] = useState<string | undefined>(undefined);
  const [etiqueta, setEtiqueta] = useState<string | undefined>(undefined);
  const [estado, setEstado] = useState<EstadoImagen>('ACTIVA');
  const [lista, setLista] = useState<IImagen[] | null>(inicial?.pagina.contenido ?? null);
  const [total, setTotal] = useState(inicial?.pagina.total ?? 0);
  const [pagina, setPagina] = useState(0);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [carpetas, setCarpetas] = useState<IConteo[]>(inicial?.carpetas ?? []);
  const [etiquetas, setEtiquetas] = useState<IConteo[]>(inicial?.etiquetas ?? []);
  const [detalle, setDetalle] = useState<IImagen | null>(null);
  const [marcadas, setMarcadas] = useState<Set<number>>(new Set());
  const [cola, setCola] = useState<ItemCola[]>([]);
  const [soltando, setSoltando] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const consulta = useRef(0);

  // Búsqueda con pausa para no consultar en cada tecla
  useEffect(() => {
    const t = setTimeout(() => setBusqueda(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);

  const cargar = useCallback(
    async (pag = 0) => {
      const n = ++consulta.current;
      setCargando(true);
      setError(null);
      const r = await buscarImagenesServerAction({ q: busqueda || undefined, carpeta, etiqueta, estado, page: pag, size: IMAGENES_POR_PAGINA });
      if (n !== consulta.current) return; // llegó una consulta más nueva
      setCargando(false);
      if (!r.success) {
        setError(r.error);
        if (pag === 0) setLista([]);
        return;
      }
      setTotal(r.data.total);
      setPagina(pag);
      setLista((prev) => (pag === 0 ? r.data.contenido : [...(prev ?? []), ...r.data.contenido]));
    },
    [busqueda, carpeta, etiqueta, estado],
  );

  const cargarFiltros = useCallback(async () => {
    const [c, e] = await Promise.all([carpetasImagenesServerAction(estado), etiquetasImagenesServerAction(estado)]);
    if (c.success) setCarpetas(c.data);
    if (e.success) setEtiquetas(e.data);
  }, [estado]);

  useCargaConIniciales(cargar, inicial?.pagina);
  useCargaConIniciales(cargarFiltros, inicial?.carpetas);
  useEffect(() => setMarcadas(new Set()), [busqueda, carpeta, etiqueta, estado]);

  const refrescar = () => {
    void cargar(0);
    void cargarFiltros();
  };

  /* ---------- Subida ---------- */
  const carpetaDestino = carpeta && carpeta !== RAIZ ? carpeta : '';
  const subir = async (files: FileList | File[]) => {
    const archivos = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (!archivos.length) return;
    const items = archivos.map((f, i) => ({ id: `${Date.now()}-${i}`, nombre: f.name, estado: 'optimizando' as EstadoCola }));
    setCola((c) => [...items, ...c].slice(0, 30));
    const actualizar = (id: string, cambios: Partial<ItemCola>) => setCola((c) => c.map((x) => (x.id === id ? { ...x, ...cambios } : x)));
    let ultima: IImagen | null = null;
    // De a una: el gateway y S3 no se saturan y el progreso se entiende
    for (let i = 0; i < archivos.length; i++) {
      const f = archivos[i]!;
      const item = items[i]!;
      try {
        const o = await optimizarImagen(f);
        actualizar(item.id, {
          estado: 'subiendo',
          mensaje: o.optimizada ? `${formatoBytes(o.bytesOriginal)} → ${formatoBytes(o.archivo.size)} · ${o.ancho}×${o.alto}` : `${formatoBytes(o.archivo.size)}`,
        });
        const form = new FormData();
        form.set('archivo', o.archivo, o.archivo.name);
        if (carpetaDestino) form.set('carpeta', carpetaDestino);
        if (etiqueta) form.set('etiquetas', etiqueta);
        const r = await subirImagenServerAction(form);
        if (!r.success) {
          actualizar(item.id, { estado: 'error', mensaje: r.error });
          continue;
        }
        ultima = r.data;
        actualizar(
          item.id,
          r.data.duplicada
            ? { estado: 'duplicada', mensaje: `Ya estaba en la biblioteca: "${r.data.nombre}"` }
            : { estado: 'listo', mensaje: `Lista · ${o.optimizada ? `${formatoBytes(o.bytesOriginal)} → ` : ''}${formatoBytes(r.data.bytes)} · ${r.data.ancho}×${r.data.alto}` },
        );
      } catch (e) {
        actualizar(item.id, { estado: 'error', mensaje: (e as Error).message });
      }
    }
    if (estado !== 'ACTIVA') setEstado('ACTIVA');
    else refrescar();
    if (ultima && administrar && archivos.length === 1) setDetalle(ultima);
  };

  const alSoltar = (e: DragEvent) => {
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault();
    setSoltando(false);
    void subir(e.dataTransfer.files);
  };

  /* ---------- Acciones en lote ---------- */
  const mover = async () => {
    const { default: Swal } = await import('sweetalert2');
    const r = await Swal.fire({
      title: `Mover ${marcadas.size} imagen(es)`,
      input: 'text',
      inputLabel: 'Carpeta destino (vacío = raíz; usa / para subcarpetas)',
      inputValue: carpetaDestino,
      showCancelButton: true,
      confirmButtonText: 'Mover',
      cancelButtonText: 'Cancelar',
    });
    if (!r.isConfirmed) return;
    const ok = await ejecutarAccion(() => moverImagenesServerAction([...marcadas], String(r.value ?? '')), { exito: 'Imágenes movidas', error: 'No se pudieron mover.' });
    if (ok) {
      setMarcadas(new Set());
      refrescar();
    }
  };

  const hayMas = lista !== null && lista.length < total;
  const nombreCarpeta = carpeta === undefined ? 'Todas las imágenes' : carpeta === RAIZ ? 'Sin carpeta' : carpeta;

  const filtros = (
    <div className={compacto ? 'space-y-2' : 'space-y-5'}>
      {compacto ? (
        <select
          aria-label='Carpeta'
          className={claseInput}
          value={carpeta ?? ''}
          onChange={(e) => setCarpeta(e.target.value === '' ? undefined : e.target.value)}>
          <option value=''>Todas las carpetas</option>
          <option value={RAIZ}>Sin carpeta</option>
          {carpetas.filter((c) => c.nombre).map((c) => (
            <option key={c.nombre} value={c.nombre}>
              {c.nombre} ({c.cantidad})
            </option>
          ))}
        </select>
      ) : (
        <div>
          <p className='mb-1.5 text-xs font-semibold text-muted-foreground'>Carpetas</p>
          <ul className='space-y-0.5 text-sm'>
            <ItemFiltro activo={carpeta === undefined} onClick={() => setCarpeta(undefined)} icono={<HiOutlinePhoto className='h-4 w-4' />} texto='Todas' />
            {carpetas.map((c) => (
              <ItemFiltro
                key={c.nombre || RAIZ}
                activo={carpeta === (c.nombre || RAIZ)}
                onClick={() => setCarpeta(c.nombre || RAIZ)}
                icono={carpeta === (c.nombre || RAIZ) ? <HiOutlineFolderOpen className='h-4 w-4' /> : <HiOutlineFolder className='h-4 w-4' />}
                texto={c.nombre || 'Sin carpeta'}
                cantidad={c.cantidad}
              />
            ))}
          </ul>
        </div>
      )}
      {etiquetas.length ? (
        <div>
          {!compacto ? <p className='mb-1.5 text-xs font-semibold text-muted-foreground'>Etiquetas</p> : null}
          <div className='flex flex-wrap gap-1'>
            {etiquetas.slice(0, compacto ? 12 : 40).map((t) => (
              <button
                key={t.nombre}
                type='button'
                onClick={() => setEtiqueta((x) => (x === t.nombre ? undefined : t.nombre))}
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] ${etiqueta === t.nombre ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground hover:border-primary/50 hover:text-foreground'}`}>
                <HiOutlineTag className='h-3 w-3' /> {t.nombre}
                {!compacto ? <span className='opacity-70'>{t.cantidad}</span> : null}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      {administrar ? (
        <label className='flex items-center gap-2 text-sm text-muted-foreground'>
          <input type='checkbox' className='h-4 w-4 accent-primary' checked={estado === 'ARCHIVADA'} onChange={(e) => setEstado(e.target.checked ? 'ARCHIVADA' : 'ACTIVA')} />
          Ver archivadas
        </label>
      ) : null}
    </div>
  );

  const barra = (
    <div className='flex flex-wrap items-center gap-2'>
      <div className='relative min-w-0 flex-1'>
        <HiOutlineMagnifyingGlass className='pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
        <input
          type='search'
          aria-label='Buscar imágenes'
          className={`${claseInput} pl-8`}
          placeholder={compacto ? 'Buscar' : 'Buscar por nombre, texto alternativo o etiqueta'}
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      <input
        ref={input}
        type='file'
        multiple
        accept='image/png,image/jpeg,image/gif,image/webp'
        className='hidden'
        onChange={(e) => {
          if (e.target.files) void subir(e.target.files);
          e.target.value = '';
        }}
      />
      <Buttons type='button' size='sm' onClick={() => input.current?.click()} title='Subir imágenes'>
        <HiOutlineArrowUpTray className='h-4 w-4' /> {compacto ? '' : 'Subir'}
      </Buttons>
      {!compacto ? (
        <Buttons type='button' size='sm' variant='outline' onClick={refrescar} title='Recargar'>
          <HiOutlineArrowPath className='h-4 w-4' />
        </Buttons>
      ) : null}
    </div>
  );

  const grilla = (
    <div
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('Files')) {
          e.preventDefault();
          setSoltando(true);
        }
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setSoltando(false);
      }}
      onDrop={alSoltar}
      className={`relative min-h-[220px] rounded-lg transition ${soltando ? 'ring-2 ring-primary ring-offset-2' : ''}`}>
      {soltando ? (
        <div className='pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-primary/10 text-sm font-semibold text-primary'>
          Suelta para subir{carpetaDestino ? ` a "${carpetaDestino}"` : ''}
        </div>
      ) : null}
      {error ? <p className='mb-2 rounded-lg border border-destructive/40 bg-destructive/5 p-2 text-xs text-destructive'>{error}</p> : null}
      {lista === null ? <p className='text-sm text-muted-foreground'>Cargando imágenes…</p> : null}
      {lista !== null && !lista.length && !cargando && !error ? (
        <button
          type='button'
          onClick={() => input.current?.click()}
          className='flex w-full flex-col items-center gap-2 rounded-lg border-2 border-dashed border-border p-8 text-center text-sm text-muted-foreground hover:border-primary/50'>
          <HiOutlineArrowUpTray className='h-8 w-8' />
          {busqueda || etiqueta || carpeta ? 'No hay imágenes con este filtro.' : 'Aún no hay imágenes.'}
          <span className='text-xs'>Arrastra archivos aquí o haz clic para subir (JPG, PNG o GIF; se optimizan para correo).</span>
        </button>
      ) : null}
      <div className={`grid gap-2 ${compacto ? 'grid-cols-2' : 'grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3'}`}>
        {(lista ?? []).map((img) => (
          <TarjetaImagen
            key={img.id}
            img={img}
            compacto={compacto}
            activa={detalle?.id === img.id}
            marcada={marcadas.has(img.id)}
            onMarcar={
              administrar
                ? () =>
                    setMarcadas((m) => {
                      const n = new Set(m);
                      if (n.has(img.id)) n.delete(img.id);
                      else n.add(img.id);
                      return n;
                    })
                : undefined
            }
            onClick={() => (administrar ? setDetalle(img) : onSeleccionar?.(img))}
            onArrastrar={onArrastrar}
          />
        ))}
      </div>
      {hayMas ? (
        <div className='mt-3 text-center'>
          <Buttons type='button' size='sm' variant='outline' loading={cargando} onClick={() => void cargar(pagina + 1)}>
            Cargar más ({total - (lista?.length ?? 0)})
          </Buttons>
        </div>
      ) : null}
    </div>
  );

  if (compacto) {
    return (
      <div className='space-y-2'>
        {barra}
        {filtros}
        <ColaSubidas cola={cola} onLimpiar={() => setCola([])} />
        <p className='text-[11px] text-muted-foreground'>Haz clic para agregarla al correo o arrástrala a la posición que quieras.</p>
        {grilla}
      </div>
    );
  }

  return (
    <section className='space-y-4'>
      {administrar ? (
        <EncabezadoPagina
          title='Imágenes'
          description='Logos, banners y fotos para los correos. Se optimizan al subirlas (máx. 1200 px) y quedan en una URL permanente. Una imagen en uso no se puede borrar, pero sí archivar.'
        />
      ) : null}
      <div className={`grid gap-4 ${administrar ? 'lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)_340px]' : 'md:grid-cols-[200px_minmax(0,1fr)]'}`}>
        <aside className='rounded-lg border border-border bg-card p-3'>{filtros}</aside>
        <div className='min-w-0 space-y-3 rounded-lg border border-border bg-card p-3 sm:p-4'>
          {barra}
          <div className='flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground'>
            <span>
              <strong className='text-foreground'>{nombreCarpeta}</strong>
              {etiqueta ? ` · #${etiqueta}` : ''}
              {estado === 'ARCHIVADA' ? ' · archivadas' : ''} · {total} imagen(es)
            </span>
            {administrar && marcadas.size ? (
              <span className='flex items-center gap-2'>
                {marcadas.size} seleccionada(s)
                <Buttons type='button' size='sm' variant='outline' onClick={() => void mover()}>
                  <HiOutlineFolder className='h-4 w-4' /> Mover a carpeta
                </Buttons>
                <button type='button' className='underline' onClick={() => setMarcadas(new Set())}>
                  Quitar selección
                </button>
              </span>
            ) : null}
          </div>
          <ColaSubidas cola={cola} onLimpiar={() => setCola([])} />
          {grilla}
        </div>
        {administrar ? (
          <aside className='rounded-lg border border-border bg-card p-4 lg:col-span-2 xl:col-span-1'>
            {detalle ? (
              <DetalleImagen
                key={detalle.id}
                img={detalle}
                carpetas={carpetas.map((c) => c.nombre).filter(Boolean)}
                onCambio={(img) => {
                  setDetalle(img);
                  setLista((l) => (l ?? []).map((x) => (x.id === img.id ? img : x)));
                  void cargarFiltros();
                }}
                onQuitada={() => {
                  setDetalle(null);
                  refrescar();
                }}
                onCerrar={() => setDetalle(null)}
              />
            ) : (
              <div className='flex h-full min-h-[200px] flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground'>
                <HiOutlinePhoto className='h-8 w-8' />
                Selecciona una imagen para ver su URL, editar sus datos y saber dónde se usa.
              </div>
            )}
          </aside>
        ) : null}
      </div>
    </section>
  );
}
