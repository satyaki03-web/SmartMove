/**
 * Formats a JavaScript Date into a local YYYY-MM-DD ISO string.
 * Formula: `${year}-${pad2(month + 1)}-${pad2(day)}`
 *
 * @param date - Date instance in local time.
 * @returns Date string formatted as YYYY-MM-DD.
 */
export function toLocalISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Shifts a YYYY-MM-DD date string by a positive or negative number of days.
 * Formula: targetDate = parseLocalDate(isoDate) + deltaDays
 *
 * @param isoDate - Base date formatted as YYYY-MM-DD.
 * @param deltaDays - Number of calendar days to shift (negative for before move-in).
 * @returns Shifted date formatted as YYYY-MM-DD.
 */
export function shiftISODate(isoDate: string, deltaDays: number): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    const fallback = new Date();
    fallback.setDate(fallback.getDate() + deltaDays);
    return toLocalISODate(fallback);
  }
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return toLocalISODate(dt);
}

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

/**
 * Formats a YYYY-MM-DD date string into Indian DD MMM YYYY format (e.g. 04 Jan 2027).
 *
 * @param isoDate - Date formatted as YYYY-MM-DD.
 * @returns Human-readable DD MMM YYYY string or 'Date not set' if invalid.
 */
export function formatReadableDate(isoDate: string): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return 'Date not set';
  }
  const [y, m, d] = isoDate.split('-').map(Number);
  const monthLabel = SHORT_MONTHS[m - 1];
  if (!monthLabel || d < 1 || d > 31) {
    return 'Date not set';
  }
  return `${String(d).padStart(2, '0')} ${monthLabel} ${y}`;
}

/**
 * Formats a YYYY-MM-DD date string into short Indian DD MMM format (e.g. 30 Dec).
 *
 * @param isoDate - Date formatted as YYYY-MM-DD.
 * @returns Concise DD MMM label or 'TBD' if invalid.
 */
export function formatShortIndianDate(isoDate: string): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return 'TBD';
  }
  const [y, m, d] = isoDate.split('-').map(Number);
  const monthLabel = SHORT_MONTHS[m - 1];
  if (!y || !monthLabel || d < 1 || d > 31) {
    return 'TBD';
  }
  return `${String(d).padStart(2, '0')} ${monthLabel}`;
}

/**
 * Computes the formatted target date label for a checklist item relative to move-in.
 * Formula: formatReadableDate(shiftISODate(moveInDate, dayOffset))
 *
 * @param moveInDate - Planned move-in date formatted as YYYY-MM-DD.
 * @param dayOffset - Day offset relative to move-in (e.g. -5 for T-5 Days).
 * @returns Formatted target calendar date string.
 */
export function getChecklistItemDate(moveInDate: string, dayOffset: number): string {
  return formatReadableDate(shiftISODate(moveInDate, dayOffset));
}
