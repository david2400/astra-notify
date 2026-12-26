/** @format */

/** Fecha ISO del gateway (UTC) → texto local corto. */
export function fechaCorta(iso?: string | null): string {
  if (!iso) return '--';
  const fecha = new Date(iso.includes('T') || iso.endsWith('Z') ? iso : `${iso.replace(' ', 'T')}Z`);
  if (Number.isNaN(fecha.getTime())) return iso;
  // Node y el navegador separan «p. m.» con espacios Unicode distintos y eso rompe la hidratación: se dejan normales.
  return fecha.toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'medium' }).replace(/\s/g, ' ');
}
