import type { SweetAlertOptions, SweetAlertResult } from 'sweetalert2';

/** Eventos con los que un Modal de @repo/ui detecta que se salió de él y se cierra. */
const SALIDAS_DEL_MODAL = ['focusin', 'pointerdown'] as const;

/**
 * Abre un diálogo de SweetAlert2. La librería se descarga la primera vez que se usa: así no pesa en la carga de
 * cada pantalla. No importar 'sweetalert2' de forma estática en otros archivos, o vuelve a la carga inicial.
 *
 * Si hay un Modal abierto, sigue abierto debajo: SweetAlert está fuera de él, y sin esto el Modal se cerraría al
 * recibir el aviso el foco, un clic o Escape, y se perdería lo escrito en el formulario.
 */
export async function abrirDialogo(opciones: SweetAlertOptions): Promise<SweetAlertResult> {
  const { default: Swal } = await import('sweetalert2');
  return Swal.fire({
    ...opciones,
    // Atiende el teclado antes que el Modal: Escape cierra solo el aviso.
    keydownListenerCapture: true,
    willOpen: (popup) => {
      for (const evento of SALIDAS_DEL_MODAL) popup.parentElement?.addEventListener(evento, (e) => e.stopPropagation());
      opciones.willOpen?.(popup);
    },
  });
}
