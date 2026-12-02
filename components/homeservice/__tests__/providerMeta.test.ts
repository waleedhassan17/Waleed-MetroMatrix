import { providerMetaLine, TRADE_PLURAL } from '../providerMeta';
import { SERVICE_CATEGORIES } from '../../../constants/HomeServiceTheme';

const base: any = { rating: 4.83, reviews: 32, distanceKm: null, distanceApprox: false, isOnline: false };

describe('providerMetaLine', () => {
  it('shows only what is known', () => {
    expect(providerMetaLine(base)).toBe('4.8★ (32)');
    expect(providerMetaLine({ ...base, distanceKm: 1.2 })).toBe('4.8★ (32) · 1.2 km');
  });

  it('never claims availability: being online does not change the line', () => {
    expect(providerMetaLine({ ...base, distanceKm: 1.2, isOnline: true })).toBe('4.8★ (32) · 1.2 km');
    expect(providerMetaLine({ ...base, availableNow: true })).toBe('4.8★ (32)');
  });

  it('marks an approximate distance and a provider with no reviews yet', () => {
    expect(providerMetaLine({ ...base, reviews: 0, distanceKm: 3, distanceApprox: true })).toBe('New · ~3 km');
  });
});

describe('TRADE_PLURAL', () => {
  it('names every trade the app ships, cleaners included', () => {
    expect(Object.keys(TRADE_PLURAL).sort()).toEqual([...SERVICE_CATEGORIES].sort());
    expect(SERVICE_CATEGORIES).toContain('cleaners');
    expect(TRADE_PLURAL.cleaners).toBe('cleaners');
  });
});
