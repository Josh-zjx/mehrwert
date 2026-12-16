/**
 * Active UI language, shared across the app and synchronized with <html lang>,
 * document.title, and localStorage.
 *
 * Initial language resolution order:
 *   1. Explicit user choice stored in localStorage
 *   2. Document's <html lang="..."> attribute (if it maps to a supported language)
 *   3. DEFAULT_LANGUAGE
 */

import { computed, effectScope, ref, watchEffect } from 'vue';
import {
  DEFAULT_LANGUAGE,
  LANGUAGES,
  fromHtmlLang,
  toHtmlLang,
} from '../services/itemMarketService.js';
import { messages } from '../i18n/messages.js';
import {
  formatDate as rawFormatDate,
  formatNumber as rawFormatNumber,
  formatPrice as rawFormatPrice,
  formatRelativeTime as rawFormatRelativeTime,
  formatVelocity as rawFormatVelocity,
} from '../utils/format.js';

const STORAGE_KEY = 'language';
const VALID_LANGUAGES = new Set(LANGUAGES.map(l => l.code));
const pluralRulesCache = new Map();

function getPluralRules(locale) {
  let rules = pluralRulesCache.get(locale);
  if (!rules) {
    rules = new Intl.PluralRules(locale);
    pluralRulesCache.set(locale, rules);
  }
  return rules;
}

function lookup(dict, key) {
  if (typeof key !== 'string' || !key) return undefined;
  let current = dict;
  for (const part of key.split('.')) {
    if (current == null || !Object.hasOwn(current, part)) return undefined;
    current = current[part];
  }
  return current;
}

function isPluralEntry(entry) {
  return typeof entry === 'object' && entry !== null && typeof entry.other === 'string';
}

/**
 * Resolve and interpolate a translation key for a given language code.
 * @param {string} lang - Internal language code (cn, en, ja, de, fr)
 * @param {string} key - Dot-separated message key
 * @param {Object} [params] - Interpolation values (and numeric `count` for pluralized keys)
 * @returns {string}
 */
export function translate(lang, key, params) {
  const effectiveLang = VALID_LANGUAGES.has(lang) ? lang : DEFAULT_LANGUAGE;
  const locale = toHtmlLang(effectiveLang) || 'en';
  const ownEntry = lookup(messages[effectiveLang], key);
  const usedFallback = ownEntry === undefined;
  const entry = usedFallback ? lookup(messages.en, key) : ownEntry;

  const fallbackKey = key == null ? '' : String(key);
  if (entry === undefined) return fallbackKey;

  const safeParams = params && typeof params === 'object' ? params : {};
  let template;
  let values = safeParams;
  if (typeof entry === 'string') {
    template = entry;
  } else if (isPluralEntry(entry)) {
    const count = Number(safeParams.count ?? 0);
    const pluralLocale = usedFallback ? 'en' : locale;
    const category = getPluralRules(pluralLocale).select(count);
    const candidate = Object.hasOwn(entry, category) ? entry[category] : undefined;
    template = typeof candidate === 'string' ? candidate : entry.other;
    values = { ...safeParams, count: rawFormatNumber(count, { locale }) };
  } else {
    return fallbackKey;
  }

  return template.replace(/\{(\w+)\}/g, (match, name) =>
    Object.hasOwn(values, name) && values[name] != null ? String(values[name]) : match
  );
}

const initialLanguage = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (VALID_LANGUAGES.has(stored)) return stored;
  } catch {
    // Private mode or blocked storage
  }
  if (typeof document !== 'undefined') {
    const docLang = fromHtmlLang(document.documentElement?.lang);
    if (docLang) return docLang;
  }
  return DEFAULT_LANGUAGE;
};

// Shared app-wide i18n singleton, initialized lazily in a detached effectScope
// so importing pure helpers like `translate` has no DOM side effects and
// component unmounts cannot dispose the shared watchers or computed caches.
let sharedI18n = null;

function getSharedI18n() {
  if (sharedI18n) return sharedI18n;

  const scope = effectScope(true);
  sharedI18n = scope.run(() => {
    const language = ref(initialLanguage());
    const htmlLang = computed(() => toHtmlLang(language.value) || 'en');
    const localeOptions = computed(() => ({
      locale: htmlLang.value,
      none: translate(language.value, 'format.none'),
    }));
    const relativeTimeOptions = computed(() => ({
      ...localeOptions.value,
      justNow: translate(language.value, 'time.justNow'),
    }));

    watchEffect(() => {
      if (typeof document !== 'undefined') {
        if (document.documentElement) {
          document.documentElement.lang = htmlLang.value;
        }
        document.title = translate(language.value, 'page.title');
      }
    });

    const applyLanguage = (code) => {
      if (!VALID_LANGUAGES.has(code) || code === language.value) return;
      language.value = code;
      try {
        localStorage.setItem(STORAGE_KEY, code);
      } catch {
        // Private mode or blocked storage: the choice just does not survive a reload
      }
    };

    const t = (key, params) => translate(language.value, key, params);
    const formatPrice = (price) => rawFormatPrice(price, localeOptions.value);
    const formatNumber = (value) => rawFormatNumber(value, localeOptions.value);
    const formatVelocity = (velocity) => rawFormatVelocity(velocity, localeOptions.value);
    const formatDate = (timestamp) => rawFormatDate(timestamp, localeOptions.value);
    const formatRelativeTime = (timestamp, now = Date.now()) =>
      rawFormatRelativeTime(timestamp, now, relativeTimeOptions.value);

    return {
      language,
      htmlLang,
      LANGUAGES,
      setLanguage: applyLanguage,
      t,
      formatPrice,
      formatNumber,
      formatVelocity,
      formatDate,
      formatRelativeTime,
    };
  });

  return sharedI18n;
}

/**
 * Switch the active UI language and remember it in localStorage.
 * @param {string} code - Internal language code (cn, en, ja, de, fr)
 */
export function setLanguage(code) {
  getSharedI18n().setLanguage(code);
}

/**
 * @returns {{
 *   language: import('vue').Ref<string>,
 *   htmlLang: import('vue').ComputedRef<string>,
 *   LANGUAGES: typeof LANGUAGES,
 *   setLanguage: (code: string) => void,
 *   t: (key: string, params?: Object) => string,
 *   formatPrice: (price: number|null|undefined) => string,
 *   formatNumber: (value: number|null|undefined) => string,
 *   formatVelocity: (velocity: number|null|undefined) => string,
 *   formatDate: (timestamp: number|null|undefined) => string,
 *   formatRelativeTime: (timestamp: number|null|undefined, now?: number) => string,
 * }}
 */
export function useI18n() {
  return getSharedI18n();
}
