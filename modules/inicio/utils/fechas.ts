/** @format */

const ZONA = 'America/Bogota';
const CON_ZONA = /(Z|[+-]\d{2}:?\d{2})$/;

/** sms_gateway guarda la hora local sin zona; email_gateway, UTC. */
export function momento(canal: 'SMS' | 'Correo', valor?: string | null): number {
  if (!valor) return 0;
  const iso = valor.replace(' ', 'T');
  const t = new Date(CON_ZONA.test(iso) ? iso : `${iso}${canal === 'SMS' ? '-05:00' : 'Z'}`).getTime();
  return Number.isNaN(t) ? 0 : t;
}

// Node y el navegador separan «p. m.» con espacios Unicode distintos y eso rompe la hidratación: se dejan normales.
export const horaCorta = (t: number) =>
  t ? new Date(t).toLocaleString('es-CO', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: ZONA }).replace(/\s/g, ' ') : '--';

/** Hace 24 horas en el formato que filtra cada gateway. */
export function hace24h() {
  const d = new Date(Date.now() - 24 * 60 * 60 * 1000);
  d.setSeconds(0, 0);
  return { sms: `${d.toLocaleString('sv-SE', { timeZone: ZONA }).replace(' ', 'T')}`, email: d.toISOString() };
}
