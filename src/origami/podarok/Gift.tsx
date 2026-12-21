import { type CSSProperties, type ReactNode, useEffect, useState } from 'react';
import { readSeen, writeSeen } from '../anim/seen';
import '../styles/podarok.css';

export interface GiftTag {
  /** Надзаголовок ярлыка: «Осталось», «Следующее списание». */
  label: string;
  /** Крупное значение и единица: «40» «дн.». */
  value: string;
  unit?: string;
  /** Строка под значением: «до 9 января 2027». */
  note?: string;
  /** Печать на углу ярлыка: «активна», «скоро». */
  stamp?: string;
}

export interface GiftProps {
  /** Развёрнутый лист (подписка закончилась или её нет): без шнура, со схемой сгибов. */
  open?: boolean;
  /** Вертикальный шнур: процент ширины пластины. `cy` оставлен для совместимости и не используется: горизонтальный
   *  шнур идёт полосой между текстом и кнопками. */
  cx?: number;
  cy?: number;
  tag?: GiftTag | null;
  className?: string;
  label: string;
  testId?: string;
  /** Текст пластины: надзаголовок, заголовок, лид. */
  children: ReactNode;
  /** Кнопки внизу пластины (на телефоне под ярлыком). */
  actions?: ReactNode;
  /** Ещё один ярлык на шнуре (например, «Продление» с тумблером). */
  extra?: ReactNode;
}

/** Узел мидзухики: две петли и узелок (рисунок в podarok.css). Чисто декоративный. */
export function Knot() {
  return <span className="pk-knot" aria-hidden="true" />;
}

/** Слово на ярлыке не рвётся посередине: длинное название тарифа набирается мельче целиком. */
export function tagSizeClass(value: string): string {
  if (/^[\d\s.,]+$/.test(value)) return '';
  const longest = Math.max(0, ...value.split(/\s+/).map((w) => w.length));
  if (longest > 12) return 'pk-tag-word pk-tag-xlong';
  if (longest > 7) return 'pk-tag-word pk-tag-long';
  return 'pk-tag-word';
}

/** Печать «шлёпается» на ярлык один раз за вкладку и снова, когда меняется слово («скоро» -> «активна»). */
function Hanko({ text }: { text: string }) {
  const [fresh] = useState(() => readSeen('stamp') !== text);
  useEffect(() => {
    writeSeen('stamp', text);
  }, [text]);
  return (
    <span className={fresh ? 'pk-hanko pk-hanko-in' : 'pk-hanko'} aria-hidden="true">
      {text}
    </span>
  );
}

export function GiftTagView({ tag, className = '' }: { tag: GiftTag; className?: string }) {
  return (
    <div
      className={`pk-tag ${tagSizeClass(tag.value)} ${className}`}
      role="img"
      aria-label={[tag.label, tag.value, tag.unit, tag.note, tag.stamp].filter(Boolean).join(' ')}
    >
      <div className="pk-tag-eb">{tag.label}</div>
      <div className="pk-tag-num">
        {tag.value}
        {tag.unit && <small>{tag.unit}</small>}
      </div>
      {tag.note && <p>{tag.note}</p>}
      {tag.stamp && <Hanko key={tag.stamp} text={tag.stamp} />}
    </div>
  );
}

/**
 * «Подарок» (ЛК v2, вариант A): главная пластина экрана. Обвязанная - плоскость хурмы со шнуром из трёх нитей,
 * узлом и бумажным ярлыком; развёрнутая (`open`) - лист со схемой сгибов, без шнура. Одна на экран.
 */
export default function Gift({
  open = false,
  cx = 72,
  cy = 64,
  tag,
  className = '',
  label,
  testId,
  children,
  actions,
  extra,
}: GiftProps) {
  const style = { '--cx': `${cx}%`, '--cy': `${cy}%` } as CSSProperties;
  return (
    <section
      className={`pk-pl pk-gift ${open ? 'pk-open' : 'pk-pers'} ${className}`}
      style={style}
      aria-label={label}
      data-testid={testId}
    >
      {!open && <div className="pk-cord-v" aria-hidden="true" />}
      <div className="pk-gift-body">{children}</div>
      {!open && (
        // Горизонтальный шнур - полоса в потоке между текстом и кнопками: на любой ширине и при любой длине
        // текста он не ложится на текст. Ярлык висит над полосой справа от вертикального шнура.
        <div className="pk-cord-row">
          <div className="pk-cord-h" aria-hidden="true" />
          <Knot />
          {tag && <GiftTagView tag={tag} />}
        </div>
      )}
      {extra}
      {actions && <div className="pk-acts">{actions}</div>}
    </section>
  );
}
