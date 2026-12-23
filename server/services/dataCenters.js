/**
 * Data Centers
 *
 * Resolves which data centers exist, straight from Universalis. The game's topology
 * is never hardcoded here - whatever Universalis serves is by definition what it
 * supports, so new data centers appear without a code change.
 *
 * Everything in this app is scoped to a data center, never a region: players cannot
 * trade across data centers, so region-wide prices are not actionable. Region
 * queries also span 30+ worlds and exceed Universalis' ~11s gateway timeout.
 */

import { fetchDataCenters } from './universalisClient.js';

// Legacy China data centers merged into 陆行鸟. Universalis still aliases these
// names to 陆行鸟, so we map them to the single canonical DC to avoid sweeping
// identical data redundantly while keeping old bookmarks and env configs working.
const LEGACY_DATA_CENTER_ALIASES = {
  莫古力: '陆行鸟',
  猫小胖: '陆行鸟',
  豆豆柴: '陆行鸟',
};

// Used only if Universalis is unreachable at startup, so the server still boots and
// serves a previously persisted index. Refreshed from the API whenever it responds.
const FALLBACK = [
  { name: 'Elemental', region: 'Japan' },
  { name: 'Gaia', region: 'Japan' },
  { name: 'Mana', region: 'Japan' },
  { name: 'Meteor', region: 'Japan' },
  { name: 'Aether', region: 'North-America' },
  { name: 'Primal', region: 'North-America' },
  { name: 'Crystal', region: 'North-America' },
  { name: 'Dynamis', region: 'North-America' },
  { name: 'Chaos', region: 'Europe' },
  { name: 'Light', region: 'Europe' },
  { name: 'Materia', region: 'Oceania' },
  { name: '陆行鸟', region: '中国' },
  { name: '한국', region: '한국' },
  { name: '陸行鳥', region: '繁中服' },
];

let dataCenters = FALLBACK.map(dc => ({ ...dc, worldCount: 0 }));

/**
 * Refresh the data center list from Universalis.
 * Falls back to the bundled snapshot if the API is unreachable.
 * @returns {Promise<void>}
 */
async function loadDataCenters() {
  try {
    const raw = await fetchDataCenters();
    const indexByWorldSet = new Map();
    const parsed = [];

    for (const dc of raw) {
      if (!dc?.name || !dc?.region) continue;
      if (Object.hasOwn(LEGACY_DATA_CENTER_ALIASES, dc.name)) continue;

      const worlds = Array.isArray(dc.worlds) ? dc.worlds : [];
      if (worlds.length > 0) {
        const key = `${dc.region}:${[...worlds].sort((a, b) => a - b).join(',')}`;
        const existing = indexByWorldSet.get(key);
        if (existing !== undefined) {
          // Alias resolution depends on the canonical name, regardless of
          // whether a mirror appears earlier in the upstream catalog.
          if (dc.region === '中国' && dc.name === '陆行鸟') {
            parsed[existing].name = dc.name;
          }
          continue;
        }
        indexByWorldSet.set(key, parsed.length);
      }

      parsed.push({
        name: dc.name,
        region: dc.region,
        worldCount: worlds.length,
      });
    }

    if (parsed.length === 0) {
      throw new Error('Universalis returned no data centers');
    }

    dataCenters = parsed;
    console.log(`[DataCenters] Loaded ${dataCenters.length} data centers from Universalis`);
  } catch (error) {
    console.error(`[DataCenters] Falling back to bundled list:`, error.message);
  }
}

/**
 * @returns {Array<{name: string, region: string, worldCount: number}>} All known data centers
 */
function getDataCenters() {
  return dataCenters;
}

/**
 * @returns {string[]} Every known data center name
 */
function getDataCenterNames() {
  return dataCenters.map(dc => dc.name);
}

/**
 * @param {string} name - Data center name
 * @returns {boolean} True if Universalis knows this canonical data center
 */
function isKnownDataCenter(name) {
  return dataCenters.some(dc => dc.name === name);
}

/**
 * Resolve a requested data center name (including merged legacy aliases) to its
 * canonical known data center name, or null if unknown.
 * @param {string} name - Requested data center name
 * @returns {string|null} Canonical data center name, or null
 */
function resolveDataCenter(name) {
  if (!name) return null;
  if (isKnownDataCenter(name)) return name;
  const canonical = Object.hasOwn(LEGACY_DATA_CENTER_ALIASES, name)
    ? LEGACY_DATA_CENTER_ALIASES[name]
    : null;
  return canonical && isKnownDataCenter(canonical) ? canonical : null;
}

export {
  loadDataCenters,
  getDataCenters,
  getDataCenterNames,
  isKnownDataCenter,
  resolveDataCenter,
  LEGACY_DATA_CENTER_ALIASES,
};
