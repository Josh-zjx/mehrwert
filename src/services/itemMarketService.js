/**
 * Item Market Service
 *
 * Loads the item list from JSON and fetches market data straight from the
 * Universalis API. The backend is not in this path - it only supplies the
 * classification index (see backendApi.js).
 */

import { getItemMarketData } from './universalis.js';
import { logUserRequest } from './logger.js';
import itemListData from '../assets/itemlist.json';

const DEFAULT_LISTINGS_LIMIT = 5; // Limit listings per item to reduce network load
// History entries are what make this endpoint slow: at data-center scope, 100 items
// with entries=0 return in ~2s, while 20 items with entries=20 time out. We display
// listings and prices, and sale velocity comes from the backend index, so no
// history is needed at all.
const DEFAULT_ENTRIES_LIMIT = 0;
// Falls back only if the backend index does not name one. Must be a world or data
// center - regions span too many worlds and time out.
const DEFAULT_WORLD_NAME = '陆行鸟';

export const DEFAULT_LANGUAGE = 'cn';

export const LANGUAGES = [
  { code: 'cn', label: '中文' },
  { code: 'en', label: 'English' },
  { code: 'ja', label: '日本語' },
  { code: 'de', label: 'Deutsch' },
  { code: 'fr', label: 'Français' },
];

const VALID_LANGUAGES = new Set(LANGUAGES.map(l => l.code));

/**
 * Maps an internal language code (e.g. 'cn') to a BCP 47 HTML lang tag.
 * @param {string|null|undefined} lang - Internal language code
 * @returns {string|undefined}
 */
export function toHtmlLang(lang) {
  if (!lang) return undefined;
  return lang === 'cn' ? 'zh' : lang;
}

/**
 * Maps a BCP 47 HTML lang tag (e.g. 'zh', 'zh-CN', 'en-US') to an internal
 * language code, or undefined when the tag is missing or unsupported.
 * @param {string|null|undefined} htmlLang - BCP 47 language tag
 * @returns {string|undefined}
 */
export function fromHtmlLang(htmlLang) {
  if (!htmlLang || typeof htmlLang !== 'string') return undefined;
  const primary = htmlLang.trim().toLowerCase().split(/[-_]/)[0];
  if (primary === 'zh') return 'cn';
  return VALID_LANGUAGES.has(primary) ? primary : undefined;
}

/**
 * Resolves an item's display name and the language code it came from, falling
 * back to the default language or any available entry.
 * @param {Object|null|undefined} item - Item metadata from itemlist.json
 * @param {string} [lang] - Requested language code (cn, en, ja, de, fr)
 * @returns {{ name: string, lang: string|undefined }}
 */
export function resolveItemName(item, lang = DEFAULT_LANGUAGE) {
  if (!item?.name) {
    return item?.id !== undefined
      ? { name: `Item ${item.id}`, lang: 'en' }
      : { name: '', lang: undefined };
  }
  if (typeof item.name === 'string') {
    return { name: item.name, lang: undefined };
  }
  if (Object.hasOwn(item.name, lang) && item.name[lang]) {
    return { name: item.name[lang], lang };
  }
  if (Object.hasOwn(item.name, DEFAULT_LANGUAGE) && item.name[DEFAULT_LANGUAGE]) {
    return { name: item.name[DEFAULT_LANGUAGE], lang: DEFAULT_LANGUAGE };
  }
  const fallback = Object.entries(item.name).find(([, value]) => Boolean(value));
  if (fallback) {
    return { name: fallback[1], lang: fallback[0] };
  }
  return item.id !== undefined
    ? { name: `Item ${item.id}`, lang: 'en' }
    : { name: '', lang: undefined };
}

/**
 * Resolves an item's display name for the requested language, falling back to
 * the default language or any available entry.
 * @param {Object|null|undefined} item - Item metadata from itemlist.json
 * @param {string} [lang] - Language code (cn, en, ja, de, fr)
 * @returns {string}
 */
export function getItemName(item, lang = DEFAULT_LANGUAGE) {
  return resolveItemName(item, lang).name;
}

/**
 * Loads the item list from the JSON file
 * @returns {Array} Array of item objects with id, name, number, and req properties
 */
export function loadItemList() {
  return itemListData;
}

/**
 * Builds a lookup of itemID -> item metadata from the bundled item list
 * @returns {Map<number, Object>} Map of item ID to item metadata
 */
export function getItemListMap() {
  return new Map(loadItemList().map(item => [item.id, item]));
}

/**
 * Fetches market data for a specific set of item IDs.
 * Batching, rate limiting and progress reporting are handled by getItemMarketData.
 * @param {number[]} itemIDs - Item IDs to fetch
 * @param {Object} [options] - Fetch options
 * @param {string} [options.worldName] - World/data center name
 * @param {number} [options.listingsLimit] - Limit for listings per item
 * @param {number} [options.entriesLimit] - Limit for recent history entries per item
 * @param {Function|null} [options.progressCallback] - Called with progress 0-100
 * @param {Function|null} [options.onBatch] - Called with each batch's items as it
 *   lands, so the UI can fill in progressively
 * @returns {Promise<Object>} Object mapping item IDs to parsed market data
 */
export async function fetchMarketDataForIds(itemIDs, options = {}) {
  const {
    worldName = DEFAULT_WORLD_NAME,
    listingsLimit = DEFAULT_LISTINGS_LIMIT,
    entriesLimit = DEFAULT_ENTRIES_LIMIT,
    progressCallback = null,
    onBatch = null,
  } = options;

  if (!itemIDs || itemIDs.length === 0) {
    return {};
  }

  const effectiveWorldName = worldName || DEFAULT_WORLD_NAME;

  logUserRequest({
    worldName: effectiveWorldName,
    listingsLimit,
    entriesLimit,
    itemCount: itemIDs.length,
  });

  const marketData = await getItemMarketData(
    itemIDs,
    effectiveWorldName,
    listingsLimit,
    entriesLimit,
    progressCallback,
    null,
    onBatch
  );

  // A single-item request returns the parsed item directly
  if (marketData.itemID !== undefined) {
    return { [marketData.itemID]: marketData };
  }

  return marketData.items || {};
}

/**
 * Fetches market data for the given item IDs and attaches it to their metadata
 * from the bundled item list, localizing each item's name for the requested language.
 * @param {number[]} itemIDs - Item IDs to fetch
 * @param {Object} [options] - Fetch and localization options (also accepts all options from fetchMarketDataForIds)
 * @param {string} [options.lang] - Language code for localized item names (cn, en, ja, de, fr; defaults to DEFAULT_LANGUAGE)
 * @returns {Promise<Array>} Array of items with localized names and a marketData property attached
 */
export async function getItemsWithMarketData(itemIDs, options = {}) {
  const marketData = await fetchMarketDataForIds(itemIDs, options);
  const itemsById = getItemListMap();

  return itemIDs.map(id => {
    const info = itemsById.get(id);
    return {
      id,
      name: info ? getItemName(info, options.lang) : `Item ${id}`,
      number: info?.number || [],
      req: info?.req || [],
      marketData: marketData[id] || marketData[String(id)] || null,
    };
  });
}
