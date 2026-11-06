import { MessageCircle } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { FAQ, type FaqItem } from "@/data/faq";
import { whatsappLink } from "@/config/store";

export function FaqList({ items = FAQ }: { items?: FaqItem[] }) {
  return (
    <Accordion type="single" collapsible className="rounded-2xl border bg-card px-4 md:px-6">
      {items.map((f) => (
        <AccordionItem key={f.id} value={f.id} className="last:border-b-0">
          <AccordionTrigger className="py-5 text-[0.9375rem] font-semibold hover:no-underline">{f.question}</AccordionTrigger>
          <AccordionContent className="pb-5 text-sm leading-relaxed text-muted-foreground">
            {f.pending || !f.answer ? (
              <p>
                Esta informação está a ser confirmada pela farmácia.{" "}
                <a
                  href={whatsappLink(`Olá, Joyfarma! Tenho uma dúvida: ${f.question}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-action underline-offset-2 hover:underline"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden />
                  Pergunte à equipa no WhatsApp
                </a>
              </p>
            ) : (
              <p>{f.answer}</p>
            )}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
