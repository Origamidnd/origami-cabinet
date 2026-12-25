import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { CheckIcon, CopyIcon, PlusIcon, RefreshIcon } from '@/components/icons';
import type { Subscription } from '@/types';
import { getFlagEmoji } from '@/utils/subscriptionHelpers';
import { formatTraffic } from '@/utils/formatTraffic';
import Twemoji from '@/lib/twemoji';
import { longDate } from '../home/format';
import { graceInfo } from '../home/grace';
import { registerOrigamiLocales } from '../i18n';
import { ticketState } from './ticketState';
import Gift from '../podarok/Gift';

registerOrigamiLocales();

export interface SubscriptionTicketProps {
  subscription: Subscription;
  /** Израсходовано, ГБ: свежие данные после «Обновить» или из подписки. */
  usedGb: number;
  usedPercent: number;
  isUnlimited: boolean;
  /** Учёт трафика на сервере, объём неизвестен: показываем прочерк. */
  unknownTraffic: boolean;
  /** Сводка управляемого учёта (стоковый компонент), под полосой трафика. */
  trafficSummary?: ReactNode;
  onRefreshTraffic: () => void;
  refreshing: boolean;
  refreshCooldown: number;
  connectedDevices: number;
  onConnect: () => void;
  /** Ссылка подписки; null, если её скрывают настройки. */
  connectionUrl: string | null;
  copied: boolean;
  onCopy: () => void;
  /** Тумблер автопродления (стоковый AutopayToggle); null, если он неуместен. */
  autopay: ReactNode;
  /** Другие способы автоплатежа (свёрнуты), под билетом во всю ширину. */
  autopayMethods?: ReactNode;
  /** Открыть окно уменьшения лимита; задаётся, только если бот разрешает уменьшить (can_reduce > 0). */
  onReduceDevices?: () => void;
  /** Показывать ли корешок «Продление»: решает тот же помощник, что и тумблер. */
  showRenewal: boolean;
}

/**
 * Страница подписки в панели: «билет» (остаток срока, корешок с автопродлением за линией перфорации),
 * под ним виджеты трафика и устройств, ссылка и локации. Язык тот же, что у «Обзора»: пластины og-w,
 * надзаголовки, крупные числа узким шрифтом.
 */
export default function SubscriptionTicket(p: SubscriptionTicketProps) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language || 'ru';
  const sub = p.subscription;
  const st = ticketState(sub);
  const grace = graceInfo(sub);
  const until = longDate(grace?.paidUntil ?? sub.end_date, lang);
  const graceNote = grace
    ? t(`origami.grace.${grace.reason}`, { date: longDate(grace.until, lang) })
    : null;
  const limit = sub.device_limit;
  const free = limit > 0 ? Math.max(0, limit - p.connectedDevices) : null;
  const servers = sub.servers ?? [];
  const packages = sub.traffic_purchases ?? [];
  const fmt = (gb: number) =>
    gb.toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  return (
    <div className="og-sub pk" data-testid="subscription-ticket">
      <div className="pk-board pk-board-first">
        <Gift
          open={st.expired}
          cx={60}
          cy={60}
          className="pk-c12 pk-sub-gift"
          label={t('origami.subscriptionPage.left')}
          testId="sub-gift"
          tag={
            sub.tariff_name
              ? { label: t('origami.podarok.tariff'), value: sub.tariff_name, stamp: t(st.tagKey) }
              : null
          }
          extra={
            !st.expired && p.showRenewal ? (
              <div className="pk-tag pk-tag2" data-testid="sub-renewal">
                <div className="pk-tag-eb">{t('origami.subscriptionPage.renewal')}</div>
                <div className="og-ticket-autopay">{p.autopay}</div>
                <p>{t('origami.podarok.autopayNote', { count: sub.autopay_days_before })}</p>
              </div>
            ) : null
          }
        >
          {st.expired ? (
            <>
              <div className="og-eyebrow">{t('origami.subscriptionPage.left')}</div>
              <h2>
                {t('origami.subscriptionPage.expiredTitle')} {until && <em>{until}</em>}
              </h2>
              <p className="pk-lead" data-testid={grace ? 'sub-grace' : undefined}>
                {graceNote ?? t('origami.podarok.expired.leadNoDate')}
              </p>
              {/* Бот считает подписку истёкшей: сверху стоит «Оформить подписку», а нужна «Продлить». */}
              {grace && !sub.is_active && (
                <Link
                  to={`/subscriptions/${sub.id}/renew`}
                  className="og-btn"
                  style={{ marginTop: 16, alignSelf: 'flex-start' }}
                  data-testid="sub-grace-renew"
                >
                  {t('origami.overview.extend')}
                </Link>
              )}
            </>
          ) : (
            <>
              <h2 className="og-eyebrow pk-h2-eb">{t('origami.subscriptionPage.left')}</h2>
              <div className="pk-big pk-sub-days" data-testid="ticket-days">
                {st.amount}
                <small>
                  {t(st.unit === 'h' ? 'origami.podarok.hoursWord' : 'origami.podarok.daysWord', {
                    count: st.amount,
                  })}
                </small>
              </div>
              {until && (
                <p className="pk-lead">{t('origami.subscriptionPage.until', { date: until })}</p>
              )}
              {graceNote && (
                <p className="pk-lead" data-testid="sub-grace">
                  {graceNote}
                </p>
              )}
            </>
          )}
        </Gift>
      </div>
      {p.autopayMethods}

      <div className="pk-board">
        <section
          className={`pk-pl pk-inkpl pk-c6${sub.is_limited ? ' pk-hot' : ''}`}
          data-testid="sub-traffic"
        >
          <div className="pk-row">
            <span className="og-eyebrow">{t('origami.subscriptionPage.traffic')}</span>
            <button
              type="button"
              className="og-sub-refresh pk-refresh"
              onClick={p.onRefreshTraffic}
              disabled={p.refreshing || p.refreshCooldown > 0}
            >
              <RefreshIcon className="h-3.5 w-3.5" spinning={p.refreshing} />
              {p.refreshCooldown > 0
                ? t('origami.subscriptionPage.refreshIn', { s: p.refreshCooldown })
                : t('origami.subscriptionPage.refresh')}
            </button>
          </div>
          <div className="pk-big">
            {p.unknownTraffic ? '—' : fmt(p.usedGb)}
            {!p.unknownTraffic && (
              <small>
                {p.isUnlimited ? t('common.units.gb') : `/ ${formatTraffic(sub.traffic_limit_gb)}`}
              </small>
            )}
          </div>
          {p.isUnlimited ? (
            <div className="pk-ribbon pk-ribbon-free" role="presentation" />
          ) : (
            !p.unknownTraffic && (
              <div className="pk-ribbon" role="presentation">
                <i style={{ width: `${Math.min(100, Math.max(0, p.usedPercent))}%` }} />
              </div>
            )
          )}
          <p className="og-sm" style={{ marginTop: 12 }}>
            {[
              p.isUnlimited
                ? t('origami.subscriptionPage.unlimited')
                : p.unknownTraffic
                  ? ''
                  : t('origami.subscriptionPage.used', { pct: Math.round(p.usedPercent) }),
              sub.traffic_reset_mode && sub.traffic_reset_mode !== 'NO_RESET'
                ? t(`subscription.trafficReset.${sub.traffic_reset_mode}`).toLowerCase()
                : '',
            ]
              .filter(Boolean)
              .join(', ')}
          </p>
          {p.trafficSummary}
        </section>

        <section className="pk-pl pk-white pk-c6" data-testid="sub-devices">
          <div className="pk-row">
            <span className="og-eyebrow">{t('origami.subscriptionPage.devices')}</span>
            <Link to="/devices" className="og-link og-w-all">
              {t('origami.subscriptionPage.allDevices')}
            </Link>
          </div>
          <div className="pk-val">
            {p.connectedDevices}
            <small>
              {limit > 0
                ? t('origami.subscriptionPage.of', { limit })
                : t('origami.subscriptionPage.unlimited')}
            </small>
          </div>
          {free !== null && (
            <p className="og-sm" style={{ marginTop: 6 }}>
              {free > 0
                ? t('origami.podarok.freeSlots', { count: free })
                : t('origami.subscriptionPage.noFree')}
            </p>
          )}
          {sub.subscription_url && (
            <button
              type="button"
              className="og-btn og-btn-sm pk-btn-ink"
              style={{ marginTop: 14 }}
              onClick={p.onConnect}
              disabled={free === 0}
            >
              <PlusIcon className="h-5 w-5" />
              {t('origami.subscriptionPage.connect')}
            </button>
          )}
          {p.onReduceDevices && (
            <button
              type="button"
              className="og-btn og-btn-sm og-btn-ghost"
              style={{ marginTop: 10 }}
              onClick={p.onReduceDevices}
              data-testid="sub-reduce-devices"
            >
              {t('origami.subscriptionPage.reduceDevices')}
            </button>
          )}
        </section>

        {p.connectionUrl && (
          <section
            className={`pk-pl pk-pale ${servers.length > 0 ? 'pk-c7' : 'pk-c12'}`}
            data-testid="sub-link"
          >
            <span className="og-eyebrow">{t('origami.subscriptionPage.link')}</span>
            <div className="og-sub-link">
              <code title={p.connectionUrl}>{p.connectionUrl}</code>
              <button
                type="button"
                className="og-btn og-btn-sm og-btn-ghost"
                onClick={p.onCopy}
                aria-live="polite"
              >
                {p.copied ? <CheckIcon /> : <CopyIcon />}
                {p.copied
                  ? t('origami.subscriptionPage.copied')
                  : t('origami.subscriptionPage.copy')}
              </button>
            </div>
            <div className="og-sm">{t('origami.subscriptionPage.linkHint')}</div>
          </section>
        )}
        {servers.length > 0 && (
          <section
            className={`pk-pl pk-white pk-valley-l ${p.connectionUrl ? 'pk-c5' : 'pk-c12'}`}
            data-testid="sub-locations"
          >
            <div className="pk-row">
              <span className="og-eyebrow">{t('origami.subscriptionPage.locations')}</span>
              <span className="og-sm">{servers.length}</span>
            </div>
            <ul className="og-sub-places">
              {servers.map((s) => (
                <li key={s.uuid}>
                  {s.country_code && <span>{getFlagEmoji(s.country_code)}</span>}
                  <Twemoji
                    tag="span"
                    options={{ className: 'twemoji', folder: 'svg', ext: '.svg' }}
                  >
                    {s.name}
                  </Twemoji>
                </li>
              ))}
            </ul>
          </section>
        )}

        {packages.length > 0 && (
          <section className="pk-pl pk-paper pk-c12 pk-valley-t" data-testid="sub-packages">
            <span className="og-eyebrow">{t('origami.subscriptionPage.packages')}</span>
            {packages.map((pk) => (
              <div key={pk.id} className="og-sub-pack">
                <div className="og-row">
                  <strong>
                    {pk.traffic_gb} {t('common.units.gb')}
                  </strong>
                  <span className="og-sm">
                    {pk.days_remaining === 0
                      ? t('origami.subscriptionPage.packageExpired')
                      : t('origami.subscriptionPage.packageLeft', {
                          count: pk.days_remaining,
                          date: longDate(pk.expires_at, lang),
                        })}
                  </span>
                </div>
                <div className="og-meter" role="presentation">
                  <i style={{ width: `${Math.min(100, Math.max(0, pk.progress_percent))}%` }} />
                </div>
              </div>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}
