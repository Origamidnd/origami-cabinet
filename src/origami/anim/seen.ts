import { safeSession } from '@/utils/safeStorage';

/**
 * Что клиент уже видел в этой вкладке: сумма баланса, число занятых мест, печать. Анимация играет только на
 * изменении, а не при каждом открытии экрана. Хранится в sessionStorage: оплата уводит на сайт платёжки, и после
 * возврата страница загружается заново.
 */
const PREFIX = 'og-seen:';

export function readSeen(key: string): string | null {
  return safeSession.getItem(PREFIX + key);
}

export function writeSeen(key: string, value: string): void {
  safeSession.setItem(PREFIX + key, value);
}

export function readSeenNumber(key: string): number | null {
  const raw = readSeen(key);
  if (raw === null || raw === '') return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

/**
 * Одну сумму показывают сразу в нескольких местах (меню, «Обзор», «Баланс»), и страница догружается позже меню.
 * Поэтому свежую смену помним ещё немного: кто открылся следом, тоже едет от прежней суммы.
 */
const FRESH_MS = 2500;
const changes = new Map<string, { from: number; to: number; at: number }>();

export function writeSeenNumber(key: string, value: number): void {
  const prev = readSeenNumber(key);
  if (prev !== null && prev !== value) changes.set(key, { from: prev, to: value, at: Date.now() });
  writeSeen(key, String(value));
}

/** От какого числа ехать к `value`; то же самое число - ехать не надо. */
export function countFrom(key: string, value: number): number {
  const last = changes.get(key);
  if (last && last.to === value && Date.now() - last.at < FRESH_MS) return last.from;
  return readSeenNumber(key) ?? value;
}

export function reducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}
