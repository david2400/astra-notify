"use client";

import { useRef, type ReactNode } from "react";
import type { IconType } from "react-icons";
import { HiEllipsisHorizontal } from "react-icons/hi2";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@repo/ui/menu/scenes/dropdown-menu";
import { Spinner } from "@repo/ui/spinners/scenes/spinner";
import { EnlaceFila } from "@/components/enlaces/enlace-fila";

/** Aspecto del botón visible de una fila, para usarlo también en un enlace. */
export const claseAccionFila =
  "inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-md border border-input bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export interface OpcionFila {
  label: string;
  icon?: IconType;
  /** Enlace interno, o una acción con `onSelect`. */
  href?: string;
  onSelect?: () => void;
  /** Desactivar o eliminar: van al final, separadas y en rojo. */
  peligro?: boolean;
}

interface AccionesFilaProps {
  /** Nombre del registro, para que el menú se anuncie con él. */
  registro: string;
  /** La acción más usada, siempre visible. */
  principal: { label: string; href?: string; onSelect?: () => void };
  opciones: OpcionFila[];
  /** Hay una acción de esta fila en curso. */
  ocupado?: boolean;
}

/** Acciones de una fila: la principal a la vista y el resto en un menú, para no llenar la tabla de botones. */
export function AccionesFila({ registro, principal, opciones, ocupado = false }: AccionesFilaProps) {
  const pendiente = useRef<(() => void) | undefined>(undefined);
  const normales = opciones.filter((o) => !o.peligro);
  const peligrosas = opciones.filter((o) => o.peligro);

  const item = (o: OpcionFila): ReactNode => {
    const contenido = (
      <>
        {o.icon ? <o.icon aria-hidden='true' /> : null}
        {o.label}
      </>
    );
    return o.href ? (
      <DropdownMenuItem key={o.label} asChild>
        <EnlaceFila href={o.href}>{contenido}</EnlaceFila>
      </DropdownMenuItem>
    ) : (
      <DropdownMenuItem key={o.label} variant={o.peligro ? "destructive" : "default"} onSelect={() => (pendiente.current = o.onSelect)}>
        {contenido}
      </DropdownMenuItem>
    );
  };

  return (
    <div className='flex items-center gap-1.5 md:justify-end'>
      {principal.href ? (
        <EnlaceFila href={principal.href} className={claseAccionFila}>
          {principal.label}
        </EnlaceFila>
      ) : (
        <button type='button' className={claseAccionFila} onClick={principal.onSelect}>
          {principal.label}
        </button>
      )}
      {opciones.length ? (
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <button
              type='button'
              disabled={ocupado}
              aria-busy={ocupado || undefined}
              aria-label={`Más acciones de ${registro}`}
              className='grid h-8 w-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-muted'>
              {ocupado ? <Spinner className='size-4' /> : <HiEllipsisHorizontal className='h-5 w-5' aria-hidden='true' />}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align='end'
            // La acción espera a que el menú devuelva el foco a su botón: si abre un diálogo antes, ese
            // cambio de foco cuenta como salir del diálogo y lo cierra.
            onCloseAutoFocus={() => {
              const accion = pendiente.current;
              pendiente.current = undefined;
              if (accion) setTimeout(accion);
            }}>
            {normales.map(item)}
            {normales.length && peligrosas.length ? <DropdownMenuSeparator /> : null}
            {peligrosas.map(item)}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </div>
  );
}
