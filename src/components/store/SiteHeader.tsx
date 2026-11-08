import { Link, useRouterState } from "@tanstack/react-router";
import { Heart, MessageCircle, Phone, ShoppingBag } from "lucide-react";
import { usePersonal } from "@/lib/personal";
import { CATEGORIES } from "@/data/categories";
import { STORE, whatsappLink } from "@/config/store";
import { useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { SearchBox } from "./SearchBox";

function CartButton() {
  const { count, ready } = useCart();
  return (
    <Link
      to="/carrinho"
      className="relative grid h-11 w-11 place-items-center rounded-lg text-primary transition-colors hover:bg-accent"
      aria-label={ready && count > 0 ? `Carrinho, ${count} ${count === 1 ? "item" : "itens"}` : "Carrinho"}
    >
      <ShoppingBag className="h-6 w-6" aria-hidden />
      {ready && count > 0 && (
        <span
          key={count}
          className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-action px-1 text-[0.6875rem] font-bold text-action-foreground animate-pop"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}

function ListButton() {
  const { favorites, ready } = usePersonal();
  const n = ready ? favorites.length : 0;
  return (
    <Link
      to="/a-minha-lista"
      className="relative grid h-11 w-11 place-items-center rounded-lg text-primary transition-colors hover:bg-accent"
      aria-label={n > 0 ? `A minha lista, ${n} ${n === 1 ? "produto" : "produtos"}` : "A minha lista"}
    >
      <Heart className={cn("h-6 w-6", n > 0 && "fill-current")} aria-hidden />
      {n > 0 && (
        <span className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary-deep px-1 text-[0.6875rem] font-bold text-primary-foreground">
          {n > 99 ? "99+" : n}
        </span>
      )}
    </Link>
  );
}

export function SiteHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const search = useRouterState({ select: (s) => s.location.search as { q?: string } });
  const hideHeaderSearch = pathname === "/";

  return (
    <>
      <div className="hidden bg-primary-deep text-hero-muted md:block">
        <div className="container-page flex h-9 items-center justify-between text-xs">
          <span className="inline-flex items-center gap-2">
            <span className="status-dot" aria-hidden />
            Farmácia {STORE.hours.toLowerCase()} · {STORE.address.line1}, {STORE.address.city}
          </span>
          <span>Encomendas preparadas no site e confirmadas pela equipa no WhatsApp</span>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
        <div className="container-page flex h-16 items-center gap-3 md:h-[4.5rem] md:gap-6">
          <Logo />
          <div className="hidden flex-1 md:block">
            <SearchBox initialQuery={pathname === "/pesquisa" ? (search.q ?? "") : ""} />
          </div>
          <div className="ml-auto flex items-center gap-1 md:ml-0 md:gap-2">
            <a
              href={STORE.phoneHref}
              className="hidden h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium text-foreground hover:bg-accent lg:inline-flex"
            >
              <Phone className="h-4 w-4 text-primary" aria-hidden />
              {STORE.phoneDisplay}
            </a>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-action px-3 text-sm font-semibold text-action-foreground transition-colors hover:bg-action-hover md:px-4"
              aria-label="Falar com a Joyfarma no WhatsApp"
            >
              <MessageCircle className="h-5 w-5" aria-hidden />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>
            <ListButton />
            <CartButton />
          </div>
        </div>
        {!hideHeaderSearch && (
          <div className="container-page pb-3 md:hidden">
            <SearchBox initialQuery={pathname === "/pesquisa" ? (search.q ?? "") : ""} />
          </div>
        )}
      </header>

      <nav aria-label="Categorias" className="border-b bg-background">
        <ul className="container-page no-scrollbar flex gap-1 overflow-x-auto py-2 md:gap-2">
          {CATEGORIES.map((c) => {
            const active = pathname === `/categoria/${c.slug}`;
            return (
              <li key={c.slug} className="shrink-0">
                <Link
                  to="/categoria/$slug"
                  params={{ slug: c.slug }}
                  className={cn(
                    "inline-flex h-9 items-center rounded-full px-3.5 text-sm font-medium transition-colors",
                    active ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-accent hover:text-primary",
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  {c.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
