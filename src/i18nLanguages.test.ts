// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ru from './locales/ru.json';

const telegram = vi.hoisted(() => ({ code: 'ru' }));
vi.mock('./hooks/useTelegramSDK', () => ({ getTelegramLanguageCode: () => telegram.code }));

describe('языки кабинета: только русский и английский', () => {
  beforeEach(() => {
    vi.resetModules();
    localStorage.clear();
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['ru']);
  });

  it.each(['uk', 'zh', 'fa'])('язык Telegram %s не включается', async (code) => {
    telegram.code = code;
    const mod = await import('./i18n');
    await mod.i18nReady;
    localStorage.clear();
    await mod.applyTelegramLanguage();
    expect(mod.default.language.split('-')[0]).toBe('ru');
  });

  it.each(['zh', 'fa'])('ранее сохранённый %s заменяется русским', async (code) => {
    localStorage.setItem('cabinet_language', code);
    const mod = await import('./i18n');
    await mod.i18nReady;
    expect(mod.default.language.split('-')[0]).toBe('ru');
    expect(mod.default.t('common.retry')).toBe(ru.common.retry);
    expect(document.documentElement.lang).toBe('ru');
    expect(document.documentElement.dir).not.toBe('rtl');
  });

  it('английский из Telegram включается', async () => {
    telegram.code = 'en';
    const mod = await import('./i18n');
    await mod.i18nReady;
    localStorage.clear();
    await mod.applyTelegramLanguage();
    expect(mod.default.language).toBe('en');
  });
});
