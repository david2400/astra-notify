/** @format */

'use client';

import { useCallback, useEffect, useState } from 'react';

const PAUSA_MIN_MS = 700;
const PAUSA_MAX_MS = 15_000;
/** Pasado este tiempo se deja de consultar solo; el usuario puede reanudar. */
const LIMITE_MS = 10 * 60_000;
/** Consultas fallidas seguidas antes de detenerse y mostrar el error. */
const FALLOS_MAX = 3;

/**
 * Consulta el avance de un envío mientras `activo`. La pausa crece con el tiempo transcurrido (10 %, entre 0,7 y
 * 15 s), no consulta con la pestaña oculta y se pone al día al volver a ella.
 * `consultar` debe ser estable (useCallback), guarda lo que recibe y devuelve el error, o null si todo fue bien.
 */
export function useAvanceEnvio(activo: boolean, consultar: () => Promise<string | null>) {
  const [detenido, setDetenido] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!activo || detenido) return;
    const inicio = Date.now();
    let vivo = true;
    let ocupado = false;
    let fallos = 0;
    let t: ReturnType<typeof setTimeout>;

    const programar = () => {
      t = setTimeout(() => void ciclo(), Math.min(PAUSA_MAX_MS, Math.max(PAUSA_MIN_MS, (Date.now() - inicio) / 10)));
    };
    const ciclo = async () => {
      if (document.hidden || ocupado) return;
      ocupado = true;
      const fallo = await consultar().catch(() => 'No se pudo consultar el avance.');
      ocupado = false;
      if (!vivo) return;
      fallos = fallo ? fallos + 1 : 0;
      if (fallos >= FALLOS_MAX || Date.now() - inicio > LIMITE_MS) {
        setError(fallo);
        setDetenido(true);
        return;
      }
      programar();
    };
    const alCambiarVisibilidad = () => {
      if (document.hidden) return;
      clearTimeout(t);
      void ciclo();
    };

    document.addEventListener('visibilitychange', alCambiarVisibilidad);
    programar();
    return () => {
      vivo = false;
      clearTimeout(t);
      document.removeEventListener('visibilitychange', alCambiarVisibilidad);
    };
  }, [activo, detenido, consultar]);

  const reanudar = useCallback(() => {
    setError(null);
    setDetenido(false);
  }, []);

  return { detenido, error, reanudar };
}
