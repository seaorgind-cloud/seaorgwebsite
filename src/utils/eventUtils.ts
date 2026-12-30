import type { EventItem, EventPricingCategory } from '../types';

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const toIsoDate = (dt: Date): string => {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const parseSingleDateToIso = (raw?: string): string => {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (ISO_DATE_RE.test(trimmed)) return trimmed;
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return '';
  return toIsoDate(parsed);
};

/**
 * Formats an ISO YYYY-MM-DD date string into readable `Mon D, YYYY` format.
 */
export function formatIsoDateReadable(isoDate?: string): string {
  if (!isoDate) return '';
  const trimmed = isoDate.trim();
  if (!ISO_DATE_RE.test(trimmed)) return trimmed;
  const [y, m, d] = trimmed.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (Number.isNaN(dt.getTime())) return trimmed;
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * Formats event Start Date & End Date for display across cards and modals.
 */
export function formatEventDateRange(
  startDate?: string,
  endDate?: string,
  fallbackDisplay?: string
): string {
  const start = parseSingleDateToIso(startDate);
  const end = parseSingleDateToIso(endDate);
  if (!start && !end) return fallbackDisplay || 'Upcoming Date';
  if (start && (!end || end <= start)) return formatIsoDateReadable(start);
  if (!start && end) return formatIsoDateReadable(end);
  return `${formatIsoDateReadable(start)} - ${formatIsoDateReadable(end)}`;
}

/**
 * Extracts ISO Start Date & End Date from an EventItem (supporting legacy `date` strings).
 */
export function getEventDateRange(
  event: Pick<EventItem, 'startDate' | 'endDate' | 'date'>
): { startDate: string; endDate: string } {
  const explicitStart = parseSingleDateToIso(event.startDate);
  const explicitEnd = parseSingleDateToIso(event.endDate);
  if (explicitStart || explicitEnd) {
    const start = explicitStart || explicitEnd;
    const end = explicitEnd && explicitEnd >= start ? explicitEnd : start;
    return { startDate: start, endDate: end };
  }

  const raw = (event.date || '').trim();
  if (!raw) return { startDate: '', endDate: '' };

  const rangeParts = raw.split(/\s*(?:-|–|—|\bto\b)\s*/i).filter(Boolean);
  if (rangeParts.length >= 2) {
    const p1 = parseSingleDateToIso(rangeParts[0]);
    const p2 = parseSingleDateToIso(rangeParts[1]);
    if (p1 && p2) {
      return { startDate: p1, endDate: p2 >= p1 ? p2 : p1 };
    }
  }

  const single = parseSingleDateToIso(raw);
  return { startDate: single, endDate: single };
}

const parseTimeRangeForIso = (
  timeStr?: string
): { startHHMM: string; endHHMM: string } => {
  const to24 = (part: string): string => {
    const m = part.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
    if (!m) return '';
    let h = Number(m[1]);
    const mins = m[2];
    const ap = (m[3] || '').toUpperCase();
    if (ap === 'PM' && h < 12) h += 12;
    if (ap === 'AM' && h === 12) h = 0;
    return `${String(h).padStart(2, '0')}:${mins}`;
  };
  const cleaned = (timeStr || '').replace(/\s*IST$/i, '').trim();
  const parts = cleaned.split('-');
  const s = parts[0] ? to24(parts[0]) : '';
  const e = parts[1] ? to24(parts[1]) : '';
  return { startHHMM: s || '10:00', endHHMM: e || '23:59' };
};

/**
 * Determines whether an event is currently upcoming, ongoing, or ended based on its Start & End dates.
 */
export function getEventScheduleStatus(
  event: Pick<EventItem, 'startDate' | 'endDate' | 'date' | 'time'>
): 'upcoming' | 'ongoing' | 'ended' {
  const { startDate, endDate } = getEventDateRange(event);
  if (!startDate && !endDate) return 'upcoming';

  const todayIso = toIsoDate(new Date());
  const effectiveEnd = endDate || startDate;

  if (todayIso < startDate) return 'upcoming';
  if (todayIso > effectiveEnd) return 'ended';

  const { startHHMM, endHHMM } = parseTimeRangeForIso(event.time);
  if (todayIso === effectiveEnd) {
    const endDt = new Date(`${effectiveEnd}T${endHHMM}:00`);
    if (!Number.isNaN(endDt.getTime()) && Date.now() > endDt.getTime()) {
      return 'ended';
    }
  }
  if (todayIso === startDate) {
    const startDt = new Date(`${startDate}T${startHHMM}:00`);
    if (!Number.isNaN(startDt.getTime()) && Date.now() < startDt.getTime()) {
      return 'upcoming';
    }
  }
  return 'ongoing';
}

/**
 * Checks whether an event's registration cutoff timestamp or end date has passed.
 */
export function isEventRegistrationClosed(
  event: Pick<EventItem, 'registrationDeadline' | 'startDate' | 'endDate' | 'date' | 'time'>
): boolean {
  if (getEventScheduleStatus(event) === 'ended') return true;
  if (!event.registrationDeadline) return false;
  const deadlineMs = new Date(event.registrationDeadline).getTime();
  if (Number.isNaN(deadlineMs)) return false;
  return Date.now() > deadlineMs;
}

/**
 * Builds `.ics` calendar content using the event's real Start Date, End Date, and Time.
 */
export function buildEventIcsContent(event: EventItem): string {
  const { startDate, endDate } = getEventDateRange(event);
  const { startHHMM, endHHMM } = parseTimeRangeForIso(event.time);
  const formatIcsLocal = (isoDate: string, hhmm: string): string => {
    const cleanDate = isoDate ? isoDate.replace(/-/g, '') : '20270110';
    const cleanTime = hhmm ? `${hhmm.replace(':', '')}00` : '100000';
    return `${cleanDate}T${cleanTime}`;
  };
  const dtStart = formatIcsLocal(startDate, startHHMM);
  const dtEnd = formatIcsLocal(endDate || startDate, endHHMM === '23:59' ? '13:00' : endHHMM);

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SEA//Events//EN',
    'BEGIN:VEVENT',
    `UID:${event.id}@seaorg.in`,
    `SUMMARY:${event.title}`,
    `DESCRIPTION:${(event.description || '').replace(/\r?\n/g, ' ')}`,
    `LOCATION:${event.location}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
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
