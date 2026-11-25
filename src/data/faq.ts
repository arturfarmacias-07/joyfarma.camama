import { STORE } from "@/config/store";

export interface FaqItem {
  id: string;
  topic: "encomendas" | "confirmacao" | "disponibilidade" | "precos" | "entregas" | "pagamentos" | "medicamentos" | "contacto";
  question: string;
  answer?: string;
  pending?: boolean;
}

export const FAQ: FaqItem[] = [
  {
    id: "conta",
    topic: "encomendas",
    question: "Preciso de criar conta para encomendar?",
    answer: "Não. Escolhe os produtos, junta-os ao carrinho e envia o pedido pelo WhatsApp. Não é preciso registo.",
  },
  {
    id: "confirmacao",
    topic: "confirmacao",
    question: "O pedido fica confirmado quando envio a mensagem no WhatsApp?",
    answer: "Não. A mensagem é um pedido. A encomenda só fica confirmada depois de a equipa Joyfarma lhe responder com a disponibilidade, o preço final e as condições.",
  },
  {
    id: "nao-encontro",
    topic: "disponibilidade",
    question: "Não encontro o produto que procuro. O que faço?",
    answer: "Escreva o nome do produto na pesquisa e toque em «Adicionar ao pedido», ou fale connosco pelo WhatsApp. A equipa confirma se o produto está disponível.",
  },
  {
    id: "precos",
    topic: "precos",
    question: "Os preços apresentados são finais?",
    answer: "Os preços só aparecem quando estão confirmados pela farmácia. O preço final é sempre confirmado pela equipa antes de a encomenda avançar.",
  },
  {
    id: "entregas",
    topic: "entregas",
    question: "A entrega tem algum custo? Em que zonas entregam?",
    answer: "A entrega é gratuita em toda a província de Luanda. A equipa confirma consigo a morada e os detalhes da entrega quando receber o pedido.",
  },
  {
    id: "pagamentos",
    topic: "pagamentos",
    question: "Quais são as formas de pagamento?",
    answer: "Aceitamos transferência bancária (IBAN) e Multicaixa Express. Por segurança, os dados necessários para pagamento são partilhados pela equipa Joyfarma depois de confirmar o pedido.",
  },
  {
    id: "receita",
    topic: "medicamentos",
    question: "Posso encomendar medicamentos sujeitos a receita médica?",
    answer: "Estes medicamentos não podem ser encomendados livremente pelo site. Fale primeiro com a nossa equipa: o farmacêutico indica-lhe como proceder.",
  },
  {
    id: "contacto",
    topic: "contacto",
    question: "Como posso falar com a farmácia?",
    answer: `Pelo WhatsApp ou telefone ${STORE.phoneDisplay}, ou visite-nos na ${STORE.address.line1}, ${STORE.address.city}. A farmácia está ${STORE.hours.toLowerCase()}.`,
  },
];
