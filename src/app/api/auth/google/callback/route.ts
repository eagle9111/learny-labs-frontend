import { NextRequest, NextResponse } from 'next/server';

const CREDENTIAL_COOKIE = 'learny_google_redirect';
const CALLBACK_PATH = '/api/auth/google/callback';

// Google posts credentials here in redirect mode. Keep the ID token out of URLs
// and browser storage; the login page exchanges it through the existing backend.
export async function POST(request: NextRequest) {
  const failure = () => NextResponse.redirect(new URL('/login?google=error', request.url), 303);
  let form: FormData;
  try { form = await request.formData(); } catch { return failure(); }
  const csrfCookie = request.cookies.get('g_csrf_token')?.value;
  const csrfBody = form.get('g_csrf_token');
  const credential = form.get('credential');
  if (!csrfCookie || typeof csrfBody !== 'string' || csrfCookie !== csrfBody ||
      typeof credential !== 'string' || !credential || credential.length > 3500) {
    return failure();
  }
  const response = NextResponse.redirect(new URL('/login?google=complete', request.url), 303);
  response.headers.set('Cache-Control', 'no-store');
  response.cookies.set(CREDENTIAL_COOKIE, credential, {
    httpOnly: true,
    secure: new URL(request.url).protocol === 'https:',
    sameSite: 'lax',
    path: CALLBACK_PATH,
    maxAge: 60,
  });
  return response;
}

export async function GET(request: NextRequest) {
  const site = request.headers.get('sec-fetch-site');
  if (site !== 'same-origin') {
    return NextResponse.json({ message: 'Invalid sign-in request.' }, { status: 403 });
  }
  const credential = request.cookies.get(CREDENTIAL_COOKIE)?.value;
  const response = NextResponse.json(
    credential ? { credential } : { message: 'Google sign-in expired. Please try again.' },
    { status: credential ? 200 : 401, headers: { 'Cache-Control': 'no-store' } },
  );
  response.cookies.set(CREDENTIAL_COOKIE, '', { httpOnly: true, path: CALLBACK_PATH, maxAge: 0 });
  return response;
}
