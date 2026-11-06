import { MessageCircle, Search, ShieldCheck, ShoppingBag } from "lucide-react";

const STEPS = [
  { icon: Search, title: "Escolha os produtos", text: "Pesquise ou explore as categorias." },
  { icon: ShoppingBag, title: "Adicione ao carrinho", text: "Ajuste as quantidades. Sem criar conta." },
  { icon: MessageCircle, title: "Envie pelo WhatsApp", text: "A mensagem fica pronta. Revê e envia." },
  {
    icon: ShieldCheck,
    title: "A Joyfarma confirma",
    text: "A equipa confirma disponibilidade, preço final e detalhes consigo.",
  },
];

export function HowToOrder() {
  return (
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
      {STEPS.map((s, i) => (
        <li key={s.title} className="relative flex gap-4 rounded-2xl border bg-card p-4 lg:flex-col lg:p-5">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
            <s.icon className="h-6 w-6" aria-hidden />
          </span>
          <div>
            <p className="eyebrow text-muted-foreground">Passo {i + 1}</p>
            <h3 className="mt-1 font-sans text-base font-semibold">{s.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function OrderConfirmationNote({ className = "" }: { className?: string }) {
  return (
    <p className={`flex gap-2 rounded-xl bg-primary-soft p-3 text-sm text-primary ${className}`}>
      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <span>
        Enviar a mensagem não confirma a encomenda. A equipa Joyfarma responde a confirmar disponibilidade, preço final
        e condições.
      </span>
    </p>
  );
}
