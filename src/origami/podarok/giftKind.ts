import type { Subscription } from '@/types';

/** Вид подарка на «Обзоре»: работает, скоро закончится, без устройств, закончилась. */
export type GiftKind = 'active' | 'urgent' | 'new' | 'expired';

/** До конца столько дней или меньше - «скоро закончится». */
export const URGENT_DAYS = 3;

/**
 * Состояние «Обзора» (из правила главной: мастер, сводка, продление) плюс срок подписки → вид подарка.
 * Чистая функция, чтобы проверять тестами.
 */
export function giftKind(
  state: 'wizard' | 'summary' | 'renew',
  sub: Pick<Subscription, 'days_left' | 'is_active'>,
): GiftKind {
  if (state === 'renew') return 'expired';
  if (state === 'wizard') return 'new';
  return sub.is_active && Math.max(0, sub.days_left || 0) <= URGENT_DAYS ? 'urgent' : 'active';
}
