import { useId, useMemo, useState, type MouseEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, ChevronDown, Copy, ImageOff, MessageCircle, PenLine, RotateCcw, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/lib/cart";
import { buildOrderMessage, orderWhatsappLink, subtotal } from "@/lib/order";
import { formatKz } from "@/lib/format";
import { PageIntro } from "@/components/store/PageIntro";
import { QtyStepper } from "@/components/store/QtyStepper";
import { EmptyState } from "@/components/store/EmptyState";
import { QuickRequest } from "@/components/store/QuickRequest";
import { OrderConfirmationNote } from "@/components/store/HowToOrder";
import { PrescriptionBadge } from "@/components/store/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/carrinho")({
  head: () => ({
    meta: [
      { title: "Carrinho | Joyfarma" },
      { name: "description", content: "Reveja o seu pedido e envie-o pelo WhatsApp para a Joyfarma confirmar." },
      { property: "og:title", content: "Carrinho | Joyfarma" },
      { property: "og:description", content: "Reveja o pedido e envie pelo WhatsApp." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const cart = useCart();
  const { ready, resolved, count, setQty, remove, clear, saveLastOrder, getCurrentResolved } = cart;
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [sent, setSent] = useState(false);
  const [preview, setPreview] = useState(false);
  const [sentLink, setSentLink] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState("");
  const nameId = useId();
  const notesId = useId();

  const sub = subtotal(resolved);
  const contact = { name, notes };
  const link = useMemo(() => orderWhatsappLink(resolved, contact), [resolved, name, notes]); // eslint-disable-line react-hooks/exhaustive-deps
  const message = useMemo(() => buildOrderMessage(resolved, contact), [resolved, name, notes]); // eslint-disable-line react-hooks/exhaustive-deps

  /**
   * Builds the WhatsApp link from this visitor's cart at the moment of the click,
   * so the message always has exactly the current products and quantities.
   */
  const handleSend = (e: MouseEvent<HTMLAnchorElement>) => {
    const current = getCurrentResolved();
    if (current.length === 0) {
      e.preventDefault();
      toast.error("O carrinho está vazio", { description: "Adicione produtos antes de pedir pelo WhatsApp." });
      return;
    }
    const href = orderWhatsappLink(current, contact);
    e.currentTarget.href = href;
    setSentLink(href);
    setSentMessage(buildOrderMessage(current, contact));
    saveLastOrder();
    setSent(true);
  };

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(sentMessage || message);
      toast.success("Mensagem copiada", { description: "Cole-a numa conversa com a Joyfarma no WhatsApp." });
    } catch {
      toast.error("Não foi possível copiar", { description: "Abra «Ver a mensagem» e copie o texto manualmente." });
    }
  };

  const intro = (
    <PageIntro
      crumbs={[{ label: "Carrinho" }]}
      title="O seu carrinho"
      description={ready && count > 0 ? `${count} ${count === 1 ? "item" : "itens"} · reveja e envie pelo WhatsApp` : undefined}
    />
  );

  if (!ready) {
    return (
      <>
        {intro}
        <div className="container-page mt-6 space-y-3" aria-busy>
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      </>
    );
  }

  if (resolved.length === 0) {
    return (
      <>
        {intro}
        <div className="container-page mt-6 space-y-6">
          {sent ? (
            <EmptyState
              icon={<CheckCircle2 className="h-7 w-7 text-action" aria-hidden />}
              title="Carrinho esvaziado"
              description="Se já enviou a mensagem, aguarde a resposta da equipa Joyfarma no WhatsApp."
            >
              <Link to="/" className="inline-flex h-11 items-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-deep">
                Voltar ao início
              </Link>
            </EmptyState>
          ) : (
            <EmptyState
              icon={<ShoppingBag className="h-7 w-7" aria-hidden />}
              title="O seu carrinho está vazio"
              description="Explore as categorias ou pesquise um produto. Também pode juntar um produto pelo nome."
            >
              <Link to="/categorias" className="inline-flex h-11 items-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-deep">
                Ver produtos
              </Link>
            </EmptyState>
          )}
          <QuickRequest />
        </div>
      </>
    );
  }

  return (
    <>
      {intro}
      <div className="container-page mt-6 grid gap-6 lg:grid-cols-[1fr_24rem] lg:items-start lg:gap-10">
        <div className="space-y-3">
          <ul className="space-y-3">
            {resolved.map((l) => (
              <li key={l.key} className="flex gap-3 rounded-2xl border bg-card p-3 md:gap-4 md:p-4">
                <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-xl border border-border/70 bg-white md:h-24 md:w-24">
                  {l.product?.image ? (
                    <img src={l.product.image} alt="" className="h-full w-full bg-white object-contain p-2" loading="lazy" decoding="async" />
                  ) : l.kind === "request" ? (
                    <PenLine className="h-6 w-6 text-primary" aria-hidden />
                  ) : (
                    <ImageOff className="h-6 w-6 text-muted-foreground" aria-hidden />
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      {l.brand && <p className="text-[0.6875rem] font-semibold uppercase tracking-wider text-primary">{l.brand}</p>}
                      {l.product ? (
                        <Link to="/produto/$slug" params={{ slug: l.product.slug }} className="line-clamp-2 font-semibold hover:text-primary">
                          {l.name}
                        </Link>
                      ) : (
                        <p className="line-clamp-2 font-semibold">{l.name}</p>
                      )}
                      {l.kind === "request" && <p className="text-xs text-muted-foreground">Pedido pelo nome · a confirmar</p>}
                      {l.product?.prescription && <div className="mt-1"><PrescriptionBadge /></div>}
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(l.key)}
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-destructive"
                      aria-label={`Remover ${l.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-2">
                    <QtyStepper size="sm" value={l.qty} onChange={(n) => setQty(l.key, n)} label={l.name} />
                    {l.unitPrice != null && <p className="font-semibold">{formatKz(l.unitPrice * l.qty)}</p>}
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <Link to="/categorias" className="inline-flex h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline">
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Continuar a explorar
            </Link>
            <button type="button" onClick={clear} className="h-11 text-sm text-muted-foreground hover:text-destructive">
              Esvaziar carrinho
            </button>
          </div>
          <QuickRequest
            title="Falta algum produto?"
            description="Escreva o nome e junte-o a este pedido."
            className="mt-2"
          />
        </div>

        <aside className="space-y-4 rounded-2xl border bg-card p-4 md:p-6 lg:sticky lg:top-28">
          <h2 className="text-lg font-semibold">Resumo do pedido</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Itens</dt>
              <dd className="font-medium">{count}</dd>
            </div>
            {sub != null ? (
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal indicado</dt>
                <dd className="font-semibold">{formatKz(sub)}</dd>
              </div>
            ) : (
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Preço final</dt>
                <dd className="text-right font-medium">Confirmado pela farmácia</dd>
              </div>
            )}
          </dl>

          <div className="space-y-3 border-t pt-4">
            <div>
              <label htmlFor={nameId} className="text-sm font-medium">
                O seu nome <span className="font-normal text-muted-foreground">(opcional)</span>
              </label>
              <input
                id={nameId}
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={60}
                autoComplete="given-name"
                className="mt-1.5 h-12 w-full rounded-lg border border-input bg-background px-3.5 text-[0.9375rem] outline-none focus:border-primary"
              />
            </div>
            <div>
              <label htmlFor={notesId} className="text-sm font-medium">
                Observações <span className="font-normal text-muted-foreground">(opcional)</span>
              </label>
              <textarea
                id={notesId}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={300}
                rows={2}
                placeholder="Ex.: horário em que prefere ser contactado"
                className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-[0.9375rem] outline-none placeholder:text-muted-foreground focus:border-primary"
              />
              <p className="mt-1 text-xs text-muted-foreground">Não precisa de partilhar dados de saúde aqui.</p>
            </div>
          </div>

          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleSend}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-action text-base font-semibold text-action-foreground shadow-soft transition-colors hover:bg-action-hover"
          >
            <MessageCircle className="h-5 w-5" aria-hidden />
            Pedir pelo WhatsApp
          </a>

          {sent ? (
            <div role="status" className="space-y-3 rounded-xl bg-action-soft p-3 text-sm animate-fade-up">
              <p className="flex gap-2 font-medium text-foreground">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-action" aria-hidden />
                Abrimos o WhatsApp com a mensagem pronta. Reveja-a e toque em enviar.
              </p>
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={sentLink ?? link}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleSend}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border bg-background text-xs font-semibold text-foreground hover:border-action hover:text-action"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                  Não abriu? Tentar
                </a>
                <button
                  type="button"
                  onClick={copyMessage}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border bg-background text-xs font-semibold text-foreground hover:border-action hover:text-action"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden />
                  Copiar mensagem
                </button>
              </div>
              <p className="text-muted-foreground">Já enviou? Pode esvaziar o carrinho. O pedido fica guardado para repetir.</p>
              <button
                type="button"
                onClick={clear}
                className="h-10 w-full rounded-lg border border-action/40 bg-background font-semibold text-action hover:bg-action hover:text-action-foreground"
              >
                Já enviei — esvaziar carrinho
              </button>
            </div>
          ) : (
            <p className="text-center text-xs text-muted-foreground">A mensagem abre no WhatsApp para rever antes de enviar.</p>
          )}

          <button
            type="button"
            onClick={() => setPreview((v) => !v)}
            aria-expanded={preview}
            className="flex w-full items-center justify-between rounded-lg py-1 text-sm font-medium text-primary"
          >
            Ver a mensagem
            <ChevronDown className={`h-4 w-4 transition-transform ${preview ? "rotate-180" : ""}`} aria-hidden />
          </button>
          {preview && (
            <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-lg bg-muted p-3 font-sans text-xs leading-relaxed">
              {message}
            </pre>
          )}

          <OrderConfirmationNote />
        </aside>
      </div>

      {/* Mobile: the send action stays one tap away, above the bottom navigation. */}
      {!sent && (
        <div
          className="fixed inset-x-0 z-30 border-t bg-background/95 px-4 py-2.5 backdrop-blur md:hidden"
          style={{ bottom: "calc(4rem + env(safe-area-inset-bottom))" }}
        >
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleSend}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-action text-[0.9375rem] font-semibold text-action-foreground hover:bg-action-hover"
          >
            <MessageCircle className="h-5 w-5" aria-hidden />
            Pedir pelo WhatsApp ({count} {count === 1 ? "item" : "itens"})
          </a>
        </div>
      )}
      <div className="h-20 md:hidden" aria-hidden />
    </>
  );
}
