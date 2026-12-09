import { NextResponse, type NextRequest } from 'next/server';
import { bajasRepository, TOKEN_BAJA } from '@/server/domains/bajas';

/**
 * Baja de un clic (RFC 8058): Gmail/Yahoo/Outlook hacen POST a la URL de List-Unsubscribe con el cuerpo
 * "List-Unsubscribe=One-Click". Un GET (algunos clientes antiguos o escáneres) solo redirige a la página, sin dar
 * de baja.
 */
export async function POST(_req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!TOKEN_BAJA.test(token)) return NextResponse.json({ ok: false }, { status: 404 });
  try {
    await bajasRepository.confirmar(token, 'Baja de un clic desde el cliente de correo');
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return NextResponse.redirect(new URL(`/es/baja/${encodeURIComponent(token)}`, req.nextUrl.origin), 303);
}
