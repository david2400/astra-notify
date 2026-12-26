/** @format */

'use client';

import type { ReactNode } from 'react';
import { HiOutlinePlus } from 'react-icons/hi2';
import { Buttons } from '@repo/ui/buttons/scenes';
import { EncabezadoPagina } from '@/components/layout/encabezado-pagina';

interface ManagerHeaderProps {
  title: string;
  description: string;
  /** Texto del botón principal (crear). Sin texto no se muestra. */
  actionLabel?: string;
  onAction?: () => void;
  /** Filtros de la página, en una línea bajo el título. */
  filters?: ReactNode;
}

/** Encabezado común de cada pantalla de administración: título, botón crear y filtros. */
export function ManagerHeader({ title, description, actionLabel, onAction, filters }: ManagerHeaderProps) {
  return (
    <div className='flex flex-col gap-4'>
      <EncabezadoPagina
        title={title}
        description={description}
        actions={
          actionLabel && onAction ? (
            <Buttons size='sm' leftIcon={<HiOutlinePlus className='h-4 w-4' aria-hidden='true' />} onClick={onAction}>
              {actionLabel}
            </Buttons>
          ) : null
        }
      />
      {filters ? <div className='flex flex-wrap items-end gap-3'>{filters}</div> : null}
    </div>
  );
}
