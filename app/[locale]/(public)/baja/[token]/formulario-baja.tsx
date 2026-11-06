/** @format */

'use client';

import { useState } from 'react';
import { confirmarBajaAction } from './actions';

const MOTIVOS = ['Recibo demasiados correos', 'El contenido no me interesa', 'Nunca me suscribí', 'Otro motivo'];

export function FormularioBaja({ token, destino }: { token: string; destino?: string | null }) {
  const [motivo, setMotivo] = useState('');
  const [estado, setEstado] = useState<'inicial' | 'enviando' | 'listo' | 'error'>('inicial');
  const [error, setError] = useState('');

  const confirmar = async () => {
    setEstado('enviando');
    const r = await confirmarBajaAction(token, motivo || null);
    if (r.ok) setEstado('listo');
    else {
      setError(r.error);
      setEstado('error');
    }
  };

  if (estado === 'listo') {
    return (
      <div role='status' className='space-y-2'>
        <h1 className='text-2xl font-bold'>Listo, te diste de baja</h1>
        <p className='text-muted-foreground'>{destino ? <strong>{destino}</strong> : 'Tu correo'} ya no recibirá nuestras campañas. Los mensajes de tus trámites (por ejemplo, confirmaciones) pueden seguir llegando.</p>
      </div>
    );
  }

  return (
    <div className='space-y-5'>
      <div className='space-y-2'>
        <h1 className='text-2xl font-bold'>¿Dejar de recibir nuestros correos?</h1>
        <p className='text-muted-foreground'>
          Vamos a dejar de enviar campañas a {destino ? <strong className='text-foreground'>{destino}</strong> : 'tu correo'}.
        </p>
      </div>
      <fieldset className='space-y-2'>
        <legend className='text-sm font-medium'>Cuéntanos por qué (opcional)</legend>
        {MOTIVOS.map((m) => (
          <label key={m} className='flex items-center gap-2 text-sm'>
            <input type='radio' name='motivo' className='h-4 w-4 accent-primary' checked={motivo === m} onChange={() => setMotivo(m)} />
            {m}
          </label>
        ))}
      </fieldset>
      {estado === 'error' ? <p className='text-sm text-destructive'>{error}</p> : null}
      <button
        type='button'
        disabled={estado === 'enviando'}
        onClick={() => void confirmar()}
        className='w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60'>
        {estado === 'enviando' ? 'Procesando…' : 'Confirmar baja'}
      </button>
    </div>
  );
}
