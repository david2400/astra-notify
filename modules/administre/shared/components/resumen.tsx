/** @format */

import { BiChevronRight } from 'react-icons/bi';
import { HiOutlineExclamationTriangle } from 'react-icons/hi2';
import { Alert, AlertDescription, AlertTitle } from '@repo/ui/alerts/scenes/alert';
import { Card } from '@repo/ui/card/scenes/card';
import { cn } from '@repo/ui/utils';
import { Link } from '@/shared/i18n/routing';

/** Clases que llevan el Card de @repo/ui a la densidad de los resúmenes. */
const CARD = 'gap-1 rounded-lg border-border bg-card p-4 shadow-[var(--shadow-xs)] backdrop-blur-none transition-[border-color,box-shadow] group-hover:border-primary/40 group-hover:shadow-[var(--shadow-sm)]';

/** Problemas de configuración que harían fallar envíos (Alert de @repo/ui). No se muestra si no hay ninguno. */
export function AlertaConfiguracion({ alertas }: { alertas: string[] }) {
  if (!alertas.length) return null;
  return (
    <Alert role='status' className='border-warning/35 bg-warning/5 px-4 py-3.5'>
      <HiOutlineExclamationTriangle aria-hidden='true' className='text-[hsl(30_80%_38%)] dark:text-warning' />
      <AlertTitle className='line-clamp-none'>
        Revisa la configuración · {alertas.length} {alertas.length === 1 ? 'punto' : 'puntos'}
      </AlertTitle>
      <AlertDescription>
        <ul className='list-disc space-y-1 pl-4 marker:text-muted-foreground/50'>
          {alertas.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      </AlertDescription>
    </Alert>
  );
}

/** Indicador numérico enlazado (p. ej. estado de la cola), sobre el Card de @repo/ui. */
export function KpiCard({ label, valor, href, alerta = false }: { label: string; valor: number | null; href: string; alerta?: boolean }) {
  const enAlerta = alerta && (valor ?? 0) > 0;
  return (
    <Link href={href} className='focus-ring group rounded-lg'>
      <Card className={CARD}>
        <span className='flex items-center justify-between text-sm text-muted-foreground'>
          {label}
          <BiChevronRight className='h-4 w-4 text-muted-foreground/50 transition group-hover:translate-x-0.5 group-hover:text-primary' aria-hidden='true' />
        </span>
        <span className={cn('text-2xl font-semibold tabular-nums tracking-tight', enAlerta ? 'text-destructive' : 'text-foreground')}>
          {valor === null ? '—' : valor.toLocaleString('es-CO')}
        </span>
      </Card>
    </Link>
  );
}

/** Tarjeta de un módulo de configuración con su conteo de registros, sobre el Card de @repo/ui. */
export function ModuloCard({
  label,
  descripcion,
  href,
  valor,
}: {
  label: string;
  descripcion: string;
  href: string;
  /** undefined: el módulo no tiene conteo; null: no se pudo leer. */
  valor?: number | null;
}) {
  return (
    <Link href={href} className='focus-ring group rounded-lg'>
      <Card className={cn(CARD, 'h-full gap-1.5')}>
        <span className='flex items-start justify-between gap-3'>
          <span className='text-sm font-semibold text-foreground group-hover:text-primary'>{label}</span>
          {valor !== undefined ? (
            <span className='rounded-md bg-muted px-2 py-0.5 text-sm font-semibold tabular-nums text-foreground'>{valor === null ? '—' : valor}</span>
          ) : (
            <BiChevronRight className='h-4 w-4 text-muted-foreground/50 transition group-hover:translate-x-0.5 group-hover:text-primary' aria-hidden='true' />
          )}
        </span>
        <span className='text-sm leading-relaxed text-muted-foreground'>{descripcion}</span>
      </Card>
    </Link>
  );
}
