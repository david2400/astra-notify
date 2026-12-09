/** @format */

'use client';

import { SubNav } from '@/modules/navegacion';

const SECCIONES = [
  { label: 'Contactos', href: '/administre/audiencias/contactos' },
  { label: 'Listas', href: '/administre/audiencias/listas' },
  { label: 'Bajas y supresiones', href: '/administre/audiencias/supresiones' },
];

export function AudienciasNav() {
  return <SubNav items={SECCIONES} ariaLabel='Audiencias' />;
}
