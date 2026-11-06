import { Link, useRouterState } from "@tanstack/react-router";
import { Home, LayoutGrid, MessageCircle, Search, ShoppingBag } from "lucide-react";
import { whatsappLink } from "@/config/store";
import { useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";

export function MobileBottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { count, ready } = useCart();

  const item = (active: boolean) =>
    cn(
      "flex h-full flex-1 flex-col items-center justify-center gap-0.5 text-[0.6875rem] font-medium transition-colors",
      active ? "text-primary" : "text-muted-foreground",
    );

  return (
    <nav
      aria-label="Navegação rápida"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 backdrop-blur md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex h-16 items-stretch">
        <Link to="/" className={item(pathname === "/")} aria-current={pathname === "/" ? "page" : undefined}>
          <Home className="h-5 w-5" aria-hidden />
          Início
        </Link>
        <Link to="/categorias" className={item(pathname.startsWith("/categoria"))}>
          <LayoutGrid className="h-5 w-5" aria-hidden />
          Categorias
        </Link>
        <Link to="/pesquisa" search={{ q: "" }} className={item(pathname === "/pesquisa")}>
          <Search className="h-5 w-5" aria-hidden />
          Pesquisar
        </Link>
        <Link to="/carrinho" className={item(pathname === "/carrinho")}>
          <span className="relative">
            <ShoppingBag className="h-5 w-5" aria-hidden />
            {ready && count > 0 && (
              <span className="absolute -right-2.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-action px-1 text-[0.625rem] font-bold text-action-foreground">
                {count > 99 ? "99+" : count}
              </span>
            )}
          </span>
          Carrinho
        </Link>
        <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className={cn(item(false), "text-action")}>
          <MessageCircle className="h-5 w-5" aria-hidden />
          WhatsApp
        </a>
      </div>
    </nav>
  );
}
