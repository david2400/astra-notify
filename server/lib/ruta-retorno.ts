/**
 * Ruta a la que se vuelve despues de iniciar sesion. Solo rutas internas de astra-notify: empieza por
 * "/" y no por "//" ni "/\\" (evita redirecciones abiertas a otro sitio). Si no es valida, "/".
 */
/** Cabecera interna que pone el middleware con la pagina (y filtros) de esta peticion. Pasar siempre por rutaRetornoSegura. */
export const CABECERA_RUTA_ACTUAL = 'x-astra-notify-ruta';

export function rutaRetornoSegura(valor: string | null | undefined): string {
  if (!valor) return '/';
  const ruta = valor.trim();
  if (!ruta.startsWith('/') || ruta.startsWith('//') || ruta.startsWith('/\\') || ruta.includes('://')) return '/';
  if (/^\/(es|en)?\/?auth\//.test(ruta) || /\/auth\/login/.test(ruta)) return '/';
  return ruta.length > 2000 ? '/' : ruta;
}
