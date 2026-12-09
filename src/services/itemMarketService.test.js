import { describe, it, expect } from 'vitest';
import {
  DEFAULT_LANGUAGE,
  getItemName,
  resolveItemName,
  toHtmlLang,
} from './itemMarketService.js';

describe('toHtmlLang', () => {
  it('maps internal cn code to BCP 47 zh', () => {
    expect(toHtmlLang('cn')).toBe('zh');
  });

  it('preserves standard BCP 47 language codes', () => {
    expect(toHtmlLang('en')).toBe('en');
    expect(toHtmlLang('ja')).toBe('ja');
    expect(toHtmlLang('de')).toBe('de');
    expect(toHtmlLang('fr')).toBe('fr');
  });

  it('returns undefined when no language is provided', () => {
    expect(toHtmlLang(undefined)).toBeUndefined();
    expect(toHtmlLang(null)).toBeUndefined();
    expect(toHtmlLang('')).toBeUndefined();
  });
});

describe('resolveItemName', () => {
  const fullItem = {
    id: 43983,
    name: {
      cn: '西兰花',
      en: 'Broccoli',
      ja: 'ブロッコリー',
      de: 'Brokkoli',
      fr: 'Brocoli',
    },
  };

  it('resolves the requested language and returns its code', () => {
    expect(resolveItemName(fullItem)).toEqual({ name: '西兰花', lang: DEFAULT_LANGUAGE });
    expect(resolveItemName(fullItem, 'ja')).toEqual({ name: 'ブロッコリー', lang: 'ja' });
    expect(resolveItemName(fullItem, 'en')).toEqual({ name: 'Broccoli', lang: 'en' });
  });

  it('falls back to the default language and reports the resolved fallback code', () => {
    const cnOnly = { id: 1, name: { cn: '测试' } };
    expect(resolveItemName(cnOnly, 'ja')).toEqual({ name: '测试', lang: 'cn' });
  });

  it('falls back to any available language entry when default is also missing', () => {
    const deOnly = { id: 2, name: { de: 'Beispiel' } };
    expect(resolveItemName(deOnly, 'ja')).toEqual({ name: 'Beispiel', lang: 'de' });
  });

  it('falls back to an English placeholder when no name is present', () => {
    expect(resolveItemName({ id: 99, name: {} }, 'ja')).toEqual({ name: 'Item 99', lang: 'en' });
    expect(resolveItemName({ id: 99 }, 'ja')).toEqual({ name: 'Item 99', lang: 'en' });
    expect(resolveItemName(null, 'ja')).toEqual({ name: '', lang: undefined });
  });

  it('handles legacy string names without guessing a language', () => {
    expect(resolveItemName({ id: 3, name: 'Plain Name' }, 'ja')).toEqual({
      name: 'Plain Name',
      lang: undefined,
    });
  });

  it('does not resolve inherited Object.prototype properties as names', () => {
    const item = { id: 4, name: { cn: '安全' } };
    expect(resolveItemName(item, 'toString')).toEqual({ name: '安全', lang: 'cn' });
  });
});

describe('getItemName', () => {
  it('returns the resolved display name string', () => {
    const item = { id: 1, name: { cn: '西兰花', ja: 'ブロッコリー' } };
    expect(getItemName(item, 'ja')).toBe('ブロッコリー');
    expect(getItemName(item, 'de')).toBe('西兰花');
  });
});
