/**
 * Joyfarma store configuration.
 * Everything the owner may still confirm (prices, availability, prescription
 * rules, delivery/pickup/payment) is controlled here, so the store can be
 * adjusted without rebuilding pages.
 */

export type PrescriptionMode =
  | "hidden"
  | "consult-only"
  | "cart-with-notice";

export const STORE = {
  name: "Joyfarma",
  legalName: "Farmácia Joyfarma Camama",
  tagline: "A sua saúde, a nossa prioridade.",
  whatsappNumber: "244939220382",
  phoneDisplay: "939 220 382",
  phoneHref: "tel:+244939220382",
  address: {
    line1: "Rotunda do Camama",
    city: "Luanda",
    country: "Angola",
  },
  mapsUrl: "https://maps.app.goo.gl/N7JSHiUXddpKE2bS9",
  mapsEmbedUrl: "https://www.google.com/maps?q=-8.903788,13.261267&z=16&output=embed",
  hours: "Aberta 24 horas, todos os dias",
  googleRating: { value: "4,3", count: 4 },
  showPrices: false,
  showAvailability: false,
  prescriptionMode: "consult-only" as PrescriptionMode,
  /** Owner-confirmed policy: free delivery throughout Luanda. */
  delivery: "Entrega gratuita em toda a província de Luanda.",
  pickup: null as null | string,
  /** Payment options announced by the owner. Bank details are shared securely after order confirmation. */
  payment: "Transferência bancária (IBAN) e Multicaixa Express. Os dados de pagamento são fornecidos pela equipa após confirmação do pedido.",
} as const;

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${STORE.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
