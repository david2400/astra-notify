/** @format */

import { ErrorCargaBase } from '@/modules/administre/shared';

/** Error al leer datos en el servidor: notificacion (configuración) o email_gateway (plantillas y envíos). */
export function ErrorCarga({ recurso, detalle }: { recurso: string; detalle?: string }) {
  return (
    <ErrorCargaBase
      recurso={recurso}
      detalle={detalle}
      ayuda='Verifica que notificacion (NOTIFICACION_API_URL) esté arriba; las plantillas y envíos vienen de email_gateway a través de notificacion.'
    />
  );
}
