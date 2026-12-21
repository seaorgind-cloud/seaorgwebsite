import type { EventItem, EventPricingCategory } from '../types';

/**
 * Checks whether an event's registration cutoff timestamp has passed.
 * When `registrationDeadline` is omitted/empty, registration remains open.
 */
export function isEventRegistrationClosed(
  event: Pick<EventItem, 'registrationDeadline'>
): boolean {
  if (!event.registrationDeadline) return false;
  const deadlineMs = new Date(event.registrationDeadline).getTime();
  if (Number.isNaN(deadlineMs)) return false;
  return Date.now() > deadlineMs;
}

/**
 * Formats an ISO local datetime string (`YYYY-MM-DDTHH:mm`) for UI display.
 */
export function formatRegistrationDeadline(registrationDeadline?: string): string {
  if (!registrationDeadline) return '';
  const dt = new Date(registrationDeadline);
  if (Number.isNaN(dt.getTime())) return registrationDeadline;

  const datePart = dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const timePart = dt.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  return `${datePart} • ${timePart} IST`;
}

/**
 * Splits an ISO local datetime (`YYYY-MM-DDTHH:mm`) into date and time input values.
 */
export function splitIsoDateTime(isoStr?: string): { date: string; time: string } {
  if (!isoStr || !isoStr.includes('T')) {
    return { date: '', time: '23:59' };
  }
  const [date, rawTime] = isoStr.split('T');
  return {
    date: date || '',
    time: rawTime ? rawTime.slice(0, 5) : '23:59',
  };
}

/**
 * Determines whether Early Bird pricing is currently active for a paid event.
 */
export function isEarlyBirdActive(
  event: Pick<EventItem, 'type' | 'earlyBirdActive' | 'earlyBirdDeadline'>
): boolean {
  if (event.type !== 'paid') return false;
  if (event.earlyBirdActive === false) return false;
  if (event.earlyBirdDeadline) {
    const ebMs = new Date(event.earlyBirdDeadline).getTime();
    if (!Number.isNaN(ebMs) && Date.now() > ebMs) return false;
  }
  return true;
}

/**
 * Resolves Early Bird, Regular, and currently active payable price for an event/category.
 */
export function getEventCategoryPricing(
  event: EventItem,
  categoryIdOrName?: string
): {
  category?: EventPricingCategory;
  categoryName?: string;
  earlyBirdPrice: number;
  regularPrice: number;
  activePrice: number;
  activeTier: 'free' | 'early_bird' | 'regular';
  earlyBirdIsOpen: boolean;
} {
  if (event.type !== 'paid') {
    return {
      earlyBirdPrice: 0,
      regularPrice: 0,
      activePrice: 0,
      activeTier: 'free',
      earlyBirdIsOpen: false,
    };
  }

  const categories = event.pricingCategories || [];
  const selectedCat =
    categories.find((c) => c.id === categoryIdOrName || c.name === categoryIdOrName) ||
    categories[0];

  const regularPrice = Math.max(
    0,
    Number(selectedCat?.regularPrice ?? event.regularPrice ?? event.price ?? 0)
  );
  const earlyBirdPrice = Math.max(
    0,
    Number(selectedCat?.earlyBirdPrice ?? event.earlyBirdPrice ?? 0)
  );

  const earlyBirdIsOpen = isEarlyBirdActive(event) && earlyBirdPrice > 0;
  const activeTier: 'early_bird' | 'regular' = earlyBirdIsOpen ? 'early_bird' : 'regular';
  const activePrice = earlyBirdIsOpen
    ? earlyBirdPrice
    : regularPrice > 0
      ? regularPrice
      : earlyBirdPrice;

  return {
    category: selectedCat,
    categoryName: selectedCat?.name,
    earlyBirdPrice,
    regularPrice,
    activePrice,
    activeTier,
    earlyBirdIsOpen,
  };
}

/**
 * Compact badge label summarizing Free / Paid pricing for event cards.
 */
export function getEventPriceSummary(event: EventItem): string {
  if (event.type !== 'paid') return 'Free Event';

  const cats = event.pricingCategories || [];
  if (cats.length > 0) {
    const prices = cats
      .map((c) => getEventCategoryPricing(event, c.id).activePrice)
      .filter((p) => p > 0);
    if (prices.length > 0) {
      const minP = Math.min(...prices);
      const maxP = Math.max(...prices);
      return minP === maxP ? `₹${minP}` : `₹${minP} – ₹${maxP}`;
    }
  }

  const resolved = getEventCategoryPricing(event);
  return resolved.activePrice > 0 ? `₹${resolved.activePrice}` : 'Paid Event';
}
