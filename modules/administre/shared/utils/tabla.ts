/** @format */

import type { ITable, ITableLabels } from '@repo/ui/table/models';

/** Textos en español del DataTable de @repo/ui (prop `labels`). */
export const ETIQUETAS_TABLA: ITableLabels = {
  search: 'Buscar en la tabla…',
  page: 'Página',
  of: 'de',
  previous: 'Anterior',
  next: 'Siguiente',
  results: (filtrados, total) =>
    filtrados === total ? `${total} ${total === 1 ? 'resultado' : 'resultados'}` : `${filtrados} de ${total} resultados`,
  showing: (desde, hasta, total) => `Mostrando ${desde}–${hasta} de ${total}`,
};

/**
 * Props comunes de las tablas de administración (como el concepto de diseño): textos en
 * español, conteo de resultados en la barra y paginación numerada. Uso: `<DataTable {...PROPS_TABLA} … />`.
 */
export const PROPS_TABLA = {
  labels: ETIQUETAS_TABLA,
  showCount: true,
  paginationVariant: 'numbered',
} satisfies Pick<ITable<unknown>, 'labels' | 'showCount' | 'paginationVariant'>;
