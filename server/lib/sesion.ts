import 'server-only';

import { cache } from 'react';

/**
 * Sesión del usuario. Una página hace varias consultas al backend y cada una necesita el token: con cache() la cookie
 * se descifra una sola vez por página. En las server actions cache() no comparte nada y se lee en cada llamada.
 * No usar dentro de auth.ts (esperaría su propio resultado). Import dinámico: auth.ts importa server-fetch.
 */
export const sesionActual = cache(async () => {
  const { auth } = await import('@/auth');
  return auth();
});
