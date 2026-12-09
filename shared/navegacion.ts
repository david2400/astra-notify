/** @format */

import type { IconType } from "react-icons";
import { BiCog, BiEnvelope, BiGroup, BiHome, BiMessageSquareDetail } from "react-icons/bi";

/**
 * Menu principal de astra-notify: una sola definicion para la barra de navegacion y la pagina de
 * inicio. Los `href` NO llevan prefijo de idioma (el `Link` de next-intl lo agrega).
 * Mas adelante se puede reemplazar por el menu que devuelva access_control segun los
 * permisos del usuario (/auth/me/menu).
 */
export type NavLeaf = { label: string; href: string };
export type NavItem = {
  label: string;
  icon: IconType;
  /** Frase corta para la tarjeta de la pagina de inicio. */
  descripcion?: string;
  href?: string;
  options?: NavLeaf[];
};

export const NAV_ITEMS: NavItem[] = [
  {
    label: "Inicio",
    href: "/",
    icon: BiHome,
  },
  {
    label: "Notificaciones",
    icon: BiMessageSquareDetail,
    descripcion: "Envío de SMS y correo, individual o masivo, y su historial.",
    options: [
      { label: "Enviar SMS", href: "/notificaciones/sms" },
      { label: "Enviar correo", href: "/notificaciones/correo" },
      { label: "Historial", href: "/notificaciones/envios" },
    ],
  },
  {
    label: "Administración SMS",
    icon: BiCog,
    descripcion: "Proveedores, cuentas, rutas y plantillas del gateway de SMS.",
    options: [
      { label: "Resumen", href: "/administre/sms" },
      { label: "Proveedores", href: "/administre/sms/proveedores" },
      { label: "Cuentas", href: "/administre/sms/cuentas" },
      { label: "Tipos de mensaje", href: "/administre/sms/tipos-mensaje" },
      { label: "Servicios por proveedor", href: "/administre/sms/servicios" },
      { label: "Rutas", href: "/administre/sms/rutas" },
      { label: "Plantillas", href: "/administre/sms/plantillas" },
    ],
  },
  {
    label: "Administración Email",
    icon: BiEnvelope,
    descripcion: "Envíos, proveedores (Gmail, Brevo), cuentas, rutas y plantillas del gateway de email.",
    options: [
      { label: "Resumen", href: "/administre/email" },
      { label: "Envíos", href: "/administre/email/envios" },
      { label: "Proveedores", href: "/administre/email/proveedores" },
      { label: "Cuentas", href: "/administre/email/cuentas" },
      { label: "Tipos de mensaje", href: "/administre/email/tipos-mensaje" },
      { label: "Servicios por proveedor", href: "/administre/email/servicios" },
      { label: "Rutas", href: "/administre/email/rutas" },
      { label: "Plantillas", href: "/administre/email/plantillas" },
      { label: "Campañas", href: "/administre/email/campanas" },
      { label: "Marca y componentes", href: "/administre/email/marca" },
      { label: "Imágenes", href: "/administre/email/imagenes" },
    ],
  },
  {
    label: "Audiencias",
    icon: BiGroup,
    descripcion: "Contactos, listas y bajas para las campañas.",
    options: [
      { label: "Contactos", href: "/administre/audiencias/contactos" },
      { label: "Listas", href: "/administre/audiencias/listas" },
      { label: "Bajas y supresiones", href: "/administre/audiencias/supresiones" },
    ],
  },
];
