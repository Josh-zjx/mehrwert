import { describe, it, expect, vi, beforeEach } from 'vitest';

const fetchIndex = vi.fn();
const fetchDataCenters = vi.fn();
const fetchMarketDataForIds = vi.fn();

vi.mock('../services/backendApi.js', () => ({
  fetchIndex: (...args) => fetchIndex(...args),
  fetchDataCenters: (...args) => fetchDataCenters(...args),
}));

vi.mock('../services/itemMarketService.js', async (importOriginal) => ({
  ...(await importOriginal()),
  fetchMarketDataForIds: (...args) => fetchMarketDataForIds(...args),
}));

// Two real ids from the bundled item list
const HOT_ID = 43983;
const MILD_ID = 44041;

const CATALOG = {
  defaultDataCenter: 'Aether',
  dataCenters: [
    { name: 'Aether', region: 'North-America', worldCount: 8, indexed: 807, active: true },
    { name: 'Crystal', region: 'North-America', worldCount: 8, indexed: 807, active: true },
    { name: '陆行鸟', region: '中国', worldCount: 28, indexed: 807, active: true },
    // Beta data centers return rows but no sales, and should not be offered
    { name: 'NA Cloud DC (Beta)', region: 'NA-Cloud-DC', worldCount: 2, indexed: 807, active: false },
  ],
};

function marketDataFor(id) {
  return {
    itemID: id,
    hasData: true,
    listings: [{ pricePerUnit: 120, quantity: 99, total: 11880, worldName: 'Gilgamesh' }],
    listingsCount: 1,
    unitsForSale: 99,
    unitsSold: 0, // entries=0, so history is not requested
    prices: { currentAverage: 130, min: 120, max: 140 },
    saleVelocity: { regular: 5 },
    lastUploadTime: 1700000000000,
  };
}

function indexFor(dataCenter) {
  return {
    dataCenter,
    updatedAt: 1700000000000,
    sweeping: false,
    total: 807,
    indexed: 2,
    hotLimit: 1,
    mildThreshold: 14,
    velocities: { [HOT_ID]: 1500, [MILD_ID]: 400 },
  };
}

/**
 * Mount the component and let its onMounted fetch chain settle
 */
async function mount() {
  const { createApp, nextTick } = await import('vue');
  const { default: ItemMarketDisplay } = await import('./ItemMarketDisplay.vue');

  const el = document.createElement('div');
  const app = createApp(ItemMarketDisplay);
  app.mount(el);

  for (let i = 0; i < 30; i++) {
    await nextTick();
    await Promise.resolve();
  }

  return { el, app };
}

/**
 * Set the page URL before mounting, as a bookmarked link would
 */
function setUrl(search) {
  window.history.replaceState({}, '', `/${search}`);
}

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
  document.documentElement.lang = '';
  document.title = '';
  fetchIndex.mockReset();
  fetchDataCenters.mockReset();
  fetchMarketDataForIds.mockReset();
  setUrl('');

  fetchDataCenters.mockResolvedValue(CATALOG);
  fetchIndex.mockImplementation(async (dc) => indexFor(dc));
  fetchMarketDataForIds.mockImplementation(async (ids, opts) => {
    const items = Object.fromEntries(ids.map(id => [String(id), marketDataFor(id)]));
    opts?.onBatch?.(items); // the component renders from onBatch, not the return value
    return items;
  });
});

describe('ItemMarketDisplay', () => {
  it('surfaces a backend failure instead of rendering an empty page', async () => {
    const { nextTick } = await import('vue');
    fetchDataCenters.mockRejectedValue(new Error('Backend API error: 500 Internal Server Error'));

    const { el, app } = await mount();

    expect(el.innerHTML).toContain('Backend API error: 500');
    expect(fetchMarketDataForIds).not.toHaveBeenCalled();

    // Language picker stays available so users can still switch page UI language on backend failure
    const langSelect = el.querySelector('.field-lang select');
    expect(langSelect).not.toBeNull();
    langSelect.value = 'en';
    langSelect.dispatchEvent(new Event('change'));
    await nextTick();
    expect(el.querySelector('h1.title')?.textContent).toBe('Item Market');
    expect(el.querySelector('.error')?.textContent).toContain('Error: Backend API error: 500');
    app.unmount();
  });

  it('groups items by the policy the backend sends and renders market data', async () => {
    const { el, app } = await mount();
    const html = el.innerHTML;

    // Default language is cn, matching <html lang="zh">
    expect(document.documentElement.lang).toBe('zh');
    expect(document.title).toBe('Mehrwert · 物品市场');

    // Card labels are derived from the policy the backend sent
    expect(html).toContain('日均销量前 1');
    expect(html).toContain('≥ 14 件/天');
    expect(html).toContain('&lt; 14 件/天');

    expect(html).toContain('西兰花'); // item name comes from the bundled list
    expect(html).toContain('1,500'); // velocity from the index, not from market data

    // Card header shows the item icon and links the item name to Garland Tools
    const icon = el.querySelector('.card-head img.icon');
    expect(icon?.getAttribute('src')).toBe(
      `https://universalis-ffxiv.github.io/universalis-assets/icon2x/${HOT_ID}.png`
    );
    expect(el.querySelector('.card-head .rank')).toBeNull();

    const nameLink = el.querySelector('.card-head .name a');
    expect(nameLink?.textContent).toBe('西兰花');
    expect(nameLink?.getAttribute('href')).toBe(
      `https://www.garlandtools.org/db/#item/${HOT_ID}`
    );

    expect(el.textContent).toContain('120 金币'); // the unit is set in its own span
    // Expected profit: the item's largest quantity (50) at the cheapest listing (120)
    expect(el.textContent).toContain('预期收益');
    expect(el.textContent).toContain('6,000 金币');

    // Listings stay collapsed until the user opens them
    expect(html).toContain('在售列表（1）');
    expect(html).not.toContain('Gilgamesh');

    // Only the hot card was fetched; mild/cold stay collapsed and unfetched
    expect(fetchMarketDataForIds).toHaveBeenCalledTimes(1);
    expect(fetchMarketDataForIds.mock.calls[0][0]).toEqual([HOT_ID]);
    app.unmount();
  });

  it('orders hot items by expected profit, not by velocity', async () => {
    // Both items are hot; the slower seller has the dearer listing
    fetchIndex.mockImplementation(async (dc) => ({ ...indexFor(dc), hotLimit: 2 }));
    fetchMarketDataForIds.mockImplementation(async (ids, opts) => {
      const items = Object.fromEntries(ids.map(id => [String(id), marketDataFor(id)]));
      items[String(MILD_ID)].listings[0].pricePerUnit = 500;
      opts?.onBatch?.(items);
      return items;
    });

    const { el, app } = await mount();
    const text = el.textContent;

    // 50 × 500 = 25,000 beats 50 × 120 = 6,000, so the slower item comes first
    expect(text.indexOf('香风月桂叶')).toBeLessThan(text.indexOf('西兰花'));
    expect(text).toContain('25,000 金币');
    expect(fetchMarketDataForIds).toHaveBeenCalledTimes(1);
    app.unmount();
  });

  it('defaults to the backend default data center and puts it in the URL', async () => {
    const { app } = await mount();

    expect(fetchIndex).toHaveBeenCalledWith('Aether');
    const params = new URLSearchParams(window.location.search);
    expect(params.get('region')).toBe('North-America');
    expect(params.get('dc')).toBe('Aether');
    app.unmount();
  });

  it('honours a bookmarked region and data center from the URL', async () => {
    setUrl('?region=North-America&dc=Crystal');

    const { el, app } = await mount();

    expect(fetchIndex).toHaveBeenCalledWith('Crystal');
    // Market data is fetched for the bookmarked data center, not the default
    expect(fetchMarketDataForIds.mock.calls[0][1].worldName).toBe('Crystal');
    expect(el.querySelector('.field-dc select')?.value).toBe('Crystal');
    app.unmount();
  });

  it('hides the data center dropdown for China region and resolves legacy China bookmarks', async () => {
    const { nextTick } = await import('vue');
    // Legacy bookmark pointing at a pre-merge China DC
    setUrl('?region=%E4%B8%AD%E5%9B%BD&dc=%E7%8C%AB%E5%B0%8F%E8%83%96');

    const { el, app } = await mount();

    expect(fetchIndex).toHaveBeenCalledWith('陆行鸟');
    expect(fetchMarketDataForIds.mock.calls[0][1].worldName).toBe('陆行鸟');
    expect(el.querySelector('.field-region select')?.value).toBe('中国');
    // DC selection dropdown must be hidden for China region
    expect(el.querySelector('.field-dc')).toBeNull();
    const params = new URLSearchParams(window.location.search);
    expect(params.get('region')).toBe('中国');
    expect(params.get('dc')).toBeNull();

    // Switching to another region brings the DC dropdown back
    const regionSelect = el.querySelector('.field-region select');
    regionSelect.value = 'North-America';
    regionSelect.dispatchEvent(new Event('change'));
    for (let i = 0; i < 15; i++) {
      await nextTick();
      await Promise.resolve();
    }
    expect(el.querySelector('.field-dc select')?.value).toBe('Aether');

    // Switching back to China hides it again
    regionSelect.value = '中国';
    regionSelect.dispatchEvent(new Event('change'));
    for (let i = 0; i < 15; i++) {
      await nextTick();
      await Promise.resolve();
    }
    expect(el.querySelector('.field-dc')).toBeNull();
    expect(new URLSearchParams(window.location.search).get('dc')).toBeNull();
    app.unmount();
  });

  it('resolves legacy China DC-only bookmarks and collapses duplicate China DCs', async () => {
    fetchDataCenters.mockResolvedValue({
      defaultDataCenter: 'Aether',
      dataCenters: [
        ...CATALOG.dataCenters,
        { name: '莫古力', region: '中国', worldCount: 28, indexed: 807, active: true },
        { name: '猫小胖', region: '中国', worldCount: 28, indexed: 807, active: true },
        { name: '豆豆柴', region: '中国', worldCount: 28, indexed: 807, active: true },
      ],
    });
    setUrl('?dc=%E8%8E%AB%E5%8F%A4%E5%8A%9B');

    const { el, app } = await mount();

    expect(fetchIndex).toHaveBeenCalledWith('陆行鸟');
    expect(fetchMarketDataForIds.mock.calls[0][1].worldName).toBe('陆行鸟');
    expect(el.querySelector('.field-dc')).toBeNull();
    expect(new URLSearchParams(window.location.search).get('region')).toBe('中国');
    expect(new URLSearchParams(window.location.search).get('dc')).toBeNull();
    app.unmount();
  });

  it('falls back to the default when the URL names an unknown data center', async () => {
    setUrl('?region=Atlantis&dc=Nowhere');

    const { app } = await mount();

    expect(fetchIndex).toHaveBeenCalledWith('Aether');
    expect(new URLSearchParams(window.location.search).get('dc')).toBe('Aether');
    app.unmount();
  });

  it('resolves the region from the data center alone', async () => {
    // A bookmark with only ?dc= should still place the region correctly
    setUrl('?dc=Crystal');

    const { app } = await mount();

    expect(fetchIndex).toHaveBeenCalledWith('Crystal');
    expect(new URLSearchParams(window.location.search).get('region')).toBe('North-America');
    app.unmount();
  });

  it('hides data centers that have no recorded sales', async () => {
    const { el, app } = await mount();

    expect(el.innerHTML).not.toContain('NA Cloud DC (Beta)');
    app.unmount();
  });

  it('lets the user switch page UI, html lang, and item names across all 5 languages', async () => {
    const { nextTick } = await import('vue');
    const { el, app } = await mount();

    const langSelect = el.querySelector('.field-lang select');
    expect(langSelect).not.toBeNull();
    expect([...langSelect.options].map(o => o.value)).toEqual(['cn', 'en', 'ja', 'de', 'fr']);
    expect(langSelect.value).toBe('cn');
    expect(document.documentElement.lang).toBe('zh');
    const initialLink = el.querySelector('.card-head .name a');
    expect(initialLink?.textContent).toBe('西兰花');
    expect(initialLink?.getAttribute('lang')).toBe('zh');

    const expected = {
      en: {
        name: 'Broccoli',
        htmlLang: 'en',
        title: 'Item Market',
        docTitle: 'Mehrwert · Item Market',
        langLabel: 'Language',
        subtitle: 'Top 1 by daily sales',
        profit: 'Expected profit',
        gil: '6,000 gil',
      },
      ja: {
        name: 'ブロッコリー',
        htmlLang: 'ja',
        title: 'アイテムマーケット',
        docTitle: 'Mehrwert · アイテムマーケット',
        langLabel: '言語',
        subtitle: '日次販売数 上位 1 件',
        profit: '予想収益',
        gil: '6,000 ギル',
      },
      de: {
        name: 'Brokkoli',
        htmlLang: 'de',
        title: 'Gegenstandsmarkt',
        docTitle: 'Mehrwert · Gegenstandsmarkt',
        langLabel: 'Sprache',
        subtitle: 'Top 1 nach Tagesverkäufen',
        profit: 'Erwarteter Gewinn',
        gil: '6.000 Gil',
      },
      fr: {
        name: 'Brocoli',
        htmlLang: 'fr',
        title: 'Marché des objets',
        docTitle: 'Mehrwert · Marché des objets',
        langLabel: 'Langue',
        subtitle: 'Top 1 des ventes par jour',
        profit: 'Bénéfice estimé',
        gil: 'gils',
      },
      cn: {
        name: '西兰花',
        htmlLang: 'zh',
        title: '物品市场',
        docTitle: 'Mehrwert · 物品市场',
        langLabel: '语言',
        subtitle: '日均销量前 1',
        profit: '预期收益',
        gil: '6,000 金币',
      },
    };

    for (const [code, spec] of Object.entries(expected)) {
      langSelect.value = code;
      langSelect.dispatchEvent(new Event('change'));
      await nextTick();
      const link = el.querySelector('.card-head .name a');
      expect(link?.textContent).toBe(spec.name);
      expect(link?.getAttribute('lang')).toBe(spec.htmlLang);
      expect(document.documentElement.lang).toBe(spec.htmlLang);
      expect(document.title).toBe(spec.docTitle);
      expect(el.querySelector('h1.title')?.textContent).toBe(spec.title);
      expect(langSelect.getAttribute('aria-label')).toBe(spec.langLabel);
      expect(el.textContent).toContain(spec.subtitle);
      expect(el.textContent).toContain(spec.profit);
      expect(el.textContent).toContain(spec.gil);
      expect(localStorage.getItem('language')).toBe(code);
    }

    // Switching language should not re-fetch index or market data
    expect(fetchIndex).toHaveBeenCalledTimes(1);
    expect(fetchMarketDataForIds).toHaveBeenCalledTimes(1);
    app.unmount();
  });

  it('renders consistently with a preset <html lang> when no language is stored', async () => {
    document.documentElement.lang = 'en';

    const { el, app } = await mount();

    expect(document.documentElement.lang).toBe('en');
    expect(el.querySelector('h1.title')?.textContent).toBe('Item Market');
    expect(el.querySelector('.card-head .name a')?.textContent).toBe('Broccoli');
    expect(el.textContent).toContain('Expected profit');
    expect(el.textContent).toContain('Listings (1)');
    app.unmount();
  });
});
