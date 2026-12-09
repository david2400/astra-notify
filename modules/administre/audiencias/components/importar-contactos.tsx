/** @format */

'use client';

import { useMemo, useState } from 'react';
import { HiOutlineArrowUpTray, HiOutlineDocumentArrowDown } from 'react-icons/hi2';
import { Buttons } from '@repo/ui/buttons/scenes';
import { importarContactosServerAction } from '@/app/[locale]/(protected)/administre/audiencias/actions';
import type { IGuardarContacto, ILista, IResultadoImportacion } from '@/server/domains/administre/audiencias/types';
import { leerCsv, mapeoInicial, nombreAtributo, type Destino } from '../utils/csv';

const BLOQUE = 1000;
const MAX_FILAS = 100000;
const claseSelect = 'h-8 w-full rounded-md border border-input bg-background px-2 text-xs';

const PLANTILLA_CSV = 'email,telefono,nombre,apellido,documento,ciudad\nana@empresa.com,3001234567,Ana,Gómez,1020304050,Cali\n';

/**
 * Importación de contactos desde CSV: detecta el separador y las columnas conocidas (email, teléfono, nombre...),
 * el resto quedan como atributos. Se envía en bloques de 1000 y se muestra el resultado con las filas con error.
 */
export function ImportarContactos({ listas, onTerminado }: { listas: ILista[]; onTerminado: () => void }) {
  const [filas, setFilas] = useState<string[][] | null>(null);
  const [nombreArchivo, setNombreArchivo] = useState('');
  const [mapeo, setMapeo] = useState<Destino[]>([]);
  const [listasSel, setListasSel] = useState<Set<number>>(new Set());
  const [actualizar, setActualizar] = useState(true);
  const [progreso, setProgreso] = useState<{ hechos: number; total: number } | null>(null);
  const [resultado, setResultado] = useState<IResultadoImportacion | null>(null);
  const [error, setError] = useState<string | null>(null);

  const encabezados = filas?.[0] ?? [];
  const datos = useMemo(() => (filas ? filas.slice(1) : []), [filas]);
  const tieneDestino = mapeo.includes('email') || mapeo.includes('telefono');

  const leer = async (f: File) => {
    setError(null);
    setResultado(null);
    if (f.size > 30 * 1024 * 1024) return setError('El archivo supera 30 MB');
    const t = await f.text();
    const r = leerCsv(t);
    if (r.length < 2) return setError('El archivo no tiene filas de datos (la primera fila deben ser los encabezados)');
    if (r.length - 1 > MAX_FILAS) return setError(`Máximo ${MAX_FILAS.toLocaleString('es-CO')} contactos por archivo`);
    setNombreArchivo(f.name);
    setFilas(r);
    setMapeo(mapeoInicial(r[0]!));
  };

  const aContacto = (fila: string[]): IGuardarContacto => {
    const c: IGuardarContacto = { atributos: {} };
    mapeo.forEach((d, i) => {
      const v = (fila[i] ?? '').trim();
      if (!d || !v) return;
      if (d.startsWith('atributo:')) c.atributos![d.slice(9)] = v;
      else (c as Record<string, unknown>)[d] = v;
    });
    return c;
  };

  const importar = async () => {
    setError(null);
    const total = datos.length;
    const acumulado: IResultadoImportacion = { creados: 0, actualizados: 0, omitidos: 0, errores: [] };
    setProgreso({ hechos: 0, total });
    for (let i = 0; i < total; i += BLOQUE) {
      const bloque = datos.slice(i, i + BLOQUE).map(aContacto);
      const r = await importarContactosServerAction({ contactos: bloque, listas: [...listasSel], actualizar_existentes: actualizar });
      if (!r.success) {
        setError(`Se detuvo en la fila ${i + 2}: ${r.error}`);
        break;
      }
      acumulado.creados += r.data.creados;
      acumulado.actualizados += r.data.actualizados;
      acumulado.omitidos += r.data.omitidos;
      // fila del archivo = fila del bloque + desplazamiento + encabezado
      acumulado.errores.push(...r.data.errores.map((e) => ({ fila: e.fila + i + 1, mensaje: e.mensaje })));
      setProgreso({ hechos: Math.min(total, i + BLOQUE), total });
    }
    setResultado(acumulado);
    setProgreso(null);
    onTerminado();
  };

  const descargarPlantilla = () => {
    const url = URL.createObjectURL(new Blob([PLANTILLA_CSV], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'contactos.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (resultado) {
    return (
      <div className='space-y-3'>
        <div className='grid grid-cols-3 gap-2 text-center'>
          {(
            [
              ['Creados', resultado.creados, 'text-success'],
              ['Actualizados', resultado.actualizados, 'text-info'],
              ['Omitidos / con error', resultado.omitidos + resultado.errores.length, 'text-[hsl(30_80%_32%)] dark:text-warning'],
            ] as const
          ).map(([t, n, c]) => (
            <div key={t} className='rounded-xl border border-border p-3'>
              <p className={`text-2xl font-bold tabular-nums ${c}`}>{n.toLocaleString('es-CO')}</p>
              <p className='text-xs text-muted-foreground'>{t}</p>
            </div>
          ))}
        </div>
        {resultado.errores.length ? (
          <div className='max-h-64 overflow-y-auto rounded-xl border border-border'>
            <table className='w-full text-xs'>
              <thead className='sticky top-0 bg-muted text-left'>
                <tr>
                  <th className='px-3 py-1.5'>Fila</th>
                  <th className='px-3 py-1.5'>Motivo</th>
                </tr>
              </thead>
              <tbody>
                {resultado.errores.slice(0, 500).map((e, i) => (
                  <tr key={i} className='border-t border-border'>
                    <td className='px-3 py-1 tabular-nums'>{e.fila}</td>
                    <td className='px-3 py-1'>{e.mensaje}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
        {error ? <p className='text-sm text-destructive'>{error}</p> : null}
        <Buttons type='button' variant='outline' onClick={() => { setResultado(null); setFilas(null); }}>
          Importar otro archivo
        </Buttons>
      </div>
    );
  }

  return (
    <div className='space-y-4'>
      {!filas ? (
        <>
          <label className='flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-border p-8 text-center text-sm text-muted-foreground hover:border-primary/50'>
            <HiOutlineArrowUpTray className='h-8 w-8' />
            Elige un archivo CSV (separado por coma, punto y coma o tabulador; la primera fila con los nombres de las columnas)
            <input type='file' accept='.csv,text/csv,text/plain' className='sr-only' onChange={(e) => e.target.files?.[0] && void leer(e.target.files[0])} />
          </label>
          <button type='button' onClick={descargarPlantilla} className='inline-flex items-center gap-1 text-xs font-medium text-primary'>
            <HiOutlineDocumentArrowDown className='h-4 w-4' /> Descargar plantilla CSV
          </button>
        </>
      ) : (
        <>
          <p className='text-sm'>
            <strong>{nombreArchivo}</strong> · {datos.length.toLocaleString('es-CO')} contactos. Indica qué es cada columna:
          </p>
          <div className='overflow-x-auto rounded-xl border border-border'>
            <table className='w-full text-xs'>
              <thead className='bg-muted/50'>
                <tr>
                  {encabezados.map((h, i) => (
                    <th key={i} className='min-w-[140px] space-y-1 px-2 py-2 text-left align-top font-medium'>
                      <span className='block truncate' title={h}>
                        {h || `Columna ${i + 1}`}
                      </span>
                      <select
                        aria-label={`Destino de ${h}`}
                        className={claseSelect}
                        value={mapeo[i] ?? ''}
                        onChange={(e) => setMapeo((m) => m.map((x, j) => (j === i ? (e.target.value as Destino) : x)))}>
                        <option value=''>Ignorar</option>
                        <option value='email'>Email</option>
                        <option value='telefono'>Teléfono</option>
                        <option value='nombre'>Nombre</option>
                        <option value='apellido'>Apellido</option>
                        <option value='documento'>Documento</option>
                        <option value={`atributo:${nombreAtributo(h || `columna_${i + 1}`)}`}>Atributo {`{{${nombreAtributo(h || `columna_${i + 1}`)}}}`}</option>
                      </select>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {datos.slice(0, 5).map((f, i) => (
                  <tr key={i} className='border-t border-border'>
                    {encabezados.map((_, j) => (
                      <td key={j} className='max-w-[200px] truncate px-2 py-1.5 text-muted-foreground'>
                        {f[j]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!tieneDestino ? <p className='text-sm text-destructive'>Asigna la columna de email o de teléfono.</p> : null}
          <fieldset className='space-y-2'>
            <legend className='text-sm font-medium'>Agregar a las listas</legend>
            <div className='flex flex-wrap gap-2'>
              {listas.map((l) => (
                <label key={l.id} className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs ${listasSel.has(l.id) ? 'border-primary bg-primary/10 text-primary' : 'border-border'}`}>
                  <input
                    type='checkbox'
                    className='sr-only'
                    checked={listasSel.has(l.id)}
                    onChange={() =>
                      setListasSel((s) => {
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
              {!listas.length ? <span className='text-xs text-muted-foreground'>Crea una lista primero para agruparlos.</span> : null}
            </div>
          </fieldset>
          <label className='flex items-start gap-2 text-sm'>
            <input type='checkbox' className='mt-0.5 h-4 w-4 accent-primary' checked={actualizar} onChange={(e) => setActualizar(e.target.checked)} />
            <span>
              Actualizar los contactos que ya existen (mismo email o teléfono)
              <span className='block text-xs text-muted-foreground'>Nunca se vuelve a suscribir a quien se dio de baja.</span>
            </span>
          </label>
          {progreso ? (
            <div className='space-y-1'>
              <div className='h-2 overflow-hidden rounded-full bg-muted'>
                <div className='h-full bg-primary transition-all' style={{ width: `${Math.round((progreso.hechos / Math.max(1, progreso.total)) * 100)}%` }} />
              </div>
              <p className='text-xs text-muted-foreground'>
                {progreso.hechos.toLocaleString('es-CO')} de {progreso.total.toLocaleString('es-CO')}…
              </p>
            </div>
          ) : null}
          {error ? <p className='text-sm text-destructive'>{error}</p> : null}
          <div className='flex justify-between gap-2 border-t border-border pt-3'>
            <Buttons type='button' variant='outline' disabled={!!progreso} onClick={() => setFilas(null)}>
              Elegir otro archivo
            </Buttons>
            <Buttons type='button' disabled={!tieneDestino || !!progreso} loading={!!progreso} onClick={() => void importar()}>
              Importar {datos.length.toLocaleString('es-CO')} contactos
            </Buttons>
          </div>
        </>
      )}
    </div>
  );
}
