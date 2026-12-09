/** @format */

/**
 * Clase de los campos nativos (<input>, <select>) que no usan el Input de @repo/ui (filtros
 * en línea, listas dinámicas). Mismo aspecto que Input y NativeSelect: superficie de tarjeta,
 * borde de input, sombra mínima y anillo de foco del token `ring`.
 */
export const CLASE_CAMPO =
  'h-9 rounded-md border border-input bg-card px-3 text-sm text-foreground shadow-[var(--shadow-xs)] outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/80 hover:border-muted-foreground/45 focus-visible:border-ring focus-visible:shadow-[0_0_0_3px_hsl(var(--ring)/0.16)] disabled:cursor-not-allowed disabled:opacity-60';
