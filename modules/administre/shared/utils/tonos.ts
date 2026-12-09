/** @format */

export type Tono = 'success' | 'danger' | 'warning' | 'info' | 'primary' | 'neutral';

/**
 * Clases de color para el `Badge` de @repo/ui según el significado del estado.
 * El texto va oscurecido sobre el fondo tenue para cumplir contraste AA, y el
 * estado siempre se escribe (el color nunca es el único portador).
 */
export const TONO_BADGE: Record<Tono, string> = {
  success: 'border-success/25 bg-success/10 text-[hsl(152_60%_26%)] dark:text-[hsl(152_55%_62%)]',
  danger: 'border-destructive/25 bg-destructive/10 text-[hsl(0_70%_40%)] dark:text-[hsl(0_80%_72%)]',
  warning: 'border-warning/30 bg-warning/10 text-[hsl(30_80%_30%)] dark:text-[hsl(38_90%_66%)]',
  info: 'border-info/25 bg-info/10 text-[hsl(199_80%_30%)] dark:text-[hsl(199_80%_70%)]',
  primary: 'border-primary/25 bg-primary/10 text-[hsl(222_65%_42%)] dark:text-[hsl(222_90%_78%)]',
  neutral: 'border-border bg-muted text-muted-foreground',
};

/** "REBOTE_SUAVE" → "Rebote suave". */
export const estadoLegible = (estado: string) => {
  const t = estado.replace(/_/g, ' ').toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
};
