"use client";

import type { ReactNode } from "react";
import { Sheet, SheetContent, SheetTitle } from "@repo/ui/sheets/scenes/sheet";

interface PanelLateralProps {
  titulo: string;
  abierto: boolean;
  onCerrar: () => void;
  children: ReactNode;
}

/** Detalle a la derecha del listado: se consulta una fila sin perder el lugar en la tabla. */
export function PanelLateral({ titulo, abierto, onCerrar, children }: PanelLateralProps) {
  return (
    <Sheet open={abierto} onOpenChange={(o) => !o && onCerrar()}>
      <SheetContent aria-describedby={undefined} className='w-full gap-0 bg-card sm:max-w-xl'>
        <SheetTitle className='shrink-0 border-b border-border px-5 py-4 text-base font-semibold text-foreground'>{titulo}</SheetTitle>
        <div className='min-h-0 flex-1 overflow-y-auto px-5 py-4'>{children}</div>
      </SheetContent>
    </Sheet>
  );
}
