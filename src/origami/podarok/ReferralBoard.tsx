import { useTranslation } from 'react-i18next';
import { CheckIcon, CopyIcon } from '@/components/icons';
import { registerOrigamiLocales } from '../i18n';

registerOrigamiLocales();

/**
 * «Друзья» в панели (ЛК v2 «Подарок»): ссылки, условия, список приглашённых, начисления и заявка в партнёры
 * на одной доске из плоскостей. Только вид: данные и действия приходят из стоковой страницы Referral.
 */

export interface RefLink {
  id: 'bot' | 'cabinet';
  label: string;
  url: string;
}

export interface RefTerm {
  label: string;
  value: string;
}

export interface RefFriend {
  id: number | string;
  name: string;
  date: string;
  paid: boolean;
}

export interface RefEarning {
  id: number | string;
  name: string;
  meta: string;
  amount: string;
}

export interface RefStep {
  level: number;
  title: string;
  current: boolean;
  /** Что получаете вы; null - на этом уровне вам не начисляется. */
  reward: string | null;
  /** Когда уровень действует: «доступен сразу», «от 5 приглашённых». */
  condition: string;
  /** Что получает приглашённый. */
  referee?: string;
}

/** Схема уровней: лестница вместо четырёх чисел. */
export interface RefLadder {
  mode: string;
  steps: RefStep[];
  /** Старый сервер без разбора по частям: уровни строками. */
  fallback: string[];
  empty: string;
  /** Строки под лестницей: сколько осталось до следующего уровня, личная ставка. */
  foot: string[];
}

export interface RefPartnerCta {
  title: string;
  text: string;
  button: string;
  onClick: () => void;
}

export default function ReferralBoard({
  links,
  copied,
  onCopy,
  onShare,
  shareDisabled,
  hint,
  terms,
  ladder,
  friends,
  earnings,
  partner,
}: {
  links: RefLink[];
  copied: RefLink['id'] | null;
  onCopy: (link: RefLink) => void;
  onShare: () => void;
  shareDisabled: boolean;
  hint: string;
  /** Простая схема: условия числами на тёмной плоскости. */
  terms: RefTerm[] | null;
  /** Схема уровней: лестница на тёмной плоскости. */
  ladder: RefLadder | null;
  friends: RefFriend[];
  earnings: RefEarning[];
  partner: RefPartnerCta | null;
}) {
  const { t } = useTranslation();
  return (
    <div className="og pk og-wide pk-ref">
      <div className="pk-board">
        <section
          className={`pk-pl pk-white ${terms ? 'pk-c8' : ladder ? 'pk-c7' : 'pk-c12'}`}
          data-testid="ref-links"
        >
          <span className="og-eyebrow">{t('origami.podarok.ref.linksEb')}</span>
          <h2 className="pk-ref-h">{t('origami.podarok.ref.linksTitle')}</h2>
          <div className="pk-ref-links">
            {links.map((l) => (
              <div className="pk-ref-link" key={l.id}>
                <span className="pk-ref-link-lbl">{l.label}</span>
                <div className="og-sub-link">
                  <code title={l.url}>{l.url}</code>
                  <button
                    type="button"
                    className="og-btn og-btn-sm pk-btn-ink"
                    onClick={() => onCopy(l)}
                    aria-live="polite"
                  >
                    {copied === l.id ? <CheckIcon /> : <CopyIcon />}
                    {copied === l.id
                      ? t('origami.podarok.ref.copied')
                      : t('origami.podarok.ref.copy')}
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="pk-ref-share">
            <p className="og-sm">{hint}</p>
            <button
              type="button"
              className="og-btn og-btn-sm og-btn-ghost"
              onClick={onShare}
              disabled={shareDisabled}
            >
              {t('origami.podarok.ref.share')}
            </button>
          </div>
        </section>

        {terms && (
          <section className="pk-pl pk-inkpl pk-c4" data-testid="ref-terms">
            <span className="og-eyebrow">{t('origami.podarok.ref.termsEb')}</span>
            <dl className="pk-ref-terms">
              {terms.map((r) => (
                <div key={r.label}>
                  <dt>{r.label}</dt>
                  <dd>{r.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {!terms && ladder && (
          <section className="pk-pl pk-inkpl pk-c5" data-testid="ref-ladder">
            <span className="og-eyebrow">{t('origami.podarok.ref.ladderEb')}</span>
            <p className="og-sm pk-ladder-mode">{ladder.mode}</p>
            {ladder.steps.length > 0 ? (
              <ol className="pk-ladder">
                {ladder.steps.map((s) => (
                  <li key={s.level} className={s.current ? 'pk-step-on' : undefined}>
                    <span className="pk-step-n" aria-hidden="true">
                      {s.level}
                    </span>
                    <div className="pk-step-body">
                      <div className="pk-step-head">
                        <span className="pk-step-title">{s.title}</span>
                        {s.current && (
                          <span className="pk-ref-mark pk-ref-paid">
                            {t('origami.podarok.ref.yourLevel')}
                          </span>
                        )}
                      </div>
                      <b className={s.reward ? 'pk-step-reward' : 'pk-step-reward pk-step-none'}>
                        {s.reward ?? t('origami.podarok.ref.noReward')}
                      </b>
                      <span className="pk-step-meta">
                        {[s.condition, s.referee].filter(Boolean).join(' · ')}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            ) : ladder.fallback.length > 0 ? (
              <ul className="pk-ladder pk-ladder-plain">
                {ladder.fallback.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            ) : (
              <p className="og-sm">{ladder.empty}</p>
            )}
            {ladder.foot.map((line) => (
              <p key={line} className="pk-ladder-foot">
                {line}
              </p>
            ))}
          </section>
        )}
      </div>

      <div className="pk-board">
        <section
          className={`pk-pl pk-paper ${partner ? 'pk-c7' : 'pk-c12'}`}
          data-testid="ref-friends"
        >
          <div className="pk-row">
            <span className="og-eyebrow">{t('origami.podarok.ref.friendsEb')}</span>
            {friends.length > 0 && <span className="og-sm">{friends.length}</span>}
          </div>
          {friends.length > 0 ? (
            <ul className="pk-ref-list">
              {friends.map((f) => (
                <li key={f.id}>
                  <div className="pk-ref-who">
                    <b>{f.name}</b>
                    <span className="og-sm">{f.date}</span>
                  </div>
                  <span className={`pk-ref-mark ${f.paid ? 'pk-ref-paid' : ''}`}>
                    {f.paid ? t('origami.podarok.ref.paid') : t('origami.podarok.ref.waiting')}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="pk-ref-empty">
              <h2 className="pk-ref-h">{t('origami.podarok.ref.emptyTitle')}</h2>
              <p className="og-sm">{t('origami.podarok.ref.emptyText')}</p>
            </div>
          )}
        </section>

        {partner && (
          <section className="pk-pl pk-pale pk-c5 pk-valley-l" data-testid="ref-partner">
            <span className="og-eyebrow">{t('origami.podarok.ref.partnerEb')}</span>
            <h2 className="pk-ref-h">{partner.title}</h2>
            <p className="og-sm">{partner.text}</p>
            <button
              type="button"
              className="og-btn pk-btn-ink pk-ref-cta"
              onClick={partner.onClick}
            >
              {partner.button}
            </button>
          </section>
        )}

        {earnings.length > 0 && (
          <section className="pk-pl pk-white pk-c12 pk-valley-t" data-testid="ref-earnings">
            <span className="og-eyebrow">{t('origami.podarok.ref.earningsEb')}</span>
            <ul className="pk-ref-list">
              {earnings.map((e) => (
                <li key={e.id}>
                  <div className="pk-ref-who">
                    <b>{e.name}</b>
                    <span className="og-sm">{e.meta}</span>
                  </div>
                  <span className="pk-ref-sum">{e.amount}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
