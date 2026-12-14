import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { siteConfig } from "@/config/site";

const productLinks = [
  { label: "Qué es DOCENTIA", href: "/#producto" },
  { label: "Oportunidades laborales", href: "/#oportunidades" },
  { label: "Herramientas docentes", href: "/#herramientas" },
  { label: "Beneficios", href: "/#para-docentes" },
];

const accountLinks = [
  { label: "Crear cuenta", href: "/registro" },
  { label: "Iniciar sesión", href: "/login" },
  { label: "Recuperar contraseña", href: "/recuperar" },
];

export function SiteFooter() {
  return (
    <footer className="bg-forest-deep text-cream">
      <div className="container-page grid gap-12 py-14 md:grid-cols-[1.3fr_1fr_1fr] md:py-16">
        <div className="max-w-sm">
          <Logo variant="light" size="md" />
          <p className="mt-5 font-display text-2xl leading-snug text-cream/95 italic">
            {siteConfig.tagline}.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-cream/65">
            Plataforma profesional para docentes de {siteConfig.country}. Comenzamos en {siteConfig.province} y
            diseñamos para incorporar nuevas jurisdicciones.
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-cream/50 uppercase">Producto</p>
          <ul className="mt-4 space-y-3">
            {productLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm text-cream/80 transition-colors hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-cream/50 uppercase">Tu cuenta</p>
          <ul className="mt-4 space-y-3">
            {accountLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm text-cream/80 transition-colors hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-3 py-6 text-xs leading-relaxed text-cream/55 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}. Todos los derechos reservados.
          </p>
          <p className="max-w-xl md:text-right">
            DOCENTIA no reemplaza a los organismos educativos oficiales: organiza información y complementa sus
            procedimientos.
          </p>
        </div>
      </div>
    </footer>
  );
}
