/**
 * Título y descripción de cada página. Los usan la pantalla y su `loading.tsx`: así el título aparece al instante,
 * mientras llegan los datos, y es el mismo en los dos sitios.
 */

export const SMS_RESUMEN = {
  title: 'Resumen de SMS',
  description: 'Estado de la configuración del motor de envío de SMS.',
};

export const SMS_CUENTAS = {
  title: 'Cuentas',
  description: 'Credenciales, remitente y parámetros con los que se envía por cada proveedor.',
};

export const SMS_PLANTILLAS = {
  title: 'Plantillas',
  description: 'Textos con variables {{nombre}}. El gateway valida tipos, obligatorias y longitud antes de enviar.',
};

export const SMS_PROVEEDORES = {
  title: 'Proveedores',
  description: 'Integraciones de envío y sus timeouts. Cada proveedor necesita un módulo en sms_gateway.',
};

export const SMS_RUTAS = {
  title: 'Rutas',
  description: 'Por cada tipo de mensaje: qué cuentas se usan, en qué orden y con cuántos reintentos. La ruta CENTRAL atiende /v1/sms/send.',
};

export const SMS_SERVICIOS = {
  title: 'Servicios por proveedor',
  description: 'Marca los tipos de mensaje que atiende cada proveedor. Quitar uno que usan sus rutas no está permitido.',
};

export const SMS_TIPOS_MENSAJE = {
  title: 'Tipos de mensaje',
  description: 'Catálogo que usan las rutas, los servicios por proveedor y el campo tipo_mensaje de los envíos.',
};

export const EMAIL_RESUMEN = {
  title: 'Resumen de email',
  description: 'Estado de la cola y de la configuración del gateway de email.',
};

export const EMAIL_CUENTAS = {
  title: 'Cuentas',
  description: 'Remitente, credenciales (cifradas o por variable de entorno) y parámetros con los que se envía por cada proveedor.',
};

export const EMAIL_PLANTILLAS = {
  title: 'Plantillas',
  description: 'Diseña correos con el editor de arrastrar y soltar o en HTML, con variables {{nombre}}. Revisa su seguimiento: entregas, aperturas y clics.',
};

export const EMAIL_PROVEEDORES = {
  title: 'Proveedores',
  description: 'Integraciones de envío de email y sus timeouts. Cada código debe estar implementado en email_gateway (GMAIL, BREVO, MOCK).',
};

export const EMAIL_RUTAS = {
  title: 'Rutas',
  description: 'Por tipo de mensaje: qué cuentas se usan, en qué orden y con cuántos reintentos. La ruta CENTRAL atiende /v1/email/send; las de proveedor, /v1/email/proveedores/{proveedor}/send.',
};

export const EMAIL_SERVICIOS = {
  title: 'Servicios por proveedor',
  description: 'Marca los tipos de mensaje que atiende cada proveedor. El fallback solo pasa por proveedores con el mismo servicio.',
};

export const EMAIL_TIPOS_MENSAJE = {
  title: 'Tipos de mensaje',
  description: 'Catálogo que usan rutas, servicios y el campo tipo_mensaje de los envíos. La prioridad ordena la cola (1 sale primero).',
};

export const EMAIL_CAMPANAS = {
  title: 'Campañas',
  description: 'Envía una plantilla publicada a tus listas de contactos, ahora o programada. Las bajas y supresiones se excluyen solas y cada correo lleva su enlace para darse de baja.',
};

export const EMAIL_MARCA = {
  title: 'Marca y componentes',
  description: 'La identidad que usan las secciones prediseñadas del editor de plantillas y el botón "Aplicar marca". Los componentes guardados se reutilizan en cualquier plantilla.',
};

export const EMAIL_ENVIOS = {
  title: 'Envíos y entrega',
  description: 'Estadísticas de entrega de los últimos días e historial de la cola, con intentos por proveedor. Para una plantilla, abre su seguimiento desde Plantillas.',
};

export const EMAIL_IMAGENES = {
  title: 'Imágenes',
  description: 'Logos, banners y fotos para los correos. Se optimizan al subirlas (máx. 1200 px) y quedan en una URL permanente. Una imagen en uso no se puede borrar, pero sí archivar.',
};

export const CONTACTOS = {
  title: 'Contactos',
  description: 'Personas con los datos que usan las plantillas para personalizar. Agrúpalas en listas para enviarles campañas.',
};

export const LISTAS = {
  title: 'Listas',
  description: 'Grupos de contactos a los que se envían las campañas.',
};

export const SUPRESIONES = {
  title: 'Bajas y supresiones',
  description: 'Destinos que no reciben campañas: pidieron la baja, rebotaron o se bloquearon a mano.',
};

export const ENVIAR_SMS = {
  title: 'Enviar SMS',
};

export const ENVIAR_CORREO = {
  title: 'Enviar correo',
};
