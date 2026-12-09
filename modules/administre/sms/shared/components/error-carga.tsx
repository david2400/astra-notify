/** @format */

import { ErrorCargaBase } from '@/modules/administre/shared';

/** Error al leer datos en el servidor: notificacion (configuración) o sms_gateway (plantillas). */
export function ErrorCarga({ recurso, detalle }: { recurso: string; detalle?: string }) {
  return (
    <ErrorCargaBase
      recurso={recurso}
      detalle={detalle}
      ayuda='Verifica que notificacion (NOTIFICACION_API_URL) esté arriba; las plantillas vienen de sms_gateway a través de notificacion.'
    />
  );
}
