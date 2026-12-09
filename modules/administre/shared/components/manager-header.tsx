/** @format */

'use client';

import type { ReactNode } from 'react';
import { HiOutlinePlus } from 'react-icons/hi2';
import { BiSearch } from 'react-icons/bi';
import { Buttons } from '@repo/ui/buttons/scenes';
import { Input } from '@repo/ui/inputs/scenes/input';
import { Label } from '@repo/ui/label/scenes/label';

interface ManagerHeaderProps {
  icon: ReactNode;
  title: string;
  description: string;
  /** Texto del botón principal (crear). Sin texto no se muestra. */
  actionLabel?: string;
  onAction?: () => void;
  /** Buscador local sobre la tabla. */
  search?: { value: string; onChange: (value: string) => void; placeholder: string };
  /** Filtros extra a la derecha del buscador. */
  filters?: ReactNode;
}

/** Encabezado común de cada pantalla de administración: título, botón crear, buscador y filtros. */
export function ManagerHeader({ icon, title, description, actionLabel, onAction, search, filters }: ManagerHeaderProps) {
  return (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
        <div className='flex min-w-0 items-start gap-3'>
          <div
            aria-hidden='true'
            className='grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-primary/15 bg-accent text-primary [&_svg]:h-5 [&_svg]:w-5'>
            {icon}
          </div>
          <div className='min-w-0'>
            <h2 className='text-lg font-semibold tracking-tight text-foreground'>{title}</h2>
            <p className='mt-0.5 text-sm leading-relaxed text-muted-foreground'>{description}</p>
          </div>
        </div>
        {actionLabel && onAction ? (
          <Buttons className='shrink-0' onClick={onAction}>
            <HiOutlinePlus className='h-4 w-4' aria-hidden='true' />
            {actionLabel}
          </Buttons>
        ) : null}
      </div>

      {search || filters ? (
        <div className='flex flex-col gap-3 rounded-lg border border-border bg-muted/40 p-3 md:flex-row md:flex-wrap md:items-end'>
          {search ? (
            <div className='w-full max-w-sm space-y-1.5'>
              <Label htmlFor='admin-search' className='text-xs'>
                Buscar
              </Label>
              <div className='relative'>
                <BiSearch aria-hidden='true' className='pointer-events-none absolute left-2.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
                <Input
                  id='admin-search'
                  value={search.value}
                  onChange={(event) => search.onChange(event.target.value)}
                  placeholder={search.placeholder}
                  className='h-9 pl-8'
                />
              </div>
            </div>
          ) : null}
          {filters}
        </div>
      ) : null}
    </div>
  );
}
