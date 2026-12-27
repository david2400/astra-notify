"use client";

import * as React from "react";
import { HiBars3, HiChevronUp, HiOutlineArrowRightStartOnRectangle } from "react-icons/hi2";
import { MenuModal } from "@repo/ui/modals/scenes/menu/menuModal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@repo/ui/menu/scenes/dropdown-menu";
import { Avatar, AvatarFallback } from "@repo/ui/avatar/scenes/avatar";
import { cn } from "@repo/ui/utils";
import { cerrarSesion, type IUsuarioActual } from "@/server/domains/auth/contexto";
import { Link } from "@/shared/i18n/routing";
import { ContextoMenu } from "./contexto-menu";
import { MenuLateral } from "./menu-lateral";

// El menu (rutas, iconos y textos) vive en shared/navegacion.ts: lo usan el lateral, el cajon y las migas.

/** Iniciales para el avatar: "Ana Prueba" -> "AP", "demo" -> "DE". */
function iniciales(nombre: string) {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (partes.length >= 2) return ((partes[0]?.[0] ?? "") + (partes[1]?.[0] ?? "")).toUpperCase();
  return (partes[0] ?? "?").slice(0, 2).toUpperCase();
}

/** `compacto`: solo el avatar (barra del celular). Sin él, la fila completa del pie del menú lateral. */
function ProfileMenu({ usuario, compacto = false }: { usuario: IUsuarioActual | null; compacto?: boolean }) {
  const [saliendo, startSalir] = React.useTransition();

  const nombre = usuario?.nombre ?? "Usuario";
  const contexto = [usuario?.empresa, usuario?.aplicacion].filter(Boolean).join(" · ");

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type='button'
          aria-label={`Abrir menú de la cuenta de ${nombre}`}
          className={cn(
            "flex items-center gap-2.5 rounded-md text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-muted",
            compacto ? "p-1" : "w-full px-2 py-1.5",
          )}>
          <Avatar className='h-8 w-8'>
            <AvatarFallback className='bg-primary/10 text-xs font-semibold text-primary'>{iniciales(nombre)}</AvatarFallback>
          </Avatar>
          {compacto ? null : (
            <>
              <span className='min-w-0 flex-1'>
                <span className='block truncate text-sm font-medium text-foreground'>{nombre}</span>
                {contexto ? <span className='block truncate text-xs text-muted-foreground'>{contexto}</span> : null}
              </span>
              <HiChevronUp className='h-4 w-4 shrink-0 text-muted-foreground' aria-hidden='true' />
            </>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-64 p-2' align={compacto ? 'end' : 'start'} side={compacto ? 'bottom' : 'top'}>
        <div className='flex items-center gap-3 px-3 py-2'>
          <Avatar className='h-10 w-10 border border-border/70'>
            <AvatarFallback className='bg-primary/10 text-sm font-semibold text-primary'>
              {iniciales(nombre)}
            </AvatarFallback>
          </Avatar>
          <div className='min-w-0'>
            <p className='truncate text-sm font-semibold text-foreground'>{nombre}</p>
            {usuario?.usuario && usuario.usuario !== nombre && (
              <p className='truncate text-xs text-muted-foreground'>@{usuario.usuario}</p>
            )}
            {contexto && <p className='truncate text-xs text-muted-foreground'>{contexto}</p>}
          </div>
        </div>
        {usuario?.roles?.length ? (
          <div className='flex flex-wrap gap-1 px-3 pb-2'>
            {usuario.roles.map((rol) => (
              <span
                key={rol}
                className='rounded-full border border-border/70 px-2 py-0.5 text-[11px] text-muted-foreground'>
                {rol}
              </span>
            ))}
          </div>
        ) : null}
        <DropdownMenuSeparator className='my-2' />
        <ContextoMenu />
        <DropdownMenuItem
          className='rounded-lg px-3 py-2 text-sm text-destructive focus:text-destructive'
          disabled={saliendo}
          onSelect={(e) => {
            // Se deja el menu abierto mientras se cierra la sesion (muestra "Cerrando sesión…").
            e.preventDefault();
            startSalir(() => cerrarSesion());
          }}>
          <HiOutlineArrowRightStartOnRectangle className='mr-2 h-4 w-4' aria-hidden='true' />
          {saliendo ? "Cerrando sesión…" : "Cerrar sesión"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Marca() {
  return (
    <Link
      href='/'
      className='flex items-center gap-2 rounded-md text-base font-semibold tracking-tight text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'>
      <span className='grid h-7 w-7 place-items-center rounded-md bg-primary text-sm font-bold text-primary-foreground' aria-hidden='true'>
        A
      </span>
      Astra Notify
    </Link>
  );
}

/** Menú lateral fijo en pantallas anchas; barra superior con cajón en las angostas. */
export function Nav({ usuario }: { usuario: IUsuarioActual | null }) {
  const [abierto, setAbierto] = React.useState(false);

  return (
    <>
      <a
        href='#main-content'
        className='sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground'>
        Saltar al contenido
      </a>

      <aside className='sticky top-0 hidden h-screen flex-col border-r border-border bg-card lg:flex'>
        <div className='flex h-14 shrink-0 items-center border-b border-border px-4'>
          <Marca />
        </div>
        <div className='min-h-0 flex-1 overflow-y-auto px-3 py-3'>
          <MenuLateral />
        </div>
        <div className='shrink-0 border-t border-border p-2'>
          <ProfileMenu usuario={usuario} />
        </div>
      </aside>

      <header className='sticky top-0 z-40 flex h-14 items-center gap-2 border-b border-border bg-card px-3 lg:hidden'>
        <button
          type='button'
          aria-label='Abrir menú principal'
          aria-expanded={abierto}
          onClick={() => setAbierto(true)}
          className='grid h-10 w-10 place-items-center rounded-md text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'>
          <HiBars3 className='h-6 w-6' aria-hidden='true' />
        </button>
        <Marca />
        <div className='ml-auto'>
          <ProfileMenu usuario={usuario} compacto />
        </div>
      </header>

      <MenuModal
        placement='left'
        open={abierto}
        onOpenChange={setAbierto}
        className='w-80'
        headerClassName='px-4 py-3'
        bodyClassName='min-h-0 flex-1 gap-0 overflow-y-auto px-3 py-3'
        title='Menú'>
        <MenuLateral onNavigate={() => setAbierto(false)} />
      </MenuModal>
    </>
  );
}
