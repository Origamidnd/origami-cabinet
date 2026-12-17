// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ReferralBoard, { type RefLadder } from './ReferralBoard';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'ru' } }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

afterEach(cleanup);

const base = {
  links: [{ id: 'bot' as const, label: 'Бот', url: 'https://t.me/x?start=ref' }],
  copied: null,
  onCopy: () => {},
  onShare: () => {},
  shareDisabled: false,
  hint: 'hint',
  friends: [],
  earnings: [],
  partner: null,
};

const ladder: RefLadder = {
  mode: 'Действует один уровень',
  steps: [
    {
      level: 1,
      title: 'Уровень 1',
      current: true,
      reward: '7 дн. подписки за регистрацию',
      condition: 'доступен сразу',
    },
    { level: 2, title: 'Уровень 2', current: false, reward: null, condition: 'от 5 приглашённых' },
  ],
  fallback: [],
  empty: 'нет уровней',
  foot: ['До уровня 2: ещё 5'],
};

describe('ReferralBoard: схема уровней', () => {
  it('лестница рядом со ссылками: текущий уровень с печатью, уровень без выплаты подписан', () => {
    render(<ReferralBoard {...base} terms={null} ladder={ladder} />);
    expect(screen.getByTestId('ref-links').className).toContain('pk-c7');
    const plane = screen.getByTestId('ref-ladder');
    const steps = plane.querySelectorAll('.pk-ladder > li');
    expect(steps).toHaveLength(2);
    expect(steps[0].className).toContain('pk-step-on');
    expect(steps[0].textContent).toContain('origami.podarok.ref.yourLevel');
    expect(steps[1].textContent).toContain('origami.podarok.ref.noReward');
    expect(plane.textContent).toContain('До уровня 2: ещё 5');
  });

  it('простая схема: лестницы нет, условия числами', () => {
    render(
      <ReferralBoard {...base} terms={[{ label: 'Комиссия', value: '25%' }]} ladder={ladder} />,
    );
    expect(screen.queryByTestId('ref-ladder')).toBeNull();
    expect(screen.getByTestId('ref-terms').textContent).toContain('25%');
  });
});
