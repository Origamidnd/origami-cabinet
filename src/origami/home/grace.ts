import type { Subscription } from '@/types';

/**
 * Льготный период: подписка закончилась (или кончился трафик), временно работает только Telegram.
 *
 * - `expired` - вышел оплаченный срок;
 * - `traffic` - срок ещё идёт, кончился трафик.
 */
export interface GraceInfo {
  reason: 'expired' | 'traffic';
  /** До какого момента работает Telegram. */
  until: string | null;
  /** Настоящий конец оплаченного срока, а не конец льготного периода. */
  paidUntil: string;
}

type GraceInput = Pick<Subscription, 'end_date' | 'in_grace' | 'grace_until' | 'paid_until'>;

export function graceInfo(sub: GraceInput, now: Date = new Date()): GraceInfo | null {
  if (!sub.in_grace) return null;
  const paidUntil = sub.paid_until ?? sub.end_date;
  const paidAt = new Date(paidUntil).getTime();
  return {
    // Битая дата: считаем срок вышедшим, это безопаснее, чем обещать рабочую подписку.
    reason: paidAt > now.getTime() ? 'traffic' : 'expired',
    until: sub.grace_until ?? null,
    paidUntil,
  };
}
