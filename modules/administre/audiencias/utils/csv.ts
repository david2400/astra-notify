/** @format */

/** Lee un CSV (RFC 4180: comillas, comillas dobles escapadas, saltos dentro de comillas). Detecta , ; o tabulador. */
export function leerCsv(texto: string): string[][] {
  const limpio = texto.replace(/^\uFEFF/, '');
  const primera = limpio.slice(0, limpio.indexOf('\n') === -1 ? limpio.length : limpio.indexOf('\n'));
  const candidatos = [',', ';', '\t'];
  const sep = candidatos.reduce((a, b) => (primera.split(b).length > primera.split(a).length ? b : a));
  const filas: string[][] = [];
  let fila: string[] = [];
  let campo = '';
  let comillas = false;
  for (let i = 0; i < limpio.length; i++) {
    const c = limpio[i]!;
    if (comillas) {
      if (c === '"') {
        if (limpio[i + 1] === '"') {
          campo += '"';
          i++;
        } else comillas = false;
      } else campo += c;
    } else if (c === '"') comillas = true;
    else if (c === sep) {
      fila.push(campo);
      campo = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && limpio[i + 1] === '\n') i++;
      fila.push(campo);
      campo = '';
      if (fila.some((x) => x.trim())) filas.push(fila);
      fila = [];
    } else campo += c;
  }
  fila.push(campo);
  if (fila.some((x) => x.trim())) filas.push(fila);
  return filas.map((f) => f.map((x) => x.trim()));
}

/** Destino de una columna del CSV. */
export type Destino = '' | 'email' | 'telefono' | 'nombre' | 'apellido' | 'documento' | `atributo:${string}`;

const ALIAS: Record<Exclude<Destino, '' | `atributo:${string}`>, RegExp> = {
  email: /^(e-?mail|correo( electr[oó]nico)?|mail)$/i,
  telefono: /^(tel[eé]fono|celular|m[oó]vil|phone|whatsapp)$/i,
  nombre: /^(nombres?|first ?name|primer nombre)$/i,
  apellido: /^(apellidos?|last ?name)$/i,
  documento: /^(documento|c[eé]dula|cc|nit|identificaci[oó]n|n[uú]mero de documento)$/i,
};

/** Nombre de atributo válido como variable de plantilla a partir del encabezado. */
export function nombreAtributo(encabezado: string): string {
  const base = encabezado
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 50);
  return /^[a-z]/.test(base) ? base : `campo_${base}`.slice(0, 50);
}

/** Propuesta inicial: campos conocidos por nombre; el resto como atributos. */
export function mapeoInicial(encabezados: string[]): Destino[] {
  const usados = new Set<string>();
  return encabezados.map((h) => {
    for (const [k, re] of Object.entries(ALIAS)) {
      if (re.test(h.trim()) && !usados.has(k)) {
        usados.add(k);
        return k as Destino;
      }
    }
    return h.trim() ? (`atributo:${nombreAtributo(h)}` as Destino) : '';
  });
}
