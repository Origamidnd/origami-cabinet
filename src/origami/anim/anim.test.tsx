// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DeviceSlots } from '../devices/DeviceSlots';
import { GiftTagView } from '../podarok/Gift';
import { CountTo } from './CountTo';
import { readSeen, writeSeen } from './seen';

beforeEach(() => sessionStorage.clear());
afterEach(cleanup);

const fmt = (v: number) => `${v} руб`;

describe('CountTo', () => {
  it('первый показ - сразу итог', () => {
    render(<CountTo value={1250} seenKey="b:1" format={fmt} />);
    expect(screen.getByText('1250 руб')).toBeTruthy();
    expect(readSeen('b:1')).toBe('1250');
  });

  it('после пополнения едет от увиденной суммы и заканчивает ровно на новой', async () => {
    writeSeen('b:1', '1250');
    render(<CountTo value={2250.5} seenKey="b:1" format={fmt} />);
    expect(screen.getByText('1250 руб')).toBeTruthy();
    await waitFor(() => expect(screen.getByText('2250.5 руб')).toBeTruthy(), { timeout: 3000 });
  });

  it('страница, открывшаяся чуть позже меню, тоже едет от прежней суммы', () => {
    writeSeen('b:3', '1250');
    render(<CountTo value={2250} seenKey="b:3" format={(v) => `меню ${v}`} />);
    render(<CountTo value={2250} seenKey="b:3" format={(v) => `страница ${v}`} />);
    expect(screen.getByText('страница 1250')).toBeTruthy();
  });

  it('чужая сумма (другой клиент в той же вкладке) не участвует', () => {
    writeSeen('b:1', '9000');
    render(<CountTo value={100} seenKey="b:2" format={fmt} />);
    expect(screen.getByText('100 руб')).toBeTruthy();
  });
});

const fresh = (c: HTMLElement) => c.querySelectorAll('.pk-in').length;

describe('DeviceSlots', () => {
  it('анимирует только место, занятое после прошлого показа', () => {
    const slots = (total: number) => (
      <DeviceSlots total={total} limit={5} seenKey="slots:1" label="места" />
    );
    const first = render(slots(2));
    expect(fresh(first.container)).toBe(0);
    first.rerender(slots(3));
    expect(fresh(first.container)).toBe(1);
    first.unmount();
    // тот же экран открыли снова: всё уже видели
    expect(fresh(render(slots(3)).container)).toBe(0);
  });

  it('пока данных нет, ноль не запоминается', () => {
    writeSeen('slots:1', '2');
    render(<DeviceSlots total={0} limit={5} seenKey={null} label="места" />);
    expect(readSeen('slots:1')).toBe('2');
  });
});

describe('печать', () => {
  const tag = (stamp: string) => <GiftTagView tag={{ label: 'Осталось', value: '40', stamp }} />;
  const played = (c: HTMLElement) => !!c.querySelector('.pk-hanko-in');

  it('ставится один раз и снова, когда слово сменилось', () => {
    const a = render(tag('скоро'));
    expect(played(a.container)).toBe(true);
    a.unmount();
    const b = render(tag('скоро'));
    expect(played(b.container)).toBe(false);
    b.rerender(tag('активна'));
    expect(played(b.container)).toBe(true);
  });
});
