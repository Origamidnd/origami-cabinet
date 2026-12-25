import { describe, expect, it } from 'vitest';
import { ticketState } from './ticketState';

const base = {
  is_active: true,
  is_limited: false,
  is_trial: false,
  status: 'active',
  days_left: 40,
  hours_left: 960,
};

describe('ticketState', () => {
  it('активная подписка: дни, зелёная метка, без подсветки', () => {
    expect(ticketState(base)).toEqual({
      expired: false,
      urgent: false,
      amount: 40,
      unit: 'd',
      tagKey: 'origami.overview.active',
      tone: 'ok',
    });
  });

  it('три дня и меньше: подсветка', () => {
    expect(ticketState({ ...base, days_left: 3 }).urgent).toBe(true);
    expect(ticketState({ ...base, days_left: 4 }).urgent).toBe(false);
  });

  it('последние сутки: часы вместо нуля дней', () => {
    const s = ticketState({ ...base, days_left: 0, hours_left: 7 });
    expect(s).toMatchObject({ amount: 7, unit: 'h', urgent: true, expired: false });
  });

  it('закончилась: метка «Истекла», а у приостановленной своя', () => {
    const off = { ...base, is_active: false, days_left: 0, hours_left: 0 };
    expect(ticketState({ ...off, status: 'expired' })).toMatchObject({
      expired: true,
      urgent: false,
      tagKey: 'origami.renew.expiredNoDate',
      tone: 'warn',
    });
    expect(ticketState({ ...off, status: 'disabled' }).tagKey).toBe('subscription.pause.suspended');
  });

  it('льготный период: закончилась, метка «Только Telegram», даже если бот считает её активной', () => {
    const s = ticketState({
      ...base,
      in_grace: true,
      end_date: '2099-01-01T00:00:00Z',
      paid_until: '2020-01-01T00:00:00Z',
    });
    expect(s).toMatchObject({ expired: true, tagKey: 'origami.grace.tag', tone: 'warn' });
  });

  it('исчерпан трафик: не «закончилась», но метка предупреждения', () => {
    const s = ticketState({ ...base, is_active: false, is_limited: true });
    expect(s).toMatchObject({
      expired: false,
      tagKey: 'subscription.trafficLimited',
      tone: 'warn',
    });
  });

  it('тест: своя метка', () => {
    expect(ticketState({ ...base, is_trial: true }).tagKey).toBe('origami.overview.trial');
  });

  it('истекла после того, как кончился трафик: "Истекла", а не "Трафик исчерпан"', () => {
    const t = ticketState({
      ...base,
      is_active: false,
      is_limited: true,
      is_expired: true,
      status: 'expired',
      days_left: 0,
      hours_left: 0,
    });
    expect(t.expired).toBe(true);
    expect(t.tagKey).toBe('origami.renew.expiredNoDate');
  });

  it('трафик исчерпан у действующей подписки: по-прежнему "Трафик исчерпан"', () => {
    const t = ticketState({
      ...base,
      is_active: false,
      is_limited: true,
      is_expired: false,
      status: 'limited',
    });
    expect(t.expired).toBe(false);
    expect(t.tagKey).toBe('subscription.trafficLimited');
  });
});
