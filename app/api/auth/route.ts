import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { password } = (await req.json()) as { password?: string };
    const expected = process.env.LOGIN_PASSWORD;
    if (!expected) {
      return NextResponse.json(
        { ok: false, error: 'LOGIN_PASSWORD no está configurada en las variables de entorno.' },
        { status: 500 }
      );
    }
    if (password === expected) {
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ ok: false, error: 'Contraseña incorrecta.' }, { status: 401 });
  } catch {
    return NextResponse.json({ ok: false, error: 'Error al validar acceso.' }, { status: 400 });
  }
}
