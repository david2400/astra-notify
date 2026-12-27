"use client";

import * as React from "react";
import { HiChevronDown, HiMagnifyingGlass, HiXMark } from "react-icons/hi2";
import { cn } from "@repo/ui/utils";
import { Link, usePathname } from "@/shared/i18n/routing";
import { NAV_GROUPS, esActiva, type NavGroup } from "@/shared/navegacion";

/** Quita tildes y mayusculas para buscar "campanas" y encontrar "Campañas". */
const normalizar = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

function Grupo({
  grupo,
  pathname,
  filtrando,
  onNavigate,
}: {
  grupo: NavGroup;
  pathname: string;
  filtrando: boolean;
  onNavigate?: () => void;
}) {
  // Id fijo, distinto en el lateral y en el cajon: useId puede cambiar entre servidor y cliente mientras Next compila.
  const id = `menu-${onNavigate ? "cajon" : "lateral"}-${normalizar(grupo.label)}`;
  const actual = grupo.options.some((o) => esActiva(o, pathname));
  // null = el usuario no lo ha tocado: se abre solo si contiene la pagina actual.
  const [elegido, setElegido] = React.useState<boolean | null>(null);
  const abierto = !grupo.plegable || filtrando || (elegido ?? actual);

  // Al entrar a una pagina del grupo se abre aunque se hubiera plegado antes.
  const [antes, setAntes] = React.useState(actual);
  if (antes !== actual) {
    setAntes(actual);
    if (actual) setElegido(null);
  }

  return (
    <div>
      {grupo.plegable ? (
        <button
          type='button'
          aria-expanded={abierto}
          aria-controls={id}
          onClick={() => setElegido(!abierto)}
          className='flex h-8 w-full items-center justify-between rounded-md px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'>
          {grupo.label}
          <HiChevronDown className={cn("h-4 w-4 transition-transform", abierto && "rotate-180")} aria-hidden='true' />
        </button>
      ) : (
        <p className='flex h-8 items-center px-3 text-xs font-medium text-muted-foreground'>{grupo.label}</p>
      )}
      <ul id={id} hidden={!abierto} className='space-y-0.5'>
        {grupo.options.map((o) => {
          const activa = esActiva(o, pathname);
          return (
            <li key={o.href}>
              <Link
                href={o.href}
                onClick={onNavigate}
                aria-current={activa ? "page" : undefined}
                className={cn(
                  "relative flex h-9 items-center gap-2.5 rounded-md px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:h-8",
                  activa
                    ? "bg-primary/10 font-medium text-primary before:absolute before:inset-y-0 before:-left-3 before:w-[3px] before:rounded-r before:bg-primary"
                    : "text-foreground hover:bg-muted",
                )}>
                <o.icon className={cn("h-4 w-4 shrink-0", !activa && "text-muted-foreground")} aria-hidden='true' />
                <span className='truncate'>{o.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Buscador y opciones del menu: el mismo contenido en el lateral y en el cajon del celular. */
export function MenuLateral({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const [busqueda, setBusqueda] = React.useState("");
  const q = normalizar(busqueda.trim());

  // Si el texto coincide con el grupo se muestran todas sus opciones; si no, solo las que coinciden.
  const grupos = NAV_GROUPS.map((g) =>
    !q || normalizar(g.label).includes(q) ? g : { ...g, options: g.options.filter((o) => normalizar(o.label).includes(q)) },
  ).filter((g) => g.options.length);

  return (
    <>
      <div className='relative'>
        <HiMagnifyingGlass
          className='pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground'
          aria-hidden='true'
        />
        <input
          type='search'
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && setBusqueda("")}
          placeholder='Buscar opción'
          aria-label='Buscar en el menú'
          className='h-9 w-full rounded-md border border-input bg-background pl-8 pr-8 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30 [&::-webkit-search-cancel-button]:hidden'
        />
        {busqueda ? (
          <button
            type='button'
            onClick={() => setBusqueda("")}
            aria-label='Limpiar búsqueda'
            className='absolute right-1.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground'>
            <HiXMark className='h-4 w-4' aria-hidden='true' />
          </button>
        ) : null}
      </div>
      <nav aria-label='Navegación principal' className='mt-3 space-y-3'>
        {grupos.map((g) => (
          <Grupo key={g.label} grupo={g} pathname={pathname} filtrando={Boolean(q)} onNavigate={onNavigate} />
        ))}
        {!grupos.length ? (
          <p className='px-3 py-4 text-sm text-muted-foreground'>Ninguna opción coincide con “{busqueda}”.</p>
        ) : null}
      </nav>
    </>
  );
}
