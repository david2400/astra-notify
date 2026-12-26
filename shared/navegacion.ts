/** @format */

import type { IconType } from "react-icons";
import {
  HiOutlineAdjustmentsHorizontal,
  HiOutlineArrowsRightLeft,
  HiOutlineChartBarSquare,
  HiOutlineChatBubbleBottomCenterText,
  HiOutlineClock,
  HiOutlineDocumentText,
  HiOutlineEnvelope,
  HiOutlineHome,
  HiOutlineInboxStack,
  HiOutlineKey,
  HiOutlineMegaphone,
  HiOutlineNoSymbol,
  HiOutlinePhoto,
  HiOutlineQueueList,
  HiOutlineServerStack,
  HiOutlineSwatch,
  HiOutlineTag,
  HiOutlineUsers,
} from "react-icons/hi2";

/**
 * Menu principal de astra-notify: una sola definicion para el menu lateral, el cajon del celular y
 * las migas de cada pagina. Los `href` NO llevan prefijo de idioma (el `Link` de next-intl lo agrega).
 * Mas adelante se puede reemplazar por el menu que devuelva access_control segun los
 * permisos del usuario (/auth/me/menu).
 */
export type NavLeaf = {
  label: string;
  href: string;
  icon: IconType;
  /** Solo se marca activo en su ruta exacta (hay otras opciones debajo de ella). */
  exacto?: boolean;
};

export type NavGroup = {
  label: string;
  /** Los grupos largos se pliegan; el de la pagina actual siempre se abre. */
  plegable?: boolean;
  options: NavLeaf[];
};

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Envíos",
    options: [
      { label: "Inicio", href: "/", icon: HiOutlineHome, exacto: true },
      { label: "Enviar SMS", href: "/notificaciones/sms", icon: HiOutlineChatBubbleBottomCenterText },
      { label: "Enviar correo", href: "/notificaciones/correo", icon: HiOutlineEnvelope },
      { label: "Historial", href: "/notificaciones/envios", icon: HiOutlineClock },
    ],
  },
  {
    label: "Audiencias",
    options: [
      { label: "Contactos", href: "/administre/audiencias/contactos", icon: HiOutlineUsers },
      { label: "Listas", href: "/administre/audiencias/listas", icon: HiOutlineQueueList },
      { label: "Bajas y supresiones", href: "/administre/audiencias/supresiones", icon: HiOutlineNoSymbol },
    ],
  },
  {
    label: "Email",
    plegable: true,
    options: [
      { label: "Resumen", href: "/administre/email", icon: HiOutlineChartBarSquare, exacto: true },
      { label: "Envíos y entrega", href: "/administre/email/envios", icon: HiOutlineInboxStack },
      { label: "Campañas", href: "/administre/email/campanas", icon: HiOutlineMegaphone },
      { label: "Plantillas", href: "/administre/email/plantillas", icon: HiOutlineDocumentText },
      { label: "Marca y componentes", href: "/administre/email/marca", icon: HiOutlineSwatch },
      { label: "Imágenes", href: "/administre/email/imagenes", icon: HiOutlinePhoto },
      { label: "Rutas", href: "/administre/email/rutas", icon: HiOutlineArrowsRightLeft },
      { label: "Cuentas", href: "/administre/email/cuentas", icon: HiOutlineKey },
      { label: "Proveedores", href: "/administre/email/proveedores", icon: HiOutlineServerStack },
      { label: "Tipos de mensaje", href: "/administre/email/tipos-mensaje", icon: HiOutlineTag },
      { label: "Servicios", href: "/administre/email/servicios", icon: HiOutlineAdjustmentsHorizontal },
    ],
  },
  {
    label: "SMS",
    plegable: true,
    options: [
      { label: "Resumen", href: "/administre/sms", icon: HiOutlineChartBarSquare, exacto: true },
      { label: "Plantillas", href: "/administre/sms/plantillas", icon: HiOutlineDocumentText },
      { label: "Rutas", href: "/administre/sms/rutas", icon: HiOutlineArrowsRightLeft },
      { label: "Cuentas", href: "/administre/sms/cuentas", icon: HiOutlineKey },
      { label: "Proveedores", href: "/administre/sms/proveedores", icon: HiOutlineServerStack },
      { label: "Tipos de mensaje", href: "/administre/sms/tipos-mensaje", icon: HiOutlineTag },
      { label: "Servicios", href: "/administre/sms/servicios", icon: HiOutlineAdjustmentsHorizontal },
    ],
  },
];

/** `pathname` sin idioma: el de `usePathname` de next-intl. */
export function esActiva({ href, exacto }: NavLeaf, pathname: string) {
  return pathname === href || (!exacto && pathname.startsWith(`${href}/`));
}

/** Grupo y opcion de la pagina actual, para las migas. */
export function ubicacion(pathname: string) {
  for (const grupo of NAV_GROUPS) {
    const opcion = grupo.options.find((o) => esActiva(o, pathname));
    if (opcion) return { grupo, opcion };
  }
  return null;
}
