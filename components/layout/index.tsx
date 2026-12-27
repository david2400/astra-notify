/** @format */

import { Fragment, type ReactNode } from "react";
import { Nav } from "@components/navbar/scenes";
import { usuarioActual } from "@/server/domains/auth/contexto";
import { Toaster } from "@repo/ui/toasts/scenes/toaster";

/**
 * Estructura común de la aplicación: menú lateral y contenido.
 *
 * Es un Server Component: sólo compone. `Nav` y `Toaster` declaran por su
 * cuenta el límite de cliente, así que no hace falta enviar este archivo al
 * navegador.
 */
export const Layout = async ({ children }: { children: ReactNode }) => {
  // Se lee aquí y no con una acción al montar el menú: además de ahorrar una petición por carga, esa acción se
  // cruzaba con la redirección al login (sesión vencida) y el router de Next fallaba con el error 310 de React.
  const usuario = await usuarioActual().catch(() => null);
  return (
    <>
      <div className='min-h-screen lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]'>
        <Nav usuario={usuario} />
        <main id='main-content' className='min-w-0'>
          {/* La clave no sobra: si la página aún se está recibiendo, React 19 reintenta el elemento que la contiene, y
              cuando ese elemento es una etiqueta HTML da un falso error de hidratación (418) y redibuja todo. */}
          <Fragment key='pagina'>{children}</Fragment>
        </main>
      </div>
      <Toaster />
    </>
  );
};
