import { describe, expect, it } from 'vitest';
import { sanitizeRedirect } from '../src/lib/redirect';

describe('sanitizeRedirect', () => {
  it('keeps same-origin paths', () => {
    expect(sanitizeRedirect('/m/?person=3')).toBe('/m/?person=3');
    expect(sanitizeRedirect('/login')).toBe('/login');
  });

  it('takes the first value of an array query', () => {
    expect(sanitizeRedirect(['/m', '/other'])).toBe('/m');
  });

  it('falls back to the root for foreign or unsafe values', () => {
    expect(sanitizeRedirect('https://evil.example.com')).toBe('/');
    expect(sanitizeRedirect('//evil.example.com')).toBe('/');
    expect(sanitizeRedirect('javascript:alert(1)')).toBe('/');
    expect(sanitizeRedirect('m/login')).toBe('/');
    expect(sanitizeRedirect(undefined)).toBe('/');
    expect(sanitizeRedirect(null)).toBe('/');
    expect(sanitizeRedirect(42)).toBe('/');
  });
});
