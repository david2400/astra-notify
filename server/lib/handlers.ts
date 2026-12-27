import { ServerApiError } from '@/server/lib/types';
import { type ActionResult } from '@/server/lib/types/action.type';

const SESION_VENCIDA =
    'Tu sesión venció. Inicia sesión en otra pestaña y vuelve a intentarlo aquí.';

/** serverFetch lanza la redirección al login cuando el backend responde 401. */
function esRedireccion(error: unknown): boolean {
    const digest = (error as { digest?: unknown } | null)?.digest;
    return typeof digest === 'string' && digest.startsWith('NEXT_REDIRECT');
}

export function handleError(error: unknown): ActionResult<never> {
    // En una acción no se redirige: saldría de la pantalla y se perdería lo escrito (p. ej. un envío o una plantilla).
    if (esRedireccion(error)) {
        return { success: false, error: SESION_VENCIDA, status: 401 };
    }

    // Handle ServerApiError specifically
    if (error instanceof ServerApiError) {
        // The message is already properly extracted by handleResponse
        // Just return it in the ActionResult format
        return { 
            success: false, 
            error: error.message, 
            status: error.status 
        };
    }
    
    // Handle generic Error objects
    if (error instanceof Error) {
        return { 
            success: false, 
            error: error.message 
        };
    }
    
    // Handle unknown error types
    const message = typeof error === 'string' ? error : 'Error inesperado';
    return { 
        success: false, 
        error: message 
    };
}
