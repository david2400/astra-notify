/** Resumen de la página de inicio (dashboard): actividad de los últimos 7 días y proveedores. */

export interface IDiaEnvios {
  /** yyyy-MM-dd, día en hora de Colombia. */
  fecha: string;
  /** null = el gateway no respondió. */
  sms: number | null;
  correo: number | null;
}

/** Valor de hoy y de ayer (para la variación). null = sin datos. */
export interface IComparativo {
  hoy: number | null;
  ayer: number | null;
}

export interface IProveedorResumen {
  canal: 'SMS' | 'Correo';
  codigo: string;
  nombre: string;
  activo: boolean;
  implementado: boolean;
}

export interface IResumenInicio {
  envios: IComparativo;
  exitosos: IComparativo;
  fallidos: IComparativo;
  proveedores: IProveedorResumen[] | null;
  serie: IDiaEnvios[];
  /** Fuentes que no respondieron (para avisar que el dato es parcial). */
  sinDatos: Array<'sms_gateway' | 'email_gateway' | 'proveedores'>;
}
