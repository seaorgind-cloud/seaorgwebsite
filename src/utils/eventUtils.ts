import type { EventItem } from '../types';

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
