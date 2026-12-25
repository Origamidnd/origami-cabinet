import { type ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { PlusIcon } from '@/components/icons';
import type { Subscription } from '@/types';
import { DeviceRow } from '../devices/DeviceRow';
import { HelpBlock } from '../home/blocks';
import { daysSince, longDate, relativeDaysAgo, trafficPercent } from '../home/format';
import { graceInfo } from '../home/grace';
import { registerOrigamiLocales } from '../i18n';
import Sparkline from '@/components/dashboard/Sparkline';
import { type LkExtras, sortServers } from './extras';
import Gift, { type GiftTag } from '../podarok/Gift';
import { giftKind } from '../podarok/giftKind';

registerOrigamiLocales();

export type OverviewState = 'wizard' | 'summary' | 'renew';

export interface OverviewDevice {
  hwid: string;
  platform: string;
  device_model: string;
  local_name?: string | null;
  created_at: string | null;
}

export interface OverviewReferral {
  total: number;
  active: number;
  /** Заработано, уже отформатировано (валюта по языку). */
  earnedText: string;
  percent: number;
}

export interface OverviewProps {
  state: OverviewState;
  name: string;
  lang: string;
  subscription: Subscription;
  devices: { devices: OverviewDevice[]; total: number; device_limit: number } | undefined;
  balanceText: ReactNode;
  /** `null`: реферальная программа выключена, виджет «Друзья» не показываем. */
  referral: OverviewReferral | null;
  /** Серверы и трафик по дням со страницы подписки; null - данных нет, виджет «Серверы» и график не показываем. */
  extras?: LkExtras | null;
  onConnect: () => void;
  onDismiss: () => void;
}

/**
 * Обзор панели: блок «Давайте подключим VPN» (если устройств ещё нет), ряд из четырёх виджетов
 * (подписка, трафик с графиком за 14 дней, устройства, баланс), ряд из трёх (серверы, мои устройства,
 * друзья) и блок помощи. Серверы и график берутся со страницы подписки (`extras`); нет данных - их нет.
 */
/** Сколько серверов видно в виджете до «Показать все». */
const SERVERS_SHOWN = 6;

export default function OverviewWidgets({
  state,
  name,
  lang,
  subscription: sub,
  devices,
  balanceText,
  referral,
  extras = null,
  onConnect,
  onDismiss,
}: OverviewProps) {
  const { t } = useTranslation();
  const total = devices?.total ?? 0;
  const limit = devices?.device_limit ?? sub.device_limit;
  const free = Math.max(0, limit - total);
  const unlimited = !(sub.traffic_limit_gb > 0);
  const grace = graceInfo(sub);
  const ago = daysSince(grace?.paidUntil ?? sub.end_date);
  const until = longDate(sub.end_date, lang);
  const spark = extras ? extras.traffic.length >= 2 && extras.traffic.some((b) => b > 0) : false;
  const [allServers, setAllServers] = useState(false);
  const sorted = extras && extras.servers.length > 0 ? sortServers(extras.servers, Infinity) : null;
  const servers = sorted && (allServers ? sorted : sorted.slice(0, SERVERS_SHOWN));
  const onlineCount = extras ? extras.servers.filter((s) => s.online).length : 0;

  const devicesSub =
    total === 0
      ? t('origami.overview.devicesNone')
      : limit > 0 && free === 0
        ? t('origami.overview.devicesFull')
        : t('origami.podarok.freeSlots', { count: free });

  const kind = giftKind(state, sub);
  const lead = (() => {
    if (kind === 'expired' && grace)
      return t('origami.grace.expiredLead', {
        paid: longDate(grace.paidUntil, lang),
        date: longDate(grace.until, lang),
      });
    if (kind === 'expired')
      return ago === null
        ? t('origami.podarok.expired.leadNoDate')
        : t('origami.podarok.expired.lead', { when: capitalize(relativeDaysAgo(ago, lang)) });
    if (kind === 'urgent')
      return sub.autopay_enabled
        ? t('origami.podarok.autopayNote', { count: sub.autopay_days_before })
        : t('origami.podarok.urgent.leadManual', { date: until });
    return t(`origami.podarok.${kind}.lead`, { date: until });
  })();
  const tag: GiftTag | null =
    kind === 'expired'
      ? null
      : {
          label: t('origami.podarok.tagLeft'),
          value: String(Math.max(0, sub.days_left || 0)),
          unit: t('origami.podarok.daysWord', { count: Math.max(0, sub.days_left || 0) }),
          note: until ? t('origami.podarok.tagUntil', { date: until }) : undefined,
          stamp:
            kind === 'urgent'
              ? t('origami.podarok.stampSoon')
              : sub.is_trial
                ? t('origami.podarok.stampTrial')
                : t('origami.podarok.stampActive'),
        };
  const renewHref = `/subscriptions/${sub.id}/renew`;
  const actions =
    kind === 'new' ? (
      <>
        <button type="button" className="og-btn pk-btn-ink" onClick={onConnect}>
          <PlusIcon className="h-5 w-5" />
          {t('origami.overview.connect.button')}
        </button>
        <button type="button" className="og-link" onClick={onDismiss}>
          {t('origami.wizard.dismiss')}
        </button>
      </>
    ) : kind === 'expired' ? (
      <>
        <Link to={renewHref} className="og-btn">
          {t('origami.overview.extend')}
        </Link>
        <Link to="/subscription/purchase" className="og-btn og-btn-ghost">
          {t('origami.overview.changePlan')}
        </Link>
      </>
    ) : (
      <>
        <Link to={renewHref} className="og-btn pk-btn-ink">
          {t('origami.overview.extend')}
        </Link>
        <button type="button" className="og-btn pk-btn-onp" onClick={onConnect}>
          {t('origami.overview.connect.button')}
        </button>
      </>
    );
  const used = sub.traffic_used_gb.toLocaleString(lang, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  return (
    <div className="og og-wide pk">
      <div className="og-eyebrow">
        {name ? t('origami.overview.eyebrow', { name }) : t('origami.overview.eyebrowNoName')}
      </div>
      <h1 className="og-h1 og-h1-panel">{t('origami.overview.title')}</h1>

      <div className="pk-board">
        <Gift
          open={kind === 'expired'}
          cy={70}
          className="pk-c8"
          label={t('origami.overview.subscription')}
          testId="widget-subscription"
          tag={tag}
          actions={actions}
        >
          <div className="og-eyebrow">
            {sub.tariff_name
              ? t('origami.podarok.eyebrow', { name: sub.tariff_name })
              : t('origami.podarok.eyebrowNoTariff')}
          </div>
          <h2 data-kind={kind}>
            {t(`origami.podarok.${kind}.title`)} <em>{t(`origami.podarok.${kind}.accent`)}</em>
          </h2>
          <p className="pk-lead">{lead}</p>
        </Gift>

        <section className="pk-pl pk-inkpl pk-c4" data-testid="widget-traffic">
          <div className="og-eyebrow">{t('origami.overview.traffic')}</div>
          <div className="pk-big">
            {kind === 'expired' ? '—' : unlimited ? '∞' : used}
            {kind !== 'expired' && !unlimited && (
              <small>
                {t('origami.overview.of', { limit: sub.traffic_limit_gb })} {t('common.units.gb')}
              </small>
            )}
          </div>
          {spark && kind !== 'expired' && (
            <div
              className="og-spark"
              role="img"
              aria-label={t('origami.overview.trafficChart')}
              data-testid="traffic-spark"
            >
              <Sparkline
                data={extras?.traffic ?? []}
                width={200}
                height={56}
                color="currentColor"
              />
            </div>
          )}
          {!unlimited && kind !== 'expired' && (
            <div className="pk-ribbon" role="presentation">
              <i style={{ width: `${trafficPercent(sub)}%` }} />
            </div>
          )}
          <p className="og-sm" style={{ marginTop: 12 }}>
            {kind === 'expired'
              ? t('origami.podarok.trafficOff')
              : kind === 'new'
                ? t('origami.podarok.trafficZero')
                : unlimited
                  ? t('origami.summary.unlimited')
                  : t('origami.overview.trafficUsed', { pct: trafficPercent(sub) })}
          </p>
        </section>

        <section className="pk-pl pk-pale pk-c3" data-testid="widget-balance">
          <div className="og-eyebrow">{t('origami.overview.balance')}</div>
          <div className="pk-val">{balanceText ?? '-'}</div>
          <div className="og-row og-row-start" style={{ marginTop: 14, gap: 16 }}>
            <Link to="/balance/top-up" className="og-btn og-btn-sm og-btn-ghost">
              {t('origami.overview.topup')}
            </Link>
            <Link to="/balance/top-up?promo=1" className="og-link og-w-promo">
              {t('origami.promo.toggle')}
            </Link>
          </div>
        </section>

        <section
          className={`pk-pl pk-white ${referral ? 'pk-c6' : 'pk-c9'}`}
          data-testid="widget-my-devices"
        >
          <div className="pk-row">
            <span className="og-eyebrow">
              {limit > 0
                ? t('origami.podarok.devicesHead', { used: total, limit })
                : t('origami.podarok.devicesHeadUnlimited', { used: total })}
            </span>
            <Link to="/devices" className="og-link og-w-all">
              {t('origami.overview.all')}
            </Link>
          </div>
          {devices && devices.devices.length > 0 ? (
            devices.devices
              .slice(0, 4)
              .map((d) => <DeviceRow key={d.hwid} device={d} lang={lang} />)
          ) : (
            <p className="og-sm" style={{ marginTop: 10 }}>
              {total === 0 ? t('origami.overview.devicesNone') : t('origami.summary.noDevices')}
            </p>
          )}
          {total > 0 && limit > 0 && (
            <p className="og-sm" style={{ marginTop: 8 }}>
              {devicesSub}
            </p>
          )}
        </section>

        {referral && (
          <section className="pk-pl pk-paper pk-c3 pk-valley-l" data-testid="widget-friends">
            <div className="og-eyebrow">{t('origami.overview.friends')}</div>
            <div className="pk-val">
              {referral.total}
              <small>{t('origami.podarok.friendsWord', { count: referral.total })}</small>
            </div>
            <p className="og-sm" style={{ marginTop: 6 }}>
              {referral.total > 0 &&
                `${t('origami.podarok.payingCount', { count: referral.active })}. `}
              {t('origami.overview.friendsEarned', {
                earned: referral.earnedText,
                percent: referral.percent,
              })}
            </p>
            <Link
              to="/referral"
              className="og-link"
              style={{ marginTop: 10, display: 'inline-block' }}
            >
              {t('origami.overview.invite')}
            </Link>
          </section>
        )}

        {servers && (
          <section className="pk-pl pk-white pk-c12 pk-valley-t" data-testid="widget-servers">
            <div className="pk-row">
              <span className="og-eyebrow">{t('origami.overview.servers')}</span>
              <span className="og-sm og-w-note">
                {t('origami.overview.serversOnline', {
                  online: onlineCount,
                  total: extras?.servers.length ?? 0,
                })}
              </span>
            </div>
            <ul className="og-srv pk-srv">
              {servers.map((s) => (
                <li key={s.name}>
                  <span
                    className={`og-srv-dot ${s.online ? '' : 'og-srv-off'}`}
                    aria-hidden="true"
                  />
                  <span className="og-srv-name">{s.name}</span>
                  <span className="og-srv-ping">
                    {!s.online
                      ? t('origami.overview.serverOff')
                      : s.pingMs !== null
                        ? t('origami.overview.pingMs', { ms: s.pingMs })
                        : t('origami.overview.serverOn')}
                  </span>
                </li>
              ))}
            </ul>
            {sorted && sorted.length > SERVERS_SHOWN && (
              <button
                type="button"
                className="og-link og-srv-more"
                data-testid="servers-toggle"
                aria-expanded={allServers}
                onClick={() => setAllServers((v) => !v)}
              >
                {allServers
                  ? t('origami.overview.serversLess')
                  : t('origami.overview.serversAll', { count: sorted.length })}
              </button>
            )}
          </section>
        )}
      </div>

      <HelpBlock
        title={state === 'renew' ? t('origami.renew.helpTitle') : t('origami.summary.helpTitle')}
        text={state === 'renew' ? t('origami.renew.helpText') : t('origami.summary.helpText')}
        button={t('origami.summary.helpButton')}
      />
    </div>
  );
}

function capitalize(s: string): string {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}
