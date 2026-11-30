import { describe, expect, it } from 'vitest';
import { giftKind } from './giftKind';

describe('giftKind', () => {
  const on = { is_active: true, days_left: 40 };
  it('продление → закончилась, мастер → без устройств', () => {
    expect(giftKind('renew', on)).toBe('expired');
    expect(giftKind('wizard', on)).toBe('new');
  });
  it('сводка: больше трёх дней - работает, три и меньше - скоро', () => {
    expect(giftKind('summary', on)).toBe('active');
    expect(giftKind('summary', { ...on, days_left: 4 })).toBe('active');
    expect(giftKind('summary', { ...on, days_left: 3 })).toBe('urgent');
    expect(giftKind('summary', { ...on, days_left: 0 })).toBe('urgent');
  });
});
