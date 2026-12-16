/**
 * Display formatting shared by the market components.
 */

const DEFAULT_LOCALE = 'en';
const NONE = 'N/A';

const integerFormatters = new Map();
const decimalFormatters = new Map();
const relativeTimeFormatters = new Map();
const dateTimeFormatters = new Map();
const dateFormatters = new Map();

function getIntegerFormatter(locale) {
  let formatter = integerFormatters.get(locale);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale);
    integerFormatters.set(locale, formatter);
  }
  return formatter;
}

function getDecimalFormatter(locale) {
  let formatter = decimalFormatters.get(locale);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
    decimalFormatters.set(locale, formatter);
  }
  return formatter;
}

function getRelativeTimeFormatter(locale) {
  let formatter = relativeTimeFormatters.get(locale);
  if (!formatter) {
    formatter = new Intl.RelativeTimeFormat(locale, { numeric: 'always' });
    relativeTimeFormatters.set(locale, formatter);
  }
  return formatter;
}

function getDateTimeFormatter(locale) {
  let formatter = dateTimeFormatters.get(locale);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    });
    dateTimeFormatters.set(locale, formatter);
  }
  return formatter;
}

function getDateFormatter(locale) {
  let formatter = dateFormatters.get(locale);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale);
    dateFormatters.set(locale, formatter);
  }
  return formatter;
}

/**
 * Gil amounts. Zero means "no listing", which is not a price.
 * @param {number|null|undefined} price
 * @param {{ locale?: string, none?: string }} [options]
 * @returns {string}
 */
export function formatPrice(price, options) {
  const { locale = DEFAULT_LOCALE, none = NONE } = options ?? {};
  if (!price) return none;
  return getIntegerFormatter(locale).format(price);
}

/**
 * Plain counts.
 * @param {number|null|undefined} value
 * @param {{ locale?: string, none?: string }} [options]
 * @returns {string}
 */
export function formatNumber(value, options) {
  const { locale = DEFAULT_LOCALE, none = NONE } = options ?? {};
  if (value === null || value === undefined) return none;
  return getIntegerFormatter(locale).format(value);
}

/**
 * Units sold per day: one decimal while small, whole numbers once large.
 * @param {number|null|undefined} velocity
 * @param {{ locale?: string, none?: string }} [options]
 * @returns {string}
 */
export function formatVelocity(velocity, options) {
  const { locale = DEFAULT_LOCALE, none = NONE } = options ?? {};
  if (velocity === null || velocity === undefined) return none;
  if (velocity >= 100) return getIntegerFormatter(locale).format(Math.round(velocity));
  return getDecimalFormatter(locale).format(velocity);
}

/**
 * Two-digit rank, or a dash when the item has no recorded sales.
 * @param {number|null|undefined} rank - 1-based
 * @returns {string}
 */
export function formatRank(rank) {
  if (!rank) return '—';
  return String(rank).padStart(2, '0');
}

/**
 * Full local timestamp, for places where precision matters.
 * @param {number|null|undefined} timestamp - Milliseconds since epoch
 * @param {{ locale?: string, none?: string }} [options]
 * @returns {string}
 */
export function formatDate(timestamp, options) {
  const { locale = DEFAULT_LOCALE, none = NONE } = options ?? {};
  if (!timestamp) return none;
  return getDateTimeFormatter(locale).format(timestamp);
}

const RELATIVE_UNITS = [
  ['day', 86_400_000],
  ['hour', 3_600_000],
  ['minute', 60_000],
];

/**
 * "12 minutes ago" style timestamp, falling back to a date past a week.
 * @param {number|null|undefined} timestamp - Milliseconds since epoch
 * @param {number|{ locale?: string, justNow?: string, none?: string }} [nowOrOptions] - Reference time (for tests) or formatting options
 * @param {{ locale?: string, justNow?: string, none?: string }} [maybeOptions]
 * @returns {string}
 */
export function formatRelativeTime(timestamp, nowOrOptions, maybeOptions) {
  const isOptionsArg = typeof nowOrOptions === 'object' && nowOrOptions !== null;
  const now = typeof nowOrOptions === 'number' ? nowOrOptions : Date.now();
  const { locale = DEFAULT_LOCALE, justNow = 'just now', none = NONE } =
    (isOptionsArg ? nowOrOptions : maybeOptions) ?? {};

  if (!timestamp) return none;

  const elapsed = now - timestamp;
  if (elapsed < 60_000) return justNow;
  if (elapsed > 7 * 86_400_000) return getDateFormatter(locale).format(timestamp);

  const formatter = getRelativeTimeFormatter(locale);
  const [unit, ms] = RELATIVE_UNITS.find(([, ms]) => elapsed >= ms);
  return formatter.format(-Math.round(elapsed / ms), unit);
}
