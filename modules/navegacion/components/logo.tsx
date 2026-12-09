/** @format */

import { cn } from "@repo/ui/utils";

/**
 * Isotipo de Astra Notify: una estrella de cuatro puntas (astra) sobre un
 * cuadro con el color primario. SVG inline para que herede el tema y no
 * dependa de un archivo en /public.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden='true'
      className={cn(
        "grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground shadow-[var(--shadow-sm)]",
        className,
      )}>
      <svg viewBox='0 0 24 24' className='h-[58%] w-[58%]' fill='currentColor'>
        <path d='M12 1.5c.5 4.9 2.6 7.6 9 10.5-6.4 2.9-8.5 5.6-9 10.5-.5-4.9-2.6-7.6-9-10.5 6.4-2.9 8.5-5.6 9-10.5Z' />
      </svg>
    </span>
  );
}

/** Isotipo + nombre del producto. */
export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoMark className={inverted ? "bg-white/15 text-white ring-1 ring-white/25" : undefined} />
      <span
        className={cn(
          "text-[15px] font-semibold tracking-tight",
          inverted ? "text-white" : "text-foreground",
        )}>
        Astra Notify
      </span>
    </span>
  );
}
