/** @format */

'use client';

import { useCallback, useState } from 'react';
import { Badge } from '@repo/ui/badges/scenes/badge';
import { Buttons } from '@repo/ui/buttons/scenes';
import { Link, useRouter } from '@/shared/i18n/routing';
import { avanceSmsLoteServerAction } from '@/app/[locale]/(protected)/notificaciones/sms/actions';
import { EstadoEnvioBadge } from '@/modules/administre/email/shared';
import { AvanceLote, descargarCsv, useAvanceEnvio } from '../../shared';
import type { ISmsLoteResultado } from '../models/sms.interface';

const csv = (v: unknown) => {
  const s = v === null || v === undefined ? '' : String(v);
  return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/**
 * Envío masivo por la cola de notificacion: avance por bloques mientras sale y, al terminar, totales y detalle por
 * destinatario (en el orden enviado), descargable en CSV. El detalle parcial se puede pedir antes.
 */
export function ResultadoLoteSms({ resultado: inicial, destinos, onNuevo }: { resultado: ISmsLoteResultado; destinos: string[]; onNuevo: () => void }) {
  const [resultado, setResultado] = useState(inicial);
  const [avance, setAvance] = useState({ procesados: 0, total: inicial.total_envios });
  const [pidiendoDetalle, setPidiendoDetalle] = useState(false);
  const [errorDetalle, setErrorDetalle] = useState<string | null>(null);
  const [soloFallidos, setSoloFallidos] = useState(false);
  const router = useRouter();

  const consultar = useCallback(
    async (detalle = false) => {
      if (!inicial.lote_id) return null;
      const r = await avanceSmsLoteServerAction(
        { lote_id: inicial.lote_id, envios: inicial.envios, total_destinatarios: inicial.total, total_envios: inicial.total_envios },
        inicial.plantilla,
        detalle,
      );
      if (!r.success) return r.error;
      setAvance({ procesados: r.data.procesados, total: r.data.total_envios });
      if (r.data.resultado) {
        setResultado(r.data.resultado);
        if (r.data.resultado.finalizado) {
          setSoloFallidos(r.data.resultado.fallidos > 0);
          router.refresh(); // el historial debe mostrar el estado final
        }
      }
      return null;
    },
    [inicial, router],
  );
  const consultarAvance = useCallback(() => consultar(), [consultar]);
  const { detenido, error, reanudar } = useAvanceEnvio(!resultado.finalizado, consultarAvance);

  const verDetalle = async () => {
    setPidiendoDetalle(true);
    setErrorDetalle(await consultar(true));
    setPidiendoDetalle(false);
  };
  const conDetalle = resultado.resultados.length > 0;
  const filas = resultado.resultados.map((r, i) => ({ ...r, destino: destinos[i] ?? '' }));
  const visibles = soloFallidos ? filas.filter((f) => f.estado !== 'ENVIADO') : filas;

  const descargar = () =>
    descargarCsv(
      `resultado-sms-${resultado.lote_id ?? 'lote'}.csv`,
      ['destino,estado,envio_id,proveedor,cuenta,intentos,codigo_error,detalle', ...filas.map((f) => [f.destino, f.estado, f.envio_id, f.proveedor, f.cuenta, f.intentos, f.codigo_error, f.detalle].map(csv).join(','))].join('\n'),
    );

  return (
    <div role='status' className='space-y-4 rounded-lg border border-border bg-card p-5'>
      <div className='flex flex-wrap items-center gap-3'>
        <p className='text-lg font-semibold text-foreground'>{resultado.finalizado ? 'Envío masivo procesado' : 'Envío masivo en curso'}</p>
        <Badge variant='outline'>{resultado.total} total</Badge>
        {conDetalle ? <Badge variant='default'>{resultado.enviados} enviados</Badge> : null}
        {resultado.fallidos ? <Badge variant='destructive'>{resultado.fallidos} fallidos</Badge> : null}
        {conDetalle && resultado.pendientes ? <Badge variant='outline'>{resultado.pendientes} en cola</Badge> : null}
        {resultado.lote_id ? <span className='font-mono text-xs text-muted-foreground'>Lote {resultado.lote_id}</span> : null}
      </div>
      {resultado.finalizado ? null : <AvanceLote {...avance} detenido={detenido} error={error} onReanudar={reanudar} />}
      <div className='flex flex-wrap items-center gap-3'>
        {conDetalle ? (
          <>
            <label className='flex items-center gap-2 text-sm'>
              <input type='checkbox' checked={soloFallidos} onChange={(e) => setSoloFallidos(e.target.checked)} className='accent-primary' />
              Solo no enviados
            </label>
            <Buttons type='button' size='sm' variant='outline' onClick={descargar}>Descargar resultado (CSV)</Buttons>
          </>
        ) : null}
        {resultado.finalizado ? null : (
          <Buttons type='button' size='sm' variant='outline' loading={pidiendoDetalle} disabled={pidiendoDetalle} onClick={verDetalle}>
            {conDetalle ? 'Actualizar detalle' : 'Ver detalle ahora'}
          </Buttons>
        )}
        <Buttons type='button' size='sm' onClick={onNuevo}>Nuevo envío</Buttons>
        <Link href='/notificaciones/envios' className='inline-flex h-8 items-center rounded-md border border-border px-3 text-sm hover:bg-muted'>
          Ver historial
        </Link>
      </div>
      {errorDetalle ? <p role='alert' className='text-sm text-destructive'>{errorDetalle}</p> : null}
      {!conDetalle ? null : visibles.length ? (
        <div className='max-h-96 overflow-auto rounded-lg border border-border'>
          <table className='w-full text-sm'>
            <thead className='sticky top-0 bg-muted text-left text-xs text-muted-foreground'>
              <tr>
                <th className='px-3 py-2'>Destino</th>
                <th className='px-3 py-2'>Estado</th>
                <th className='px-3 py-2'>Proveedor</th>
                <th className='px-3 py-2'>Detalle</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-border'>
              {visibles.slice(0, 500).map((f, i) => (
                <tr key={`${f.envio_id}-${i}`}>
                  <td className='px-3 py-2 font-mono text-xs'>{f.destino}</td>
                  <td className='px-3 py-2'><EstadoEnvioBadge estado={f.estado} /></td>
                  <td className='px-3 py-2 text-xs'>{f.proveedor ? `${f.proveedor} / ${f.cuenta ?? '--'}` : '--'}</td>
                  <td className='px-3 py-2 text-xs text-muted-foreground'>{[f.codigo_error, f.detalle].filter(Boolean).join(': ') || '--'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {visibles.length > 500 ? <p className='p-2 text-center text-xs text-muted-foreground'>Se muestran 500 de {visibles.length}; descarga el CSV para ver todos.</p> : null}
        </div>
      ) : (
        <p className='text-sm text-muted-foreground'>{soloFallidos ? 'Ningún SMS quedó sin enviar.' : 'Sin destinatarios.'}</p>
      )}
    </div>
  );
}
