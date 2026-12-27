/** @format */

import type { CategoriaComponente } from '@/server/domains/administre/email/disenos/types';

/** Categorías con las que se guardan los componentes reutilizables del editor. */
export const CATEGORIAS_COMPONENTE: { value: CategoriaComponente; label: string }[] = [
  { value: 'ENCABEZADO', label: 'Encabezado' },
  { value: 'CONTENIDO', label: 'Contenido' },
  { value: 'ACCION', label: 'Llamado a la acción' },
  { value: 'DATOS', label: 'Datos' },
  { value: 'PIE', label: 'Pie de página' },
  { value: 'OTRO', label: 'Otro' },
];
