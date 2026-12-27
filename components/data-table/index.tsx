"use client";

import * as React from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type FilterFn,
} from "@tanstack/react-table";
import { HiArrowDown, HiArrowUp, HiMagnifyingGlass } from "react-icons/hi2";
import { Buttons } from "@repo/ui/buttons/scenes";
import { cn } from "@repo/ui/utils";

const FILAS = [10, 20, 50];

/** "Campañas" se encuentra escribiendo "campanas". */
const normalizar = (v: unknown) => String(v ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

const contiene: FilterFn<unknown> = (fila, columna, valor) => normalizar(fila.getValue(columna)).includes(normalizar(valor).trim());

interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  /** Ejemplo de lo que se puede buscar, p. ej. "Buscar por código o nombre". */
  buscar?: string;
  /** Ancho desde el que la tabla se desplaza en vez de comprimirse. En celular cada fila pasa a ficha. */
  anchoMinimo?: number;
}

/**
 * Listado de administración: búsqueda, orden y paginación en el navegador, con los textos en español.
 * En pantallas angostas cada fila se muestra como una ficha con el nombre de la columna al lado del dato.
 */
export function DataTable<T>({ data, columns, buscar = "Buscar en la tabla", anchoMinimo = 880 }: DataTableProps<T>) {
  const [filtro, setFiltro] = React.useState("");
  const tabla = useReactTable({
    data,
    columns,
    state: { globalFilter: filtro },
    onGlobalFilterChange: setFiltro,
    globalFilterFn: contiene as FilterFn<T>,
    // Sin esto TanStack decide por el primer registro: si ahí el dato es nulo, la columna no se buscaría.
    getColumnCanGlobalFilter: () => true,
    initialState: { pagination: { pageSize: FILAS[0] } },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    // Guardar o activar una fila recarga los datos: no debe devolver a la primera página.
    autoResetPageIndex: false,
  });

  const total = tabla.getFilteredRowModel().rows.length;
  const { pageIndex, pageSize } = tabla.getState().pagination;
  const paginas = tabla.getPageCount();

  // Al filtrar o borrar puede quedar una página que ya no existe.
  React.useEffect(() => {
    if (pageIndex > 0 && pageIndex >= paginas) tabla.setPageIndex(Math.max(0, paginas - 1));
  }, [pageIndex, paginas, tabla]);

  const titulo = (id: string) => {
    const h = tabla.getColumn(id)?.columnDef.header;
    return typeof h === "string" ? h : undefined;
  };

  return (
    <div className='overflow-hidden rounded-lg border border-border bg-card'>
      <div className='flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3'>
        <div className='relative w-full sm:w-72'>
          <HiMagnifyingGlass
            className='pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground'
            aria-hidden='true'
          />
          <input
            type='search'
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            placeholder={buscar}
            aria-label={buscar}
            className='h-9 w-full rounded-md border border-input bg-background pl-8 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30'
          />
        </div>
        <p className='text-sm tabular-nums text-muted-foreground' aria-live='polite'>
          {filtro.trim() ? `${total} de ${data.length}` : `${total} ${total === 1 ? "registro" : "registros"}`}
        </p>
      </div>

      {total === 0 ? (
        <p className='px-4 py-10 text-center text-sm text-muted-foreground'>Nada coincide con “{filtro}”.</p>
      ) : (
        <div className='relative overflow-x-auto'>
          <table
            className='block w-full text-sm md:table md:min-w-(--ancho-tabla)'
            style={{ "--ancho-tabla": `${anchoMinimo}px` } as React.CSSProperties}>
            <thead className='hidden border-b border-border bg-muted/50 text-left text-xs text-muted-foreground md:table-header-group'>
              {tabla.getHeaderGroups().map((g) => (
                <tr key={g.id}>
                  {g.headers.map((h) => {
                    const orden = h.column.getIsSorted();
                    const contenido = flexRender(h.column.columnDef.header, h.getContext());
                    return (
                      <th
                        key={h.id}
                        scope='col'
                        aria-sort={orden === "asc" ? "ascending" : orden === "desc" ? "descending" : undefined}
                        className={cn("whitespace-nowrap px-4 py-2.5 font-medium", h.column.id === "acciones" && "text-right")}>
                        {h.column.getCanSort() ? (
                          <button
                            type='button'
                            onClick={h.column.getToggleSortingHandler()}
                            className='inline-flex items-center gap-1 rounded hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'>
                            {contenido}
                            {orden === "asc" ? <HiArrowUp className='h-4 w-4' aria-hidden='true' /> : null}
                            {orden === "desc" ? <HiArrowDown className='h-4 w-4' aria-hidden='true' /> : null}
                          </button>
                        ) : (
                          contenido
                        )}
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody className='block divide-y divide-border md:table-row-group'>
              {tabla.getRowModel().rows.map((fila) => (
                <tr key={fila.id} className='block px-4 py-3 transition-colors hover:bg-muted/40 md:table-row md:p-0'>
                  {fila.getVisibleCells().map((celda, i) => (
                    <td
                      key={celda.id}
                      data-titulo={i > 0 && celda.column.id !== "acciones" ? titulo(celda.column.id) : undefined}
                      className={cn(
                        "md:table-cell md:px-4 md:py-2.5 md:align-middle",
                        i === 0 || celda.column.id === "acciones"
                          ? "block py-1"
                          : "grid grid-cols-[7.5rem_minmax(0,1fr)] items-baseline gap-3 py-1 before:text-xs before:text-muted-foreground before:content-[attr(data-titulo)] md:before:hidden",
                      )}>
                      {flexRender(celda.column.columnDef.cell, celda.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data.length > FILAS[0]! ? (
        <div className='flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-2.5 text-sm text-muted-foreground'>
          <label className='flex items-center gap-2'>
            Filas
            <select
              value={pageSize}
              onChange={(e) => tabla.setPageSize(Number(e.target.value))}
              className='h-8 rounded-md border border-input bg-background px-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'>
              {FILAS.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <div className='flex items-center gap-2'>
            <span className='tabular-nums'>
              Página {pageIndex + 1} de {Math.max(1, paginas)}
            </span>
            <Buttons size='sm' variant='outline' disabled={!tabla.getCanPreviousPage()} onClick={() => tabla.previousPage()}>
              Anterior
            </Buttons>
            <Buttons size='sm' variant='outline' disabled={!tabla.getCanNextPage()} onClick={() => tabla.nextPage()}>
              Siguiente
            </Buttons>
          </div>
        </div>
      ) : null}
    </div>
  );
}
