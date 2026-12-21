import { type CSSProperties, useEffect, useState } from 'react';
import { readSeenNumber, writeSeen } from '../anim/seen';

/**
 * Места по тарифу квадратиками. Место, которое заняли после прошлого показа, складывается из уголка (pk-in);
 * остальные стоят спокойно. `seenKey` = null, пока список устройств не пришёл: ноль до ответа сервера не запоминаем.
 */
export function DeviceSlots({
  total,
  limit,
  seenKey,
  label,
}: {
  total: number;
  limit: number;
  seenKey: string | null;
  label: string;
}) {
  const [seen, setSeen] = useState(() => ({
    from: (seenKey ? readSeenNumber(seenKey) : null) ?? total,
    total,
  }));
  // Число сменилось при открытом экране: новые места считаем от предыдущего.
  if (seen.total !== total) setSeen({ from: seen.total, total });

  useEffect(() => {
    if (seenKey) writeSeen(seenKey, String(total));
  }, [seenKey, total]);

  return (
    <ul className="pk-slots" aria-label={label}>
      {Array.from({ length: limit }, (_, i) => {
        const on = i < total;
        const fresh = on && i >= seen.from;
        return (
          <li
            key={i}
            className={fresh ? 'pk-on pk-in' : on ? 'pk-on' : ''}
            style={fresh ? ({ '--i': i - seen.from } as CSSProperties) : undefined}
          />
        );
      })}
    </ul>
  );
}
