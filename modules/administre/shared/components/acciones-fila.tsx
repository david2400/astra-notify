/** @format */

'use client';

import { Fragment, type ReactNode } from 'react';
import { HiOutlineEllipsisHorizontal } from 'react-icons/hi2';
import { Buttons } from '@repo/ui/buttons/scenes';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@repo/ui/menu/scenes/dropdown-menu';
import { cn } from '@repo/ui/utils';
import { Link } from '@/shared/i18n/routing';

export interface AccionFila {
  label: string;
  /** Navega a esta ruta (en vez de onSelect). */
  href?: string;
  onSelect?: () => void;
  /** Acción destructiva o de desactivación: va al final del menú, en rojo y separada. */
  peligro?: boolean;
  disabled?: boolean;
}

interface AccionesFilaProps {
  /** Acción principal, visible como botón de icono (p. ej. Editar). */
  principal: AccionFila & { icon: ReactNode };
  /** Resto de acciones, dentro del menú "⋯". */
  acciones?: AccionFila[];
  /** Muestra el indicador de carga en el botón del menú mientras se procesa la fila. */
  cargando?: boolean;
}

const BOTON_ICONO = 'h-8 w-8 rounded-md p-0 text-muted-foreground hover:text-foreground';

/**
 * Acciones de una fila de tabla, como el concepto de diseño: un botón de icono para la acción
 * principal y un menú "⋯" (DropdownMenu de @repo/ui) con las demás. Cada acción conserva su
 * manejador o su ruta; solo cambia la presentación.
 */
export function AccionesFila({ principal, acciones = [], cargando = false }: AccionesFilaProps) {
  const normales = acciones.filter((a) => !a.peligro);
  const peligrosas = acciones.filter((a) => a.peligro);

  return (
    <div className='flex items-center justify-end gap-1'>
      {principal.href ? (
        <Buttons variant='ghost' size='icon-sm' asChild className={BOTON_ICONO}>
          <Link href={principal.href} aria-label={principal.label} title={principal.label}>
            {principal.icon}
          </Link>
        </Buttons>
      ) : (
        <Buttons
          variant='ghost'
          size='icon-sm'
          className={BOTON_ICONO}
          aria-label={principal.label}
          title={principal.label}
          disabled={principal.disabled}
          onClick={principal.onSelect}>
          {principal.icon}
        </Buttons>
      )}
      {acciones.length ? (
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Buttons variant='ghost' size='icon-sm' className={BOTON_ICONO} loading={cargando} aria-label='Más acciones' title='Más acciones'>
              {cargando ? null : <HiOutlineEllipsisHorizontal className='h-5 w-5' aria-hidden='true' />}
            </Buttons>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' sideOffset={4} className='min-w-[11rem] p-1'>
            {[normales, peligrosas].map((grupo, i) =>
              grupo.length ? (
                <Fragment key={i}>
                  {i === 1 && normales.length ? <DropdownMenuSeparator /> : null}
                  {grupo.map((a) =>
                    a.href ? (
                      <DropdownMenuItem key={a.label} asChild disabled={a.disabled} className='px-2.5 py-2 text-sm'>
                        <Link href={a.href}>{a.label}</Link>
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem
                        key={a.label}
                        disabled={a.disabled}
                        onSelect={a.onSelect}
                        className={cn('px-2.5 py-2 text-sm', a.peligro && 'text-destructive focus:text-destructive')}>
                        {a.label}
                      </DropdownMenuItem>
                    ),
                  )}
                </Fragment>
              ) : null,
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </div>
  );
}
