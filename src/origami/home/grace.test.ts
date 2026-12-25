import { describe, expect, it } from 'vitest';
import { graceInfo } from './grace';

const now = new Date('2026-12-25T20:00:00Z');

describe('graceInfo', () => {
  it('без признака от бота льготы нет (старый бот поля не присылает)', () => {
    expect(graceInfo({ end_date: '2026-12-31T14:35:51Z' }, now)).toBeNull();
    expect(graceInfo({ end_date: '2026-12-31T14:35:51Z', in_grace: false }, now)).toBeNull();
  });

  it('срок вышел: показываем дату оплаты, а не конец льготы', () => {
    expect(
      graceInfo(
        {
          end_date: '2026-12-31T14:35:51Z',
          in_grace: true,
          grace_until: '2026-12-31T14:35:51Z',
          paid_until: '2026-12-24T14:35:51Z',
        },
        now,
      ),
    ).toEqual({
      reason: 'expired',
      until: '2026-12-31T14:35:51Z',
      paidUntil: '2026-12-24T14:35:51Z',
    });
  });

  it('срок ещё идёт: кончился трафик', () => {
    expect(
      graceInfo(
        { end_date: '2027-01-25T00:00:00Z', in_grace: true, grace_until: '2027-01-01T00:00:00Z' },
        now,
      )?.reason,
    ).toBe('traffic');
  });

  it('битая дата не превращается в рабочую подписку', () => {
    expect(graceInfo({ end_date: 'нет', in_grace: true }, now)?.reason).toBe('expired');
  });
});
