import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { registerOrigamiLocales } from '../i18n';
import Gift, { type GiftTag } from './Gift';

registerOrigamiLocales();

/** «Баланс» в панели: сумма на подарке вместо стоковой карточки. Пополнение и история ниже - стоковые. */
export function BalanceGift({ amount, currency }: { amount: ReactNode; currency: string }) {
  const { t } = useTranslation();
  return (
    <div className="og pk og-wide">
      <div className="pk-board" style={{ marginTop: 0 }}>
        <Gift
          className="pk-c12 pk-page-gift"
          cx={86}
          cy={88}
          label={t('origami.podarok.balanceEb')}
          testId="balance-gift"
        >
          <div className="og-eyebrow">{t('origami.podarok.balanceEb')}</div>
          <div className="pk-big pk-sub-days">
            {typeof amount === 'string' ? amount.replace(/[,.]00$/, '') : amount}
            <small>{currency}</small>
          </div>
          <p className="pk-lead">{t('origami.podarok.balanceLead')}</p>
        </Gift>
      </div>
    </div>
  );
}

/** «Друзья» в панели (простая схема «процент с платежей»): приглашение на подарке, число друзей - тёмная плоскость. */
export function FriendsGift({
  total,
  active,
  earned,
  earnedZero,
  percent,
}: {
  total: number;
  active: number;
  earned: string;
  /** Ещё ничего не заработано: на ярлыке процент, а не «+0». */
  earnedZero: boolean;
  percent: number;
}) {
  const { t } = useTranslation();
  return (
    <div className="og pk og-wide">
      <div className="pk-board" style={{ marginTop: 0 }}>
        <Gift
          className="pk-c8 pk-page-gift"
          cx={74}
          cy={62}
          label={t('origami.podarok.friendsEb')}
          testId="friends-gift"
          tag={
            earnedZero
              ? {
                  label: t('origami.podarok.friendsTagZero'),
                  value: `${percent}%`,
                  note: t('origami.podarok.friendsTagZeroNote'),
                }
              : {
                  label: t('origami.podarok.friendsTag'),
                  value: earned,
                  note: t('origami.podarok.friendsTagNote'),
                }
          }
        >
          <div className="og-eyebrow">{t('origami.podarok.friendsEb')}</div>
          <h2>
            {t('origami.podarok.friendsTitle')} <em>{t('origami.podarok.friendsAccent')}</em>
          </h2>
          <p className="pk-lead">{t('origami.podarok.friendsLead', { percent })}</p>
        </Gift>
        <section className="pk-pl pk-inkpl pk-c4" data-testid="friends-count">
          <div className="og-eyebrow">{t('origami.podarok.friendsCountEb')}</div>
          <div className="pk-big">
            {total}
            <small>
              {total === 0
                ? t('origami.podarok.friendsNone')
                : t('origami.podarok.friendsWord', { count: total })}
            </small>
          </div>
          <p className="og-sm" style={{ marginTop: 12 }}>
            {total === 0
              ? t('origami.podarok.friendsCountNoteZero')
              : `${t('origami.podarok.payingCount', { count: active })}. ${t('origami.podarok.friendsCountNote', { percent })}`}
          </p>
        </section>
      </div>
    </div>
  );
}

/**
 * «Друзья» в панели при схеме уровней: награды не процент, а дни и деньги по таблице уровней. Подарок с тем,
 * что получат друг и вы, на ярлыке ваш уровень; тёмная плоскость - число друзей и сколько осталось до следующего.
 */
export function LevelsGift({
  total,
  lead,
  tag,
  note,
}: {
  total: number;
  lead: string;
  tag: GiftTag;
  note: string;
}) {
  const { t } = useTranslation();
  return (
    <div className="og pk og-wide">
      <div className="pk-board" style={{ marginTop: 0 }}>
        <Gift
          className="pk-c8 pk-page-gift"
          cx={74}
          cy={62}
          label={t('origami.podarok.friendsEb')}
          testId="friends-gift"
          tag={tag}
        >
          <div className="og-eyebrow">{t('origami.podarok.friendsEb')}</div>
          <h2>
            {t('origami.podarok.friendsTitle')} <em>{t('origami.podarok.friendsAccent')}</em>
          </h2>
          <p className="pk-lead">{lead}</p>
        </Gift>
        <section className="pk-pl pk-inkpl pk-c4" data-testid="friends-count">
          <div className="og-eyebrow">{t('origami.podarok.friendsCountEb')}</div>
          <div className="pk-big">
            {total}
            <small>
              {total === 0
                ? t('origami.podarok.friendsNone')
                : t('origami.podarok.friendsWord', { count: total })}
            </small>
          </div>
          <p className="og-sm" style={{ marginTop: 12 }}>
            {note}
          </p>
        </section>
      </div>
    </div>
  );
}
