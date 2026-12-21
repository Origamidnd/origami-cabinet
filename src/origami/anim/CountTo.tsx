import { animate } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { countFrom, reducedMotion, writeSeenNumber } from './seen';

export const COUNT_SECONDS = 1.1;

/**
 * Сумма, которая доезжает до нового значения от последнего увиденного. Первый показ и «меньше движения» -
 * сразу итог. По пути целые числа, в конце ровно то, что пришло с сервера.
 */
export function CountTo({
  value,
  seenKey,
  format,
  delay = 0,
}: {
  value: number;
  /** Ключ памяти «что уже видели»; с id клиента, чтобы после смены аккаунта не ехать от чужой суммы. */
  seenKey: string;
  format: (value: number) => string;
  /** Пауза, пока страница проявляется, секунды. */
  delay?: number;
}) {
  const [shown, setShown] = useState(() => (reducedMotion() ? value : countFrom(seenKey, value)));
  const current = useRef(shown);

  useEffect(() => {
    writeSeenNumber(seenKey, value);
    if (current.current === value) return;
    const finish = () => {
      current.current = value;
      setShown(value);
    };
    if (reducedMotion()) {
      finish();
      return;
    }
    const run = animate(current.current, value, {
      duration: COUNT_SECONDS,
      delay,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        const whole = Math.round(v);
        current.current = whole;
        setShown(whole);
      },
      onComplete: finish,
    });
    return () => run.stop();
  }, [value, seenKey, delay]);

  return <span className="og-count">{format(shown)}</span>;
}
