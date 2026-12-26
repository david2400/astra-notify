/** @format */

import { TiraEstados, type EstadoContado } from '@/components/estado/tira-estados';
import { buscarEnviosEmail } from '@/server/domains/administre/email/envios';
import { buscarEnviosSms } from '@/server/domains/notificaciones/sms';
import { hace24h } from '../utils/fechas';

/** null = el gateway no respondió: se muestra "—" y el resto de la página sigue. */
const total = (r: Promise<{ total_elements: number }>) => r.then((p) => p.total_elements).catch(() => null);

function Canal({ titulo, estados }: { titulo: string; estados: EstadoContado[] }) {
  return (
    <section aria-label={titulo} className='space-y-2'>
      <h2 className='text-sm font-semibold text-foreground'>{titulo}</h2>
      <TiraEstados estados={estados} />
    </section>
  );
}

/** Lo que está en curso en cada canal y lo que falló en las últimas 24 horas. */
export async function Canales() {
  const desde = hace24h();
  const [smsProceso, smsEnviados, smsFallidos, pendientes, reintento, fallidos] = await Promise.all([
    total(buscarEnviosSms({ estado: 'EN_PROCESO', size: 1 })),
    total(buscarEnviosSms({ estado: 'ENVIADO', desde: desde.sms, size: 1 })),
    total(buscarEnviosSms({ estado: 'FALLIDO', desde: desde.sms, size: 1 })),
    total(buscarEnviosEmail({ estado: 'PENDIENTE', size: 1 })),
    total(buscarEnviosEmail({ estado: 'REINTENTO', size: 1 })),
    total(buscarEnviosEmail({ estado: 'FALLIDO', desde: desde.email, size: 1 })),
  ]);
  const SMS = '/notificaciones/envios';
  const CORREO = '/notificaciones/envios/correo';
  return (
    <div className='grid gap-4 xl:grid-cols-2'>
      <Canal
        titulo='SMS'
        estados={[
          { etiqueta: 'En proceso', tono: 'proceso', valor: smsProceso, href: `${SMS}?estado=EN_PROCESO` },
          { etiqueta: 'Enviados, 24 h', tono: 'exito', valor: smsEnviados, href: `${SMS}?estado=ENVIADO&desde=${desde.sms}` },
          { etiqueta: 'Fallidos, 24 h', tono: 'error', valor: smsFallidos, href: `${SMS}?estado=FALLIDO&desde=${desde.sms}` },
        ]}
      />
      <Canal
        titulo='Correo'
        estados={[
          { etiqueta: 'Pendientes', tono: 'neutro', valor: pendientes, href: `${CORREO}?estado=PENDIENTE` },
          { etiqueta: 'En reintento', tono: 'aviso', valor: reintento, href: `${CORREO}?estado=REINTENTO` },
          { etiqueta: 'Fallidos, 24 h', tono: 'error', valor: fallidos, href: `${CORREO}?estado=FALLIDO&desde=${encodeURIComponent(desde.email)}` },
        ]}
      />
    </div>
  );
}
