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

/**
 * Formats a YYYY-MM-DD date string into a concise Indian English date label.
 * Formula: dt.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
 *
 * @param isoDate - Date formatted as YYYY-MM-DD.
 * @returns Human-readable date string or 'Date not set' if invalid.
 */
export function formatReadableDate(isoDate: string): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return 'Date not set';
  }
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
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
