import { useEffect, useRef } from 'react';

/** Datos del servidor que ya se mostraron: al volver con el botón Atrás el router entrega los mismos objetos. */
const mostrados = new WeakSet<object>();

/**
 * Ejecuta `cargar` cada vez que cambian los filtros (`cargar` debe venir de useCallback), salvo la primera vez
 * si el servidor ya entregó esos datos. Si la pantalla se reabre con datos ya mostrados, sí vuelve a consultar,
 * porque pudieron cambiar mientras tanto.
 *
 * @param iniciales datos que trajo el servidor; null si no los trajo o si su consulta falló.
 * @param espera pausa en ms antes de consultar (búsquedas que cambian con cada tecla).
 */
export function useCargaConIniciales(cargar: () => Promise<void>, iniciales: object | null | undefined, espera = 0) {
  const primera = useRef(cargar);
  const recibidos = useRef(iniciales);
  const vigentes = useRef<boolean | null>(null);

  // router.refresh() entrega objetos nuevos sin volver a montar la pantalla: también cuentan como mostrados.
  useEffect(() => {
    if (iniciales && iniciales !== recibidos.current) mostrados.add(iniciales);
  }, [iniciales]);

  useEffect(() => {
    if (vigentes.current === null) {
      const datos = recibidos.current;
      vigentes.current = Boolean(datos) && !mostrados.has(datos as object);
      if (datos) mostrados.add(datos);
    }
    if (vigentes.current && cargar === primera.current) return;
    if (!espera) {
      void cargar();
      return;
    }
    const t = setTimeout(() => void cargar(), espera);
    return () => clearTimeout(t);
  }, [cargar, espera]);
}
