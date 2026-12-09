import 'server-only';
import { cache } from 'react';
import { getEstadisticasEmail } from '../administre/email/envios';
import { getProveedoresEmail } from '../administre/email/proveedores';
import { getProveedores } from '../administre/sms/proveedores';
import { buscarEnviosSms } from '../notificaciones/sms';
import type { IComparativo, IDiaEnvios, IProveedorResumen, IResumenInicio } from './types';

/** Las métricas se agrupan por día en hora de Colombia (UTC-5), como en Seguimiento. */
const TZ_OFFSET = -300;
const DIAS = 7;

/** yyyy-MM-dd del día local `atras` días antes de hoy. */
function diaLocal(atras: number): string {
  const local = new Date(Date.now() + TZ_OFFSET * 60000 - atras * 86400000);
  return local.toISOString().slice(0, 10);
}

const valor = <T,>(r: PromiseSettledResult<T>): T | null => (r.status === 'fulfilled' ? r.value : null);
const suma = (...v: Array<number | null | undefined>) =>
  v.every((x) => x === null || x === undefined) ? null : v.reduce<number>((a, x) => a + (x ?? 0), 0);

/** Total de SMS de un día local, opcionalmente filtrado por estado (pide una sola fila: solo interesa el total). */
const totalSms = (dia: string, estado?: string) =>
  buscarEnviosSms({ desde: `${dia}T00:00:00`, hasta: `${dia}T23:59:59`, estado, page: 0, size: 1 }).then((p) => p.total_elements);

/**
 * Datos del dashboard de inicio. Todo en paralelo y tolerante a fallos: si un gateway no
 * responde (o vence el timeout de server-fetch), su parte queda en null y se informa en `sinDatos`.
 */
export const getResumenInicio = cache(async (): Promise<IResumenInicio> => {
  const dias = Array.from({ length: DIAS }, (_, i) => diaLocal(DIAS - 1 - i));
  const hoy = dias[DIAS - 1] ?? diaLocal(0);
  const ayer = dias[DIAS - 2] ?? diaLocal(1);
  const desdeUtc = new Date(Date.parse(`${dias[0]}T00:00:00Z`) - TZ_OFFSET * 60000).toISOString();

  const [email, provSms, provEmail, smsExitoHoy, smsExitoAyer, smsFalloHoy, smsFalloAyer, ...smsPorDia] = await Promise.allSettled([
    getEstadisticasEmail({ desde: desdeUtc, hasta: new Date().toISOString(), tz_offset: TZ_OFFSET }),
    getProveedores(),
    getProveedoresEmail(),
    totalSms(hoy, 'ENVIADO'),
    totalSms(ayer, 'ENVIADO'),
    totalSms(hoy, 'FALLIDO'),
    totalSms(ayer, 'FALLIDO'),
    ...dias.map((d) => totalSms(d)),
  ]);

  const stats = valor(email);
  const porFechaCorreo = new Map((stats?.serie ?? []).map((p) => [p.fecha, p]));
  const correoDia = (d: string) => (stats ? porFechaCorreo.get(d) ?? { total: 0, enviados: 0, fallidos: 0 } : null);
  const smsDia = smsPorDia.map((r) => valor(r));

  const serie: IDiaEnvios[] = dias.map((fecha, i) => ({ fecha, sms: smsDia[i] ?? null, correo: correoDia(fecha)?.total ?? null }));
  const comp = (h: number | null, a: number | null): IComparativo => ({ hoy: h, ayer: a });

  const sms = valor(provSms);
  const correo = valor(provEmail);
  const proveedores: IProveedorResumen[] | null =
    sms === null && correo === null
      ? null
      : [
          ...(sms ?? []).map((p) => ({ canal: 'SMS' as const, codigo: p.codigo, nombre: p.nombre, activo: !p.eliminado, implementado: p.implementado })),
          ...(correo ?? []).map((p) => ({ canal: 'Correo' as const, codigo: p.codigo, nombre: p.nombre, activo: !p.eliminado, implementado: p.implementado })),
        ];

  const sinDatos: IResumenInicio['sinDatos'] = [];
  if (smsDia.every((v) => v === null)) sinDatos.push('sms_gateway');
  if (!stats) sinDatos.push('email_gateway');
  if (proveedores === null) sinDatos.push('proveedores');

  return {
    envios: comp(suma(serie.at(-1)?.sms, serie.at(-1)?.correo), suma(serie.at(-2)?.sms, serie.at(-2)?.correo)),
    exitosos: comp(suma(valor(smsExitoHoy), correoDia(hoy)?.enviados), suma(valor(smsExitoAyer), correoDia(ayer)?.enviados)),
    fallidos: comp(suma(valor(smsFalloHoy), correoDia(hoy)?.fallidos), suma(valor(smsFalloAyer), correoDia(ayer)?.fallidos)),
    proveedores,
    serie,
    sinDatos,
  };
});
