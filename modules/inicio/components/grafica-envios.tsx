'use client';

import { useMemo, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { cn } from '@repo/ui/utils';
import type { IDiaEnvios } from '@/server/domains/inicio/types';

/**
 * Envíos por día y canal (SVG, sin dependencias). Slots 1–2 de la paleta categórica ya usada en
 * Seguimiento, validados en claro y oscuro (CVD ΔE ≥ 24, contraste ≥ 3:1). Líneas de 2px, marcadores
 * de 8px con anillo de superficie, rejilla recesiva, leyenda + etiquetas directas, cruz con tooltip
 * (puntero y flechas del teclado) y vista de tabla. Un día sin datos queda como hueco, no como 0.
 */
const SERIES = [
  { clave: 'sms', nombre: 'SMS', trazo: 'stroke-[#2a78d6] dark:stroke-[#3987e5]', relleno: 'fill-[#2a78d6] dark:fill-[#3987e5]', punto: 'bg-[#2a78d6] dark:bg-[#3987e5]' },
  { clave: 'correo', nombre: 'Correo', trazo: 'stroke-[#eb6834] dark:stroke-[#d95926]', relleno: 'fill-[#eb6834] dark:fill-[#d95926]', punto: 'bg-[#eb6834] dark:bg-[#d95926]' },
] as const;

const ANCHO = 640;
const ALTO = 240;
const M = { arriba: 12, derecha: 64, abajo: 28, izquierda: 44 };
const fmt = (n: number) => n.toLocaleString('es-CO');
const diaCorto = (f: string) => new Date(`${f}T12:00:00Z`).toLocaleDateString('es-CO', { weekday: 'short', timeZone: 'UTC' }).replace('.', '');
const diaLargo = (f: string) => new Date(`${f}T12:00:00Z`).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' });

function marcasY(max: number): number[] {
  if (max <= 0) return [0, 1];
  const paso0 = max / 4;
  const pot = 10 ** Math.floor(Math.log10(paso0));
  const paso = [1, 2, 2.5, 5, 10].map((m) => m * pot).find((p) => p >= paso0) ?? paso0;
  const marcas: number[] = [];
  for (let v = 0; v <= Math.ceil(max / paso) * paso + 1e-9; v += paso) marcas.push(Math.round(v));
  return marcas;
}

export function GraficaEnvios({ serie }: { serie: IDiaEnvios[] }) {
  const [activo, setActivo] = useState<number | null>(null);
  const [tabla, setTabla] = useState(false);

  // Solo se dibujan las series con algún dato (si un gateway no respondió, su serie se omite).
  const visibles = SERIES.filter((s) => serie.some((d) => d[s.clave] !== null));
  const max = Math.max(0, ...serie.flatMap((d) => visibles.map((s) => d[s.clave] ?? 0)));
  const marcas = useMemo(() => marcasY(max), [max]);
  const tope = marcas[marcas.length - 1] || 1;
  const anchoUtil = ANCHO - M.izquierda - M.derecha;
  const altoUtil = ALTO - M.arriba - M.abajo;
  const x = (i: number) => M.izquierda + (serie.length <= 1 ? anchoUtil / 2 : (i * anchoUtil) / (serie.length - 1));
  const y = (v: number) => M.arriba + altoUtil - (v / tope) * altoUtil;

  /** Tramos continuos (un null corta la línea). */
  const tramos = (clave: 'sms' | 'correo') => {
    const salida: string[] = [];
    let actual: string[] = [];
    serie.forEach((d, i) => {
      const v = d[clave];
      if (v === null) {
        if (actual.length) salida.push(actual.join(' '));
        actual = [];
      } else actual.push(`${actual.length ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`);
    });
    if (actual.length) salida.push(actual.join(' '));
    return salida;
  };

  const mover = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * ANCHO;
    const i = Math.round(((px - M.izquierda) / anchoUtil) * (serie.length - 1));
    setActivo(Math.max(0, Math.min(serie.length - 1, i)));
  };
  const teclado = (e: KeyboardEvent<SVGSVGElement>) => {
    if (e.key === 'ArrowRight') setActivo((a) => Math.min(serie.length - 1, (a ?? -1) + 1));
    else if (e.key === 'ArrowLeft') setActivo((a) => Math.max(0, (a ?? serie.length) - 1));
    else if (e.key === 'Escape') setActivo(null);
  };

  if (!visibles.length) {
    return <p className='py-16 text-center text-sm text-muted-foreground'>Sin datos de envíos: los gateways no respondieron.</p>;
  }

  // Etiqueta directa al final de cada línea (último día con dato); si quedan muy cerca, se separan.
  const etiquetas = visibles.flatMap((s) => {
    let i = -1;
    serie.forEach((d, k) => {
      if (d[s.clave] !== null) i = k;
    });
    const v = i >= 0 ? serie[i]?.[s.clave] : null;
    return v === null || v === undefined ? [] : [{ clave: s.clave, x: x(i), y: y(v) }];
  });
  if (etiquetas.length === 2 && Math.abs(etiquetas[0]!.y - etiquetas[1]!.y) < 14) {
    const [a, b] = etiquetas[0]!.y <= etiquetas[1]!.y ? [etiquetas[0]!, etiquetas[1]!] : [etiquetas[1]!, etiquetas[0]!];
    const medio = (a.y + b.y) / 2;
    a.y = medio - 7;
    b.y = medio + 7;
  }

  const dActivo = activo !== null ? serie[activo] : undefined;
  const ultimo = serie.length - 1;

  return (
    <div className='space-y-3'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <ul className='flex flex-wrap gap-4 text-xs text-muted-foreground' aria-label='Leyenda'>
          {visibles.map((s) => (
            <li key={s.clave} className='flex items-center gap-1.5'>
              <span aria-hidden='true' className={cn('h-2 w-2 rounded-full', s.punto)} />
              {s.nombre}
            </li>
          ))}
        </ul>
        <button
          type='button'
          onClick={() => setTabla((t) => !t)}
          className='focus-ring rounded text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline'>
          {tabla ? 'Ver gráfica' : 'Ver tabla'}
        </button>
      </div>

      {tabla ? (
        <div className='overflow-x-auto rounded-lg border border-border'>
          <table className='w-full text-sm'>
            <thead className='bg-muted/60 text-left text-xs font-medium text-muted-foreground'>
              <tr>
                <th className='px-3 py-2'>Día</th>
                {visibles.map((s) => (
                  <th key={s.clave} className='px-3 py-2 text-right'>{s.nombre}</th>
                ))}
              </tr>
            </thead>
            <tbody className='divide-y divide-border'>
              {serie.map((d) => (
                <tr key={d.fecha}>
                  <td className='px-3 py-2 capitalize'>{diaLargo(d.fecha)}</td>
                  {visibles.map((s) => (
                    <td key={s.clave} className='px-3 py-2 text-right tabular-nums'>{d[s.clave] === null ? '—' : fmt(d[s.clave] as number)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className='relative'>
          <svg
            viewBox={`0 0 ${ANCHO} ${ALTO}`}
            className='h-auto w-full touch-none select-none outline-none focus-visible:rounded-md focus-visible:ring-2 focus-visible:ring-ring/40'
            role='img'
            aria-label={`Envíos de los últimos ${serie.length} días por canal. Usa las flechas para recorrer los días o "Ver tabla" para los valores.`}
            tabIndex={0}
            onPointerMove={mover}
            onPointerLeave={() => setActivo(null)}
            onKeyDown={teclado}
            onBlur={() => setActivo(null)}>
            {marcas.map((m) => (
              <g key={m}>
                <line x1={M.izquierda} x2={ANCHO - M.derecha} y1={y(m)} y2={y(m)} className='stroke-border' strokeWidth={1} strokeDasharray={m === 0 ? undefined : '2 4'} />
                <text x={M.izquierda - 8} y={y(m)} dy='0.32em' textAnchor='end' className='fill-muted-foreground text-[11px] tabular-nums'>
                  {fmt(m)}
                </text>
              </g>
            ))}
            {serie.map((d, i) => (
              <text key={d.fecha} x={x(i)} y={ALTO - 8} textAnchor='middle' className='fill-muted-foreground text-[11px] capitalize'>
                {i === ultimo ? 'Hoy' : diaCorto(d.fecha)}
              </text>
            ))}
            {dActivo ? <line x1={x(activo!)} x2={x(activo!)} y1={M.arriba} y2={M.arriba + altoUtil} className='stroke-muted-foreground/40' strokeWidth={1} /> : null}
            {visibles.map((s) => (
              <g key={s.clave}>
                {tramos(s.clave).map((dPath, k) => (
                  <path key={k} d={dPath} fill='none' strokeWidth={2} strokeLinejoin='round' strokeLinecap='round' className={s.trazo} />
                ))}
                {serie.map((d, i) =>
                  d[s.clave] === null ? null : (
                    <circle
                      key={d.fecha}
                      cx={x(i)}
                      cy={y(d[s.clave] as number)}
                      r={activo === i ? 5 : 4}
                      strokeWidth={2}
                      className={cn(s.relleno, 'stroke-card')}
                    />
                  ),
                )}
                {etiquetas.find((e) => e.clave === s.clave) ? (
                  <text
                    x={(etiquetas.find((e) => e.clave === s.clave)?.x ?? 0) + 10}
                    y={etiquetas.find((e) => e.clave === s.clave)?.y ?? 0}
                    dy='0.32em'
                    className='fill-foreground text-[11px] font-medium'>
                    {s.nombre}
                  </text>
                ) : null}
              </g>
            ))}
          </svg>
          {dActivo ? (
            <div
              role='status'
              className='pointer-events-none absolute top-0 z-10 min-w-36 -translate-x-1/2 rounded-md border border-border bg-popover px-3 py-2 text-xs shadow-[var(--shadow-md)]'
              style={{ left: `${(x(activo!) / ANCHO) * 100}%` }}>
              <p className='mb-1 font-medium capitalize text-foreground'>{diaLargo(dActivo.fecha)}</p>
              {visibles.map((s) => (
                <p key={s.clave} className='flex items-center justify-between gap-3 text-muted-foreground'>
                  <span className='flex items-center gap-1.5'>
                    <span aria-hidden='true' className={cn('h-2 w-2 rounded-full', s.punto)} />
                    {s.nombre}
                  </span>
                  <span className='tabular-nums text-foreground'>{dActivo[s.clave] === null ? '—' : fmt(dActivo[s.clave] as number)}</span>
                </p>
              ))}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
