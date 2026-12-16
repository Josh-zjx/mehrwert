import { describe, it, expect, vi, beforeEach } from 'vitest';
import { LANGUAGES } from '../services/itemMarketService.js';
import { messages } from './messages.js';
import { translate } from '../composables/useI18n.js';
import {
  formatDate,
  formatNumber,
  formatPrice,
  formatRelativeTime,
  formatVelocity,
} from '../utils/format.js';

function collectLeafEntries(obj, prefix = '') {
  const entries = new Map();
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') {
      entries.set(path, value);
    } else if (value && typeof value === 'object') {
      // Plural objects have 'other' as a direct string leaf
      if (typeof value.other === 'string') {
        entries.set(path, value);
      } else {
        for (const [childPath, childVal] of collectLeafEntries(value, path)) {
          entries.set(childPath, childVal);
        }
      }
    }
  }
  return entries;
}

function placeholdersIn(template) {
  return [...template.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort();
}

describe('i18n message catalogs', () => {
  const enEntries = collectLeafEntries(messages.en);

  it('provides a catalog for every supported language', () => {
    for (const { code } of LANGUAGES) {
      expect(messages[code]).toBeDefined();
    }
  });

  it('has complete key and placeholder parity across all languages', () => {
    for (const { code } of LANGUAGES) {
      const localeEntries = collectLeafEntries(messages[code]);
      expect([...localeEntries.keys()].sort()).toEqual([...enEntries.keys()].sort());

      for (const [path, enVal] of enEntries) {
        const locVal = localeEntries.get(path);
        if (typeof enVal === 'string') {
          expect(typeof locVal, `${code}.${path}`).toBe('string');
          expect(locVal.trim().length, `${code}.${path} should be non-empty`).toBeGreaterThan(0);
          expect(placeholdersIn(locVal), `${code}.${path} placeholders`).toEqual(
            placeholdersIn(enVal)
          );
        } else {
          expect(typeof locVal, `${code}.${path}`).toBe('object');
          expect(typeof locVal.other, `${code}.${path}.other`).toBe('string');
          expect(placeholdersIn(locVal.other), `${code}.${path}.other placeholders`).toEqual(
            placeholdersIn(enVal.other)
          );
          if (locVal.one !== undefined) {
            expect(placeholdersIn(locVal.one), `${code}.${path}.one placeholders`).toEqual(
              placeholdersIn(enVal.other)
            );
          }
        }
      }
    }
  });
});

describe('translate', () => {
  it('interpolates parameters and handles locale-specific plural rules', () => {
    expect(translate('en', 'section.itemCount', { count: 1 })).toBe('1 item');
    expect(translate('en', 'section.itemCount', { count: 1200 })).toBe('1,200 items');
    expect(translate('de', 'section.itemCount', { count: 1 })).toBe('1 Gegenstand');
    expect(translate('de', 'section.itemCount', { count: 1200 })).toBe('1.200 Gegenstände');
    expect(translate('fr', 'section.itemCount', { count: 0 })).toBe('0 objet');
    expect(translate('fr', 'section.itemCount', { count: 1 })).toBe('1 objet');
    expect(translate('fr', 'section.itemCount', { count: 2 })).toBe('2 objets');
    expect(translate('cn', 'section.itemCount', { count: 5 })).toBe('5 件物品');
    expect(translate('ja', 'section.itemCount', { count: 5 })).toBe('5 件');
  });

  it('returns the key itself when a message key does not exist or points to a non-leaf namespace', () => {
    expect(translate('en', 'does.not.exist')).toBe('does.not.exist');
    expect(translate('en', 'card')).toBe('card');
    expect(translate('en', 'section.empty')).toBe('section.empty');
  });

  it('handles null params and nullish interpolation values safely', () => {
    expect(translate('en', 'section.itemCount', null)).toBe('0 items');
    expect(translate('en', 'section.ariaLabel', null)).toBe('{label} items');
    expect(translate('en', 'notice.notIndexed', { dataCenter: null })).toContain('{dataCenter}');
    expect(translate('en', 'notice.notIndexed', { dataCenter: null })).not.toContain('null');
  });

  it('uses English plural rules when falling back to messages.en for a missing key', () => {
    const original = messages.cn.section.itemCount;
    delete messages.cn.section.itemCount;
    try {
      expect(translate('cn', 'section.itemCount', { count: 1 })).toBe('1 item');
      expect(translate('cn', 'section.itemCount', { count: 2 })).toBe('2 items');
    } finally {
      messages.cn.section.itemCount = original;
    }
  });
});

describe('locale-aware formatters', () => {
  it('formats numbers, prices, and velocities according to the given locale', () => {
    expect(formatPrice(25000, { locale: 'en' })).toBe('25,000');
    expect(formatPrice(25000, { locale: 'de' })).toBe('25.000');
    expect(formatNumber(0, { locale: 'en' })).toBe('0');
    expect(formatVelocity(12.3, { locale: 'de' })).toBe('12,3');
    expect(formatVelocity(12.3, { locale: 'en' })).toBe('12.3');
    expect(formatPrice(0, { locale: 'zh', none: '—' })).toBe('—');
    expect(formatPrice(25000, null)).toBe('25,000');
  });

  it('formats dates and relative timestamps in the active locale', () => {
    const now = 1_700_000_000_000;
    const fiveMinAgo = now - 5 * 60_000;
    const twoWeeksAgo = now - 14 * 86_400_000;
    expect(formatDate(now, { locale: 'en' })).toBe(new Date(now).toLocaleString('en'));
    expect(formatDate(now, { locale: 'de' })).toBe(new Date(now).toLocaleString('de'));
    expect(formatDate(0, { locale: 'zh', none: '—' })).toBe('—');
    expect(formatRelativeTime(fiveMinAgo, now, { locale: 'en' })).toBe('5 minutes ago');
    expect(formatRelativeTime(fiveMinAgo, now, { locale: 'zh' })).toBe('5分钟前');
    expect(formatRelativeTime(fiveMinAgo, now, { locale: 'ja' })).toBe('5 分前');
    expect(formatRelativeTime(fiveMinAgo, now, { locale: 'de' })).toBe('vor 5 Minuten');
    expect(formatRelativeTime(fiveMinAgo, now, { locale: 'fr' })).toBe('il y a 5 minutes');
    expect(formatRelativeTime(now - 10_000, now, { locale: 'zh', justNow: '刚刚' })).toBe('刚刚');
    expect(formatRelativeTime(twoWeeksAgo, now, { locale: 'de' })).toBe(
      new Date(twoWeeksAgo).toLocaleDateString('de')
    );
    expect(formatRelativeTime(twoWeeksAgo, null, { locale: 'de' })).toBe(
      new Date(twoWeeksAgo).toLocaleDateString('de')
    );
    expect(formatRelativeTime(fiveMinAgo, now, null)).toBe('5 minutes ago');
  });
});

describe('useI18n synchronization with <html lang>', () => {
  beforeEach(() => {
    vi.resetModules();
    localStorage.clear();
    document.documentElement.lang = '';
    document.title = '';
  });

  it('initializes from <html lang> when localStorage has no saved preference', async () => {
    document.documentElement.lang = 'ja-JP';
    const { useI18n } = await import('../composables/useI18n.js');
    const { language, htmlLang } = useI18n();

    expect(language.value).toBe('ja');
    expect(htmlLang.value).toBe('ja');
    expect(document.documentElement.lang).toBe('ja');
    expect(document.title).toBe('Mehrwert · アイテムマーケット');
  });

  it('prefers saved localStorage language over <html lang> and updates document metadata on change', async () => {
    document.documentElement.lang = 'zh';
    localStorage.setItem('language', 'de');

    const { nextTick } = await import('vue');
    const { useI18n } = await import('../composables/useI18n.js');
    const { language, setLanguage } = useI18n();

    expect(language.value).toBe('de');
    expect(document.documentElement.lang).toBe('de');
    expect(document.title).toBe('Mehrwert · Gegenstandsmarkt');

    setLanguage('fr');
    await nextTick();
    expect(document.documentElement.lang).toBe('fr');
    expect(document.title).toBe('Mehrwert · Marché des objets');
    expect(localStorage.getItem('language')).toBe('fr');

    // Unsupported codes are ignored
    setLanguage('es');
    await nextTick();
    expect(language.value).toBe('fr');
    expect(document.documentElement.lang).toBe('fr');
  });

  it('returns a shared singleton API without mutating DOM on pure helper import', async () => {
    document.documentElement.lang = 'en';
    document.title = 'Original';
    const mod = await import('../composables/useI18n.js');

    // Importing `translate` alone must not overwrite document metadata
    expect(mod.translate('de', 'header.title')).toBe('Gegenstandsmarkt');
    expect(document.documentElement.lang).toBe('en');
    expect(document.title).toBe('Original');

    const a = mod.useI18n();
    const b = mod.useI18n();
    expect(a).toBe(b);
    expect(document.title).toBe('Mehrwert · Item Market');
  });

  it('keeps syncing document metadata after the first consuming component unmounts', async () => {
    const { createApp, defineComponent, h, nextTick } = await import('vue');
    const { useI18n } = await import('../composables/useI18n.js');

    const First = defineComponent({
      setup() {
        const { t } = useI18n();
        return () => h('div', t('header.title'));
      },
    });

    const el = document.createElement('div');
    const app = createApp(First);
    app.mount(el);
    app.unmount();

    const { setLanguage } = useI18n();
    setLanguage('ja');
    await nextTick();
    expect(document.documentElement.lang).toBe('ja');
    expect(document.title).toBe('Mehrwert · アイテムマーケット');
  });
});
