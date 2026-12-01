import { describe, expect, it } from 'vitest';
import { crossEntryTarget, isMobileTarget } from '../src/mobile/env';

describe('isMobileTarget', () => {
  it('requires a coarse pointer and a narrow short edge', () => {
    expect(isMobileTarget(true, 390)).toBe(true);
    expect(isMobileTarget(true, 800)).toBe(false);
    expect(isMobileTarget(false, 390)).toBe(false);
    expect(isMobileTarget(false, 800)).toBe(false);
  });
});

describe('crossEntryTarget', () => {
  it('sends mobile devices from the desktop entry to /m, keeping the query', () => {
    expect(crossEntryTarget({ entry: 'desktop', pathname: '/', search: '?person=3', mobileTarget: true })).toBe('/m?person=3');
    expect(crossEntryTarget({ entry: 'desktop', pathname: '/login', search: '', mobileTarget: true })).toBe('/m/login');
  });

  it('sends desktop devices from the mobile entry back to the root', () => {
    expect(crossEntryTarget({ entry: 'mobile', pathname: '/m', search: '?person=3', mobileTarget: false })).toBe('/?person=3');
    expect(crossEntryTarget({ entry: 'mobile', pathname: '/m/login', search: '', mobileTarget: false })).toBe('/login');
  });

  it('stays put when the entry matches the device', () => {
    expect(crossEntryTarget({ entry: 'desktop', pathname: '/', search: '', mobileTarget: false })).toBeNull();
    expect(crossEntryTarget({ entry: 'mobile', pathname: '/m', search: '', mobileTarget: true })).toBeNull();
  });
});
