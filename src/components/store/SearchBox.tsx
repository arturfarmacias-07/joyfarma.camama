import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, ImageOff, MessageCircle, Plus, Search, X } from "lucide-react";
import { toast } from "sonner";
import { PRODUCTS } from "@/data/catalog";
import { getCategory } from "@/data/categories";
import { searchCategories, searchProducts, normalize } from "@/lib/search";
import { formatKz, visiblePrice } from "@/lib/format";
import { useCart } from "@/lib/cart";
import { whatsappLink } from "@/config/store";
import { cn } from "@/lib/utils";
import { CategoryIcon } from "./CategoryIcon";

type Option =
  | { type: "category"; slug: string; label: string }
  | { type: "product"; slug: string }
  | { type: "all" }
  | { type: "request" };

interface SearchBoxProps {
  variant?: "header" | "hero";
  initialQuery?: string;
  autoFocus?: boolean;
  className?: string;
}

export function SearchBox({ variant = "header", initialQuery = "", autoFocus, className }: SearchBoxProps) {
  const navigate = useNavigate();
  const { addRequest } = useCart();
  const [q, setQ] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => setQ(initialQuery), [initialQuery]);

  const term = q.trim();
  const ready = normalize(term).length >= 2;
  const productHits = useMemo(() => (ready ? searchProducts(PRODUCTS, term).slice(0, 6) : []), [term, ready]);
  const categoryHits = useMemo(() => (ready ? searchCategories(term).slice(0, 2) : []), [term, ready]);

  const options: Option[] = useMemo(() => {
    if (!ready) return [];
    const list: Option[] = [
      ...categoryHits.map((c) => ({ type: "category" as const, slug: c.slug, label: c.name })),
      ...productHits.map((h) => ({ type: "product" as const, slug: h.product.slug })),
    ];
    if (productHits.length) list.push({ type: "all" });
    list.push({ type: "request" });
    return list;
  }, [ready, categoryHits, productHits]);

  useEffect(() => setActive(-1), [term]);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  function close() {
    setOpen(false);
    inputRef.current?.blur();
  }

  function goSearch() {
    if (!term) {
      inputRef.current?.focus();
      return;
    }
    close();
    navigate({ to: "/pesquisa", search: { q: term } });
  }

  function choose(o: Option) {
    if (o.type === "category") {
      close();
      navigate({ to: "/categoria/$slug", params: { slug: o.slug } });
    } else if (o.type === "product") {
      close();
      navigate({ to: "/produto/$slug", params: { slug: o.slug } });
    } else if (o.type === "all") {
      goSearch();
    } else {
      addRequest(term);
      toast.success(`«${term}» adicionado ao pedido`, {
        description: "A equipa confirma a disponibilidade pelo WhatsApp.",
        action: { label: "Ver carrinho", onClick: () => navigate({ to: "/carrinho" }) },
      });
      setQ("");
      close();
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(options.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(-1, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (open && active >= 0 && options[active]) choose(options[active]);
      else goSearch();
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  const showPanel = open && ready;
  const optionId = (i: number) => `${listId}-opt-${i}`;
  const hero = variant === "hero";

  return (
    <div ref={rootRef} className={cn("relative w-full", className)}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          goSearch();
        }}
        className={cn(
          "flex items-center gap-2 rounded-xl border bg-background transition-shadow focus-within:border-primary focus-within:shadow-soft",
          hero ? "h-14 border-transparent pl-4 pr-1.5 shadow-lift" : "h-11 border-input pl-3 pr-1",
        )}
      >
        <Search className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
        <label htmlFor={`${listId}-input`} className="sr-only">
          Pesquisar produto, marca ou categoria
        </label>
        <input
          ref={inputRef}
          id={`${listId}-input`}
          type="search"
          inputMode="search"
          autoComplete="off"
          enterKeyHint="search"
          autoFocus={autoFocus}
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? optionId(active) : undefined}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Pesquisar produto, marca ou categoria"
          className={cn(
            "min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden",
            hero ? "text-base" : "text-[0.9375rem]",
          )}
        />
        {q && (
          <button
            type="button"
            onClick={() => {
              setQ("");
              inputRef.current?.focus();
            }}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted"
            aria-label="Limpar pesquisa"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <button
          type="submit"
          className={cn(
            "shrink-0 rounded-lg bg-primary font-semibold text-primary-foreground transition-colors hover:bg-primary-deep",
            hero ? "h-11 px-5 text-sm" : "hidden h-9 px-4 text-sm sm:block",
          )}
        >
          Pesquisar
        </button>
      </form>

      {showPanel && (
        <div
          id={listId}
          role="listbox"
          aria-label="Sugestões"
          className="absolute inset-x-0 top-full z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-xl border bg-popover p-1.5 text-left text-popover-foreground shadow-lift animate-fade-up"
        >
          {options.map((o, i) => {
            const isActive = i === active;
            const base = cn(
              "flex w-full cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm",
              isActive ? "bg-accent" : "hover:bg-muted",
            );
            const common = {
              id: optionId(i),
              role: "option" as const,
              "aria-selected": isActive,
              onMouseDown: (e: React.MouseEvent) => e.preventDefault(),
              onClick: () => choose(o),
              onMouseEnter: () => setActive(i),
            };
            if (o.type === "category") {
              const c = getCategory(o.slug)!;
              return (
                <div key={`c-${o.slug}`} {...common} className={base}>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
                    <CategoryIcon name={c.icon} className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs text-muted-foreground">Categoria</span>
                    <span className="block font-medium">{c.name}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" aria-hidden />
                </div>
              );
            }
            if (o.type === "product") {
              const p = PRODUCTS.find((x) => x.slug === o.slug)!;
              const price = visiblePrice(p);
              return (
                <div key={`p-${o.slug}`} {...common} className={base}>
                  <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-muted">
                    {p.image ? (
                      <img src={p.image} alt="" className="h-full w-full object-cover" loading="lazy" />
                    ) : (
                      <ImageOff className="h-4 w-4 text-muted-foreground" aria-hidden />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{p.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {[p.brand, getCategory(p.category)?.name].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  {price != null && <span className="shrink-0 text-sm font-semibold">{formatKz(price)}</span>}
                </div>
              );
            }
            if (o.type === "all") {
              return (
                <div key="all" {...common} className={cn(base, "font-medium text-primary")}>
                  <Search className="h-4 w-4" aria-hidden />
                  <span className="flex-1">Ver todos os resultados para «{term}»</span>
                </div>
              );
            }
            return (
              <div key="req" {...common} className={cn(base, "mt-1 border-t pt-3")}>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-action-soft text-action">
                  <Plus className="h-5 w-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">
                    {productHits.length ? "Não é este? " : ""}Adicionar «{term}» ao pedido
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    Pedimos pelo nome — a equipa confirma consigo.
                  </span>
                </span>
              </div>
            );
          })}
          {productHits.length === 0 && (
            <p className="px-3 pb-2 pt-1 text-xs text-muted-foreground">
              Nenhum produto publicado corresponde.{" "}
              <a
                href={whatsappLink(`Olá, Joyfarma! Procuro: ${term}. Têm disponível?`)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-action underline-offset-2 hover:underline"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden />
                Perguntar no WhatsApp
              </a>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
