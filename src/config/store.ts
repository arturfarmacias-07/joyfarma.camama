/**
 * Joyfarma store configuration.
 * Everything the owner may still confirm (prices, availability, prescription
 * rules, delivery/pickup/payment) is controlled here, so the store can be
 * adjusted without rebuilding pages.
 */

export type PrescriptionMode =
  /** Prescription products are not listed at all. */
  | "hidden"
  /** Listed, but cannot be added to the cart: the customer asks the pharmacy first. */
  | "consult-only"
  /** Can be added to the cart, with a clear notice that a prescription is required. */
  | "cart-with-notice";

export const STORE = {
  name: "Joyfarma",
  legalName: "Farmácia Joyfarma Camama",
  tagline: "A sua saúde, a nossa prioridade.",

  /** Official WhatsApp / phone number provided for the project. */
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

  /** Physical store hours (stated by the project owner). */
  hours: "Aberta 24 horas, todos os dias",

  /** Rating shown on the official institutional site. */
  googleRating: { value: "4,3", count: 4 },

  /** Owner decision: no prices on the site — the price is confirmed on WhatsApp. */
  showPrices: false,
  /** No live stock source: availability is confirmed on WhatsApp. */
  showAvailability: false,
  /** How products flagged as prescription-only behave. */
  prescriptionMode: "consult-only" as PrescriptionMode,

  /**
   * Order conditions still to be confirmed by the owner.
   * Leave as null until confirmed — nothing about them is shown to customers.
   */
  delivery: null as null | string,
  pickup: null as null | string,
  payment: null as null | string,
} as const;

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${STORE.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
