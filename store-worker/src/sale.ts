// Store-wide sales. The worker checks the clock on every /products and /checkout
// request, so a sale turns on and off by itself at its start and end times.
// Nothing needs to be scheduled; just deploy (`npm run deploy`) before it starts.
// Times are UTC ("Z"). Eastern time is UTC-5 in winter: 12:00 AM ET = 05:00Z.
// Old sales can stay in the list; only the one covering "now" applies.

export interface Sale {
  label: string;
  percentOff: number;
  startsAt: string;
  endsAt: string;
}

export const SALES: Sale[] = [
  {
    label: "Black Friday",
    percentOff: 40,
    startsAt: "2026-11-27T05:00:00Z", // Fri Nov 27, 12:00 AM ET
    endsAt: "2026-11-28T05:00:00Z", // Sat Nov 28, 12:00 AM ET (end of Friday)
  },
  {
    label: "Cyber Weekend",
    percentOff: 20,
    startsAt: "2026-11-28T05:00:00Z", // Sat Nov 28, 12:00 AM ET (right after Black Friday)
    endsAt: "2026-12-01T05:00:00Z", // Tue Dec 1, 12:00 AM ET (end of Cyber Monday, Nov 30)
  },
];

export function getActiveSale(now: Date = new Date()): Sale | null {
  const t = now.getTime();
  return SALES.find((s) => t >= Date.parse(s.startsAt) && t < Date.parse(s.endsAt)) ?? null;
}

// Rounds down to the cent, e.g. 40% off $9.99 = $5.99, 20% off $9.99 = $7.99.
export function applySale(priceCents: number, sale: Sale | null): number {
  if (!sale) return priceCents;
  return Math.floor((priceCents * (100 - sale.percentOff)) / 100);
}
