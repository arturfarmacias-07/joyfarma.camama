import { Link } from "@tanstack/react-router";
import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { CATEGORIES } from "@/data/categories";
import { STORE, whatsappLink } from "@/config/store";
import { LEGAL_PAGES } from "@/data/legal";
import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t bg-secondary">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">
            {STORE.legalName}. {STORE.tagline}
          </p>
          <ul className="space-y-2 text-sm">
            <li className="flex gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
              <a href={STORE.mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-primary">
                {STORE.address.line1}, {STORE.address.city}, {STORE.address.country}
              </a>
            </li>
            <li className="flex gap-2">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
              Farmácia {STORE.hours.toLowerCase()}
            </li>
            <li className="flex gap-2">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
              <a href={STORE.phoneHref} className="hover:text-primary">
                {STORE.phoneDisplay}
              </a>
            </li>
            <li className="flex gap-2">
              <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-action" aria-hidden />
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="hover:text-primary">
                WhatsApp +244 {STORE.phoneDisplay}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="eyebrow mb-4 font-sans text-muted-foreground">Categorias</h2>
          <ul className="space-y-2.5 text-sm">
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link to="/categoria/$slug" params={{ slug: c.slug }} className="hover:text-primary">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="eyebrow mb-4 font-sans text-muted-foreground">Ajuda</h2>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link to="/como-encomendar" className="hover:text-primary">
                Como encomendar
              </Link>
            </li>
            <li>
              <Link to="/perguntas-frequentes" className="hover:text-primary">
                Perguntas frequentes
              </Link>
            </li>
            <li>
              <Link to="/contactos" className="hover:text-primary">
                Contactos e localização
              </Link>
            </li>
            <li>
              <Link to="/carrinho" className="hover:text-primary">
                O meu carrinho
              </Link>
            </li>
            <li>
              <Link to="/a-minha-lista" className="hover:text-primary">
                A minha lista
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="eyebrow mb-4 font-sans text-muted-foreground">Informação legal</h2>
          <ul className="space-y-2.5 text-sm">
            {LEGAL_PAGES.map((p) => (
              <li key={p.slug}>
                <Link to="/legal/$slug" params={{ slug: p.slug }} className="hover:text-primary">
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t">
        <div className="container-page flex flex-col gap-1 py-5 text-xs text-muted-foreground md:flex-row md:justify-between">
          <span>
            © {new Date().getFullYear()} {STORE.legalName}
          </span>
          <span>As encomendas só ficam confirmadas após resposta da equipa Joyfarma.</span>
        </div>
      </div>
    </footer>
  );
}
