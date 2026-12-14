import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseConfig, isSupabaseConfigured } from "@/lib/supabase/config";

/** Rutas que requieren sesión activa. */
const PROTECTED_PREFIXES = ["/dashboard", "/oportunidades/guardadas", "/admin"];

/** Rutas de autenticación: un usuario con sesión es redirigido al panel. */
const GUEST_ONLY_ROUTES = ["/login", "/registro", "/recuperar"];

/**
 * Proxy de DOCENTIA (antes middleware en Next.js 16).
 *
 * 1. Refresca la sesión de Supabase en cada navegación privada.
 * 2. Redirige al login cuando no hay sesión en rutas protegidas.
 * 3. Evita que un usuario autenticado vuelva a las pantallas de login/registro.
 *
 * La autorización definitiva siempre se valida en el servidor (requireUser)
 * y en PostgreSQL mediante RLS.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Sin credenciales de Supabase, la app funciona en modo demostración de UI:
  // las páginas privadas muestran el aviso de configuración.
  if (!isSupabaseConfigured()) {
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });
  const { url, anonKey } = getSupabaseConfig();

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // getClaims valida la firma del JWT sin ida y vuelta al servidor de Auth.
  const { data, error } = await supabase.auth.getClaims();
  const isAuthenticated = !error && Boolean(data?.claims?.sub);

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (isProtected && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    const redirectResponse = NextResponse.redirect(loginUrl);
    // Conserva cookies que Supabase haya podido limpiar.
    response.cookies.getAll().forEach((cookie) => redirectResponse.cookies.set(cookie));
    return redirectResponse;
  }

  if (isAuthenticated && GUEST_ONLY_ROUTES.includes(pathname)) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Todas las rutas excepto archivos estáticos y assets de Next.js.
     */
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|css|js|woff2?)$).*)",
  ],
};
