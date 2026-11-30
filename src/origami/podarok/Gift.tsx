import type { CSSProperties, ReactNode } from 'react';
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
  /** Положение шнура в процентах ширины и высоты пластины. */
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

/** Узел мидзухики: две петли и узелок. Чисто декоративный. */
export function Knot() {
  const d = 'M37 20c-10-14-30-16-32-6s20 10 32 6c10 6 32 8 32-4s-22-10-32 4z';
  return (
    <svg className="pk-knot" viewBox="0 0 74 40" aria-hidden="true">
      <path d={d} fill="none" stroke="#fff" strokeWidth="2.4" />
      <path d={d} fill="none" stroke="#16203C" strokeWidth="1.4" />
      <circle cx="37" cy="20" r="5" fill="#16203C" />
    </svg>
  );
}

export function GiftTagView({ tag, className = '' }: { tag: GiftTag; className?: string }) {
  return (
    <div
      className={`pk-tag ${/^[\d\s.,]+$/.test(tag.value) ? '' : 'pk-tag-word'} ${className}`}
      role="img"
      aria-label={[tag.label, tag.value, tag.unit, tag.note, tag.stamp].filter(Boolean).join(' ')}
    >
      <div className="pk-tag-eb">{tag.label}</div>
      <div className="pk-tag-num">
        {tag.value}
        {tag.unit && <small>{tag.unit}</small>}
      </div>
      {tag.note && <p>{tag.note}</p>}
      {tag.stamp && (
        <span className="pk-hanko" aria-hidden="true">
          {tag.stamp}
        </span>
      )}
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
      {!open && (
        <>
          <div className="pk-cord-v" aria-hidden="true" />
          <div className="pk-cord-h" aria-hidden="true" />
          <Knot />
        </>
      )}
      <div className="pk-gift-body">{children}</div>
      {!open && tag && <GiftTagView tag={tag} />}
      {extra}
      {actions && <div className="pk-acts">{actions}</div>}
    </section>
  );
}
