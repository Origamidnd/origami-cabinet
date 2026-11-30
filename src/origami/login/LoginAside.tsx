import { useTranslation } from 'react-i18next';
import { registerOrigamiLocales } from '../i18n';
import { ORIGAMI_SHELL } from '../shell/config';
import Gift from '../podarok/Gift';
import '../styles/origami.css';
import '../styles/panel.css';

registerOrigamiLocales();

const ITEMS = ['status', 'servers', 'devices', 'balance'] as const;

/**
 * Правая колонка входа (концепция 04, «два столбца»): что человек найдёт в кабинете после входа.
 * Только в панели и только на ПК - на телефоне форма входа остаётся одна (скрывает `panel.css`).
 */
export default function OrigamiLoginAside() {
  const { t } = useTranslation();
  if (ORIGAMI_SHELL !== 'panel') return null;
  return (
    <aside className="og pk og-login-aside" aria-labelledby="og-login-aside-title">
      <Gift label={t('origami.login.inside')} className="pk-login-gift" cx={78} cy={97}>
        <div className="og-eyebrow" id="og-login-aside-title">
          {t('origami.login.inside')}
        </div>
        <h2>
          {t('origami.podarok.loginTitle')} <em>{t('origami.podarok.loginAccent')}</em>
        </h2>
        <ul className="pk-login-list">
          {ITEMS.map((key) => (
            <li key={key}>
              <b>{t(`origami.login.${key}.title`)}</b>
              <span>{t(`origami.login.${key}.text`)}</span>
            </li>
          ))}
        </ul>
      </Gift>
    </aside>
  );
}
