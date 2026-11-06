import { Clock, MapPin, MessageCircle, Navigation, Phone, Star } from "lucide-react";
import { STORE, whatsappLink } from "@/config/store";

export function StoreInfo({ showMap = true }: { showMap?: boolean }) {
  const rows = [
    {
      icon: MapPin,
      label: "Morada",
      value: `${STORE.address.line1}`,
      sub: `${STORE.address.city}, ${STORE.address.country}`,
      href: STORE.mapsUrl,
      external: true,
    },
    { icon: Clock, label: "Horário da farmácia", value: "Aberta 24 horas", sub: "Todos os dias" },
    { icon: Phone, label: "Telefone", value: STORE.phoneDisplay, sub: "Toque para ligar", href: STORE.phoneHref },
    {
      icon: MessageCircle,
      label: "WhatsApp",
      value: `+244 ${STORE.phoneDisplay}`,
      sub: "Pedidos e dúvidas",
      href: whatsappLink(),
      external: true,
    },
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="rounded-2xl border bg-card p-5 md:p-6">
        <ul className="divide-y">
          {rows.map((r) => {
            const content = (
              <>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                  <r.icon className="h-5 w-5" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="eyebrow block text-muted-foreground">{r.label}</span>
                  <span className="block font-semibold">{r.value}</span>
                  <span className="block text-sm text-muted-foreground">{r.sub}</span>
                </span>
              </>
            );
            return (
              <li key={r.label} className="py-3 first:pt-0 last:pb-0">
                {r.href ? (
                  <a
                    href={r.href}
                    {...(r.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="flex items-center gap-4 rounded-lg hover:text-primary"
                  >
                    {content}
                  </a>
                ) : (
                  <div className="flex items-center gap-4">{content}</div>
                )}
              </li>
            );
          })}
        </ul>
        <div className="mt-5 flex flex-wrap items-center gap-3 border-t pt-5">
          <a
            href={STORE.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-deep"
          >
            <Navigation className="h-4 w-4" aria-hidden />
            Como chegar
          </a>
          <a
            href={STORE.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary"
          >
            <Star className="h-4 w-4 fill-gold text-gold" aria-hidden />
            <span>
              <strong className="text-foreground">{STORE.googleRating.value}</strong> no Google ({STORE.googleRating.count}{" "}
              avaliações)
            </span>
          </a>
        </div>
      </div>
      {showMap && (
        <div className="min-h-64 overflow-hidden rounded-2xl border bg-muted">
          <iframe
            title="Mapa da localização da Joyfarma na Rotunda do Camama"
            src={STORE.mapsEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-full min-h-64 w-full border-0"
          />
        </div>
      )}
    </div>
  );
}
