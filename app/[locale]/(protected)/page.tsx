/** @format */

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { Suspense } from "react";
import { MenuInicio } from "@/modules/inicio/components/menu-inicio";
import { Dashboard, DashboardCargando } from "@/modules/inicio/components/dashboard";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Titles" });
  return {
    title: t("home"),
    description: "Todos los módulos de Astra Notify en un solo lugar.",
  };
}

/**
 * Pagina de inicio: dashboard (KPIs de hoy, envios de 7 dias y proveedores), accesos rapidos y
 * todos los menus con buscador. El dashboard va en Suspense: la pagina se pinta al instante y
 * las cifras llegan cuando responden los gateways (con el timeout de server-fetch).
 */
export default async function HomePage() {
  const session = await auth();
  const nombre = session?.user?.name ?? session?.user?.username ?? null;
  return (
    <MenuInicio
      nombre={nombre}
      dashboard={
        <Suspense fallback={<DashboardCargando />}>
          <Dashboard />
        </Suspense>
      }
    />
  );
}
