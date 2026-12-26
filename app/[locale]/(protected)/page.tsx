/** @format */

import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { HiOutlineChatBubbleBottomCenterText, HiOutlineEnvelope } from "react-icons/hi2";
import { Buttons } from "@repo/ui/buttons/scenes";
import { EncabezadoPagina } from "@/components/layout/encabezado-pagina";
import { SectionShell } from "@/components/layout/section-shell";
import { Canales, CanalesSkeleton, ListaSkeleton, RequiereAtencion, UltimosEnvios } from "@/modules/inicio";
import { Link } from "@/shared/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Titles" });
  return {
    title: t("home"),
    description: "Estado de los canales, últimos envíos y configuración por revisar.",
  };
}

/**
 * Pagina de inicio: que esta en curso, que fallo y que falta configurar. El encabezado sale de
 * inmediato y cada bloque llega cuando responde su gateway, asi uno lento no detiene a los demas.
 */
export default function HomePage() {
  return (
    <SectionShell sinMigas className='gap-6 pt-6'>
      <EncabezadoPagina
        title='Inicio'
        actions={
          <>
            <Buttons asChild size='sm' variant='outline'>
              <Link href='/notificaciones/correo'>
                <HiOutlineEnvelope aria-hidden='true' />
                Enviar correo
              </Link>
            </Buttons>
            <Buttons asChild size='sm'>
              <Link href='/notificaciones/sms'>
                <HiOutlineChatBubbleBottomCenterText aria-hidden='true' />
                Enviar SMS
              </Link>
            </Buttons>
          </>
        }
      />
      <Suspense fallback={<CanalesSkeleton />}>
        <Canales />
      </Suspense>
      <div className='grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]'>
        <Suspense fallback={<ListaSkeleton />}>
          <UltimosEnvios />
        </Suspense>
        <Suspense fallback={<ListaSkeleton filas={3} />}>
          <RequiereAtencion />
        </Suspense>
      </div>
    </SectionShell>
  );
}
