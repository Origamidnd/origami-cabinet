// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FriendsGift } from './PageGifts';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'ru' } }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

afterEach(cleanup);

describe('FriendsGift', () => {
  it('друзей и заработка ещё нет: «пока никого» и процент на ярлыке вместо «+0»', () => {
    render(<FriendsGift total={0} active={0} earned="+0 ₽" earnedZero percent={15} />);
    expect(screen.getByTestId('friends-count').textContent).toContain(
      'origami.podarok.friendsNone',
    );
    const tag = screen.getByTestId('friends-gift').querySelector('.pk-tag');
    expect(tag?.textContent).toContain('15%');
    expect(tag?.textContent).not.toContain('+0');
  });

  it('есть друзья и заработок: число активных и сумма на ярлыке', () => {
    render(<FriendsGift total={7} active={4} earned="+840 ₽" earnedZero={false} percent={25} />);
    expect(screen.getByTestId('friends-count').textContent).toContain(
      'origami.podarok.friendsActive',
    );
    expect(screen.getByTestId('friends-gift').querySelector('.pk-tag')?.textContent).toContain(
      '+840 ₽',
    );
  });

  it('горизонтальный шнур - полоса после текста, ярлык внутри неё', () => {
    render(<FriendsGift total={7} active={4} earned="+840 ₽" earnedZero={false} percent={25} />);
    const gift = screen.getByTestId('friends-gift');
    const body = gift.querySelector('.pk-gift-body');
    const row = gift.querySelector('.pk-cord-row');
    expect(body?.nextElementSibling).toBe(row);
    expect(row?.querySelector('.pk-tag')).not.toBeNull();
  });
});
