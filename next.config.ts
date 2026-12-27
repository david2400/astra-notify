import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./shared/i18n/request.ts');

const shouldEmitStandalone = process.env.NEXT_OUTPUT_STANDALONE === 'true';

// Origen de la biblioteca de imágenes (S3 o su CDN). Se lee al compilar; sin él, la biblioteca muestra las originales.
const origenImagenes = process.env.NEXT_PUBLIC_IMAGENES_ORIGEN ? new URL(process.env.NEXT_PUBLIC_IMAGENES_ORIGEN) : null;

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // swcMinify: true,
  output: shouldEmitStandalone ? 'standalone' : undefined,
  transpilePackages: ['@repo/ui'],
  images: {
    remotePatterns: origenImagenes
      ? [{ protocol: origenImagenes.protocol === 'http:' ? 'http' : 'https', hostname: origenImagenes.hostname, port: origenImagenes.port, pathname: '/**' }]
      : [],
  },
  experimental: {
    // Envíos masivos (hasta 5000 destinatarios) y adjuntos de correo en Base64 (máx. 20 MB) viajan por server actions.
    serverActions: { bodySizeLimit: '30mb' },
    // Volver a una pantalla vista hace menos de 30 s no consulta el backend. Por eso toda acción que cambie datos
    // debe llamar a router.refresh() (descarta esta caché) o la pantalla mostraría lo anterior.
    staleTimes: { dynamic: 30 },
  },
  eslint: {
    // Por defecto Next sólo analiza app/, components/, lib/, pages/ y src/:
    // 'modules' y 'server' (la mayor parte del código) quedaban sin lint.
    dirs: ['app', 'components', 'lib', 'modules', 'server', 'shared', 'store'],
  },
};

export default withNextIntl(nextConfig);
