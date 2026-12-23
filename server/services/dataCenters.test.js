import { describe, it, expect, vi, beforeEach } from 'vitest';

const fetchDataCenters = vi.fn();

vi.mock('./universalisClient.js', () => ({
  fetchDataCenters: (...args) => fetchDataCenters(...args),
}));

async function loadModule() {
  vi.resetModules();
  return await import('./dataCenters.js');
}

beforeEach(() => {
  fetchDataCenters.mockReset();
});

describe('dataCenters', () => {
  it('only includes a single China data center in the fallback list', async () => {
    const { getDataCenters, isKnownDataCenter } = await loadModule();
    const chinaDcs = getDataCenters().filter(dc => dc.region === '中国');

    expect(chinaDcs.map(dc => dc.name)).toEqual(['陆行鸟']);
    expect(isKnownDataCenter('陆行鸟')).toBe(true);
    expect(isKnownDataCenter('莫古力')).toBe(false);
    expect(isKnownDataCenter('猫小胖')).toBe(false);
    expect(isKnownDataCenter('豆豆柴')).toBe(false);
  });

  it('filters out legacy merged China DCs and duplicate world sets from Universalis', async () => {
    const { loadDataCenters, getDataCenters, getDataCenterNames } = await loadModule();
    const chinaWorlds = [1042, 1043, 1044, 1045, 1081, 1186];

    fetchDataCenters.mockResolvedValue([
      { name: 'Aether', region: 'North-America', worlds: [73, 79] },
      { name: 'Crystal', region: 'North-America', worlds: [91, 34] },
      { name: '陆行鸟', region: '中国', worlds: chinaWorlds },
      { name: '莫古力', region: '中国', worlds: chinaWorlds },
      { name: '猫小胖', region: '中国', worlds: chinaWorlds },
      { name: '豆豆柴', region: '中国', worlds: chinaWorlds },
      // Hypothetical duplicate DC with the exact same worlds in a different order
      { name: 'China-Mirror', region: '中国', worlds: [...chinaWorlds].reverse() },
    ]);

    await loadDataCenters();

    expect(getDataCenterNames()).toEqual(['Aether', 'Crystal', '陆行鸟']);
    expect(getDataCenters().find(dc => dc.name === '陆行鸟')?.worldCount).toBe(chinaWorlds.length);
  });

  it('keeps the canonical mainland name even when a mirror is listed first', async () => {
    const { loadDataCenters, getDataCenterNames, resolveDataCenter } = await loadModule();
    fetchDataCenters.mockResolvedValue([
      { name: 'China-Mirror', region: '中国', worlds: [1043, 1042] },
      { name: '陸行鳥', region: '繁中服', worlds: [4028, 4029] },
      { name: '陆行鸟', region: '中国', worlds: [1042, 1043] },
    ]);

    await loadDataCenters();
    expect(getDataCenterNames()).toEqual(['陆行鸟', '陸行鳥']);
    expect(resolveDataCenter('陆行鸟')).toBe('陆行鸟');
    expect(resolveDataCenter('猫小胖')).toBe('陆行鸟');
    expect(resolveDataCenter('陸行鳥')).toBe('陸行鳥');
  });

  it('resolves legacy China DC names to 陆行鸟 without marking them as separate sweep targets', async () => {
    const { resolveDataCenter, isKnownDataCenter } = await loadModule();

    expect(resolveDataCenter('陆行鸟')).toBe('陆行鸟');
    expect(resolveDataCenter('莫古力')).toBe('陆行鸟');
    expect(resolveDataCenter('猫小胖')).toBe('陆行鸟');
    expect(resolveDataCenter('豆豆柴')).toBe('陆行鸟');
    expect(resolveDataCenter('Aether')).toBe('Aether');
    expect(resolveDataCenter('Unknown')).toBeNull();
    expect(resolveDataCenter('')).toBeNull();

    expect(isKnownDataCenter('猫小胖')).toBe(false);
  });
});
