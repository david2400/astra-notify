/** @format */

import type { Segmentos } from '../../shared';

/** Mensaje como se verá en el celular, con los SMS que ocupa. */
export function VistaTelefono({ mensaje, segmentos, remitente, nota }: { mensaje: string; segmentos: Segmentos; remitente: string; nota?: string }) {
  const usado = segmentos.partes ? Math.min(100, Math.round((segmentos.longitud / (segmentos.partes * segmentos.porParte)) * 100)) : 0;
  return (
    <section className='space-y-4 rounded-lg border border-border bg-muted/40 p-5'>
      <div>
        <h2 className='text-base font-semibold text-foreground'>Vista previa</h2>
        {nota ? <p className='text-xs text-muted-foreground'>{nota}</p> : null}
      </div>
      <div className='mx-auto max-w-[260px] rounded-[2rem] border-[6px] border-foreground/80 bg-background p-3'>
        <div aria-hidden='true' className='mx-auto mb-3 h-1.5 w-14 rounded-full bg-foreground/20' />
        <p className='border-b border-border pb-2 text-center text-xs font-semibold text-foreground'>{remitente}</p>
        <div className='flex min-h-[150px] max-h-64 flex-col justify-end overflow-y-auto pt-3'>
          {mensaje ? (
            <p className='max-w-[92%] whitespace-pre-wrap break-words rounded-lg rounded-bl-md bg-muted px-3 py-2 text-[13px] leading-5 text-foreground'>{mensaje}</p>
          ) : (
            <p className='m-auto px-4 text-center text-xs text-muted-foreground'>El mensaje aparecerá aquí mientras lo escribes.</p>
          )}
        </div>
      </div>
      <div className='space-y-1.5' data-testid='sms-segmentos'>
        <div className='flex items-center justify-between text-xs text-muted-foreground'>
          <span>{segmentos.longitud} caracteres</span>
          <span className='font-medium text-foreground'>{segmentos.partes} SMS por destinatario</span>
        </div>
        <div aria-hidden='true' className='h-1.5 overflow-hidden rounded-full bg-border'>
          <div className='h-full rounded-full bg-primary transition-all' style={{ width: `${usado}%` }} />
        </div>
        {segmentos.codificacion === 'UCS2' ? (
          <p className='text-xs text-amber-700 dark:text-amber-300'>Las tildes o emojis reducen cada SMS a {segmentos.porParte} caracteres.</p>
        ) : null}
      </div>
    </section>
  );
}
