/** @format */

'use client';

import { useEffect, useMemo, useState } from 'react';
import { Buttons } from '@repo/ui/buttons/scenes';
import { Link } from '@/shared/i18n/routing';
import { obtenerPlantillaEmailServerAction } from '@/app/[locale]/(protected)/administre/email/plantillas/actions';
import { actualizarCampanaServerAction, crearCampanaServerAction } from '@/app/[locale]/(protected)/administre/email/campanas/actions';
import type { ICampana } from '@/server/domains/administre/campanas/types';
import type { ILista } from '@/server/domains/administre/audiencias/types';
import type { IPlantilla, IPlantillaVariable } from '@/server/domains/administre/email/plantillas/types';
import type { OpcionSelect } from '../../shared/components/native-select';
import { ejecutarAccion } from '../../shared/utils/feedback';

/** Variables que se llenan solas desde el contacto o el sistema. */
export const VARIABLES_CONTACTO: Record<string, string> = {
  nombre: 'Nombre del contacto',
  apellido: 'Apellido del contacto',
  nombre_completo: 'Nombre y apellido',
  email: 'Email del contacto',
  documento: 'Documento del contacto',
  telefono: 'Teléfono del contacto',
  url_baja: 'Enlace para darse de baja (automático)',
};

const claseInput = 'h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30';

export function FormCampana({
  campana,
  plantillas,
  tipos,
  listas,
  onGuardado,
  onCancelar,
}: {
  campana?: ICampana | null;
  plantillas: IPlantilla[];
  tipos: OpcionSelect[];
  listas: ILista[];
  onGuardado: (c: ICampana) => void;
  onCancelar?: () => void;
}) {
  const [nombre, setNombre] = useState(campana?.nombre ?? '');
  const [descripcion, setDescripcion] = useState(campana?.descripcion ?? '');
  const [plantilla, setPlantilla] = useState(campana?.plantilla ?? '');
  const [tipo, setTipo] = useState(campana?.tipo_mensaje ?? '');
  const [sel, setSel] = useState<Set<number>>(new Set(campana?.listas ?? []));
  const [valores, setValores] = useState<Record<string, string>>(campana?.variables ?? {});
  const [variables, setVariables] = useState<IPlantillaVariable[] | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Solo plantillas activas; las sin versión publicada se muestran deshabilitadas
  const opciones = useMemo(() => plantillas.filter((p) => !p.eliminado).sort((a, b) => a.codigo.localeCompare(b.codigo)), [plantillas]);
  const elegida = opciones.find((p) => p.codigo === plantilla);

  useEffect(() => {
    if (!plantilla) return setVariables(null);
    let vivo = true;
    void obtenerPlantillaEmailServerAction(plantilla).then((r) => vivo && setVariables(r.success ? (r.data.variables ?? []) : []));
    return () => {
      vivo = false;
    };
  }, [plantilla]);

  const propias = (variables ?? []).filter((v) => !(v.nombre in VARIABLES_CONTACTO));
  const audiencia = listas.filter((l) => sel.has(l.id)).reduce((n, l) => n + l.contactos, 0);

  const guardar = async () => {
    setError(null);
    if (!nombre.trim()) return setError('Ponle un nombre a la campaña');
    if (!plantilla) return setError('Elige la plantilla');
    if (!sel.size) return setError('Elige al menos una lista');
    const declaradas = new Set((variables ?? []).map((v) => v.nombre));
    const vars: Record<string, string> = {};
    Object.entries(valores).forEach(([k, v]) => v.trim() && declaradas.has(k) && (vars[k] = v.trim()));
    setGuardando(true);
    const payload = { nombre: nombre.trim(), descripcion: descripcion.trim() || null, plantilla, tipo_mensaje: tipo || null, listas: [...sel], variables: vars };
    const r = await ejecutarAccion(() => (campana ? actualizarCampanaServerAction(campana.id, payload) : crearCampanaServerAction(payload)), {
      exito: campana ? 'Campaña actualizada' : 'Campaña creada',
      error: 'No se pudo guardar la campaña.',
    });
    setGuardando(false);
    if (r) onGuardado(r);
  };

  return (
    <div className='space-y-6'>
      <section className='grid gap-4 md:grid-cols-2'>
        <label className='space-y-1 text-sm font-medium'>
          Nombre
          <input className={claseInput} maxLength={150} value={nombre} placeholder='Boletín de noviembre' onChange={(e) => setNombre(e.target.value)} />
        </label>
        <label className='space-y-1 text-sm font-medium'>
          Descripción <span className='font-normal text-muted-foreground'>(opcional)</span>
          <input className={claseInput} maxLength={500} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
        </label>
      </section>

      <section className='space-y-2'>
        <h3 className='text-sm font-semibold'>1. Plantilla</h3>
        <div className='grid gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]'>
          <select aria-label='Plantilla' className={claseInput} value={plantilla} onChange={(e) => setPlantilla(e.target.value)}>
            <option value=''>Elige una plantilla…</option>
            {opciones.map((p) => (
              <option key={p.codigo} value={p.codigo} disabled={p.version_publicada == null}>
                {p.codigo} — {p.nombre}
                {p.version_publicada == null ? ' (sin versión publicada)' : ''}
              </option>
            ))}
          </select>
          <select aria-label='Tipo de mensaje' className={claseInput} value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value=''>Tipo: el de la plantilla{elegida?.tipo_mensaje ? ` (${elegida.tipo_mensaje})` : ''}</option>
            {tipos.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
        {elegida ? (
          <p className='text-xs text-muted-foreground'>
            Se envía la versión publicada (v{elegida.version_publicada}).{' '}
            <Link href={`/administre/email/plantillas/${encodeURIComponent(elegida.codigo)}/editar`} className='underline'>
              Ver plantilla
            </Link>
          </p>
        ) : null}
      </section>

      {variables && variables.length ? (
        <section className='space-y-2'>
          <h3 className='text-sm font-semibold'>2. Datos de la plantilla</h3>
          <div className='grid gap-2 md:grid-cols-2'>
            {variables
              .filter((v) => v.nombre in VARIABLES_CONTACTO)
              .map((v) => (
                <p key={v.nombre} className='rounded-lg bg-muted/50 px-3 py-2 text-xs'>
                  <code className='font-semibold'>{`{{${v.nombre}}}`}</code> · {VARIABLES_CONTACTO[v.nombre]}
                </p>
              ))}
          </div>
          {propias.length ? (
            <div className='space-y-2'>
              <p className='text-xs text-muted-foreground'>
                Estas variables salen del <strong>atributo del contacto</strong> con el mismo nombre. Escribe un valor común solo si es igual para todos
                (reemplaza al del contacto).
              </p>
              <div className='grid gap-3 md:grid-cols-2'>
                {propias.map((v) => (
                  <label key={v.nombre} className='space-y-1 text-sm'>
                    <span className='font-mono text-xs font-semibold'>
                      {`{{${v.nombre}}}`} {v.obligatoria ? <span className='text-destructive'>*</span> : null}
                    </span>
                    <input
                      className={claseInput}
                      value={valores[v.nombre] ?? ''}
                      placeholder={v.valor_defecto ? `Por defecto: ${v.valor_defecto}` : 'Del atributo del contacto'}
                      onChange={(e) => setValores((x) => ({ ...x, [v.nombre]: e.target.value }))}
                    />
                  </label>
                ))}
              </div>
            </div>
          ) : null}
          {!variables.some((v) => v.nombre === 'url_baja') ? (
            <p className='rounded-lg bg-amber-500/10 p-2 text-xs text-amber-800 dark:text-amber-200'>
              La plantilla no tiene {'{{url_baja}}'}: agrega un enlace «Darme de baja» en el pie (variable url_baja, tipo URL).
            </p>
          ) : null}
        </section>
      ) : null}

      <section className='space-y-2'>
        <h3 className='text-sm font-semibold'>3. Destinatarios</h3>
        {listas.length ? (
          <div className='grid gap-2 sm:grid-cols-2 lg:grid-cols-3'>
            {listas.map((l) => (
              <label key={l.id} className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border p-3 text-sm ${sel.has(l.id) ? 'border-primary bg-primary/5' : 'border-border'}`}>
                <span className='flex items-center gap-2'>
                  <input
                    type='checkbox'
                    className='h-4 w-4 accent-primary'
                    checked={sel.has(l.id)}
                    onChange={() =>
                      setSel((s) => {
                        const n = new Set(s);
                        if (n.has(l.id)) n.delete(l.id);
                        else n.add(l.id);
                        return n;
                      })
                    }
                  />
                  {l.nombre}
                </span>
                <span className='text-xs tabular-nums text-muted-foreground'>{l.contactos.toLocaleString('es-CO')}</span>
              </label>
            ))}
          </div>
        ) : (
          <p className='text-sm text-muted-foreground'>
            No hay listas.{' '}
            <Link href='/administre/audiencias/listas' className='underline'>
              Crea una
            </Link>{' '}
            y agrega contactos.
          </p>
        )}
        {sel.size ? (
          <p className='text-xs text-muted-foreground'>
            Hasta {audiencia.toLocaleString('es-CO')} contacto(s); los repetidos entre listas, sin email, dados de baja o suprimidos se excluyen al enviar.
          </p>
        ) : null}
      </section>

      {error ? <p className='text-sm text-destructive'>{error}</p> : null}
      <div className='flex justify-end gap-2 border-t border-border pt-4'>
        {onCancelar ? (
          <Buttons type='button' variant='outline' onClick={onCancelar}>
            Cancelar
          </Buttons>
        ) : null}
        <Buttons type='button' loading={guardando} onClick={() => void guardar()}>
          {campana ? 'Guardar cambios' : 'Crear borrador'}
        </Buttons>
      </div>
    </div>
  );
}
