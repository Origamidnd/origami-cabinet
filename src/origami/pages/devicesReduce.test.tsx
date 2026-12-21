// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Devices from './Devices';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, o?: unknown) =>
      o && typeof o === 'object' ? `${key} ${JSON.stringify(o)}` : key,
    i18n: { language: 'ru' },
  }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));
vi.mock('@/hooks/useTheme', () => ({ useTheme: () => ({ isDark: true }) }));
vi.mock('@/platform', () => ({ useHaptic: () => ({ notification: () => {} }) }));
vi.mock('@/platform/hooks/useNativeDialog', () => ({
  useDestructiveConfirm: () => () => Promise.resolve(false),
}));
vi.mock('../home/blocks', () => ({ HelpBlock: () => null }));
vi.mock('@/components/subscription/sheets/DeviceTopupSheet', () => ({
  DeviceTopupSheet: () => <div data-testid="topup-sheet" />,
}));

const sub = {
  id: 7,
  status: 'active',
  is_trial: false,
  device_limit: 6,
  requires_tariff_selection: false,
  tariff_name: 'OrigamiVPN Plus',
};
let info = {
  available: true,
  current_device_limit: 6,
  min_device_limit: 5,
  can_reduce: 1,
  connected_devices_count: 6,
};
vi.mock('@/api/subscription', () => ({
  subscriptionApi: {
    getSubscriptions: () => Promise.resolve({ subscriptions: [sub] }),
    getDevices: () => Promise.resolve({ devices: [], total: 6, device_limit: 6 }),
    getPurchaseOptions: () => Promise.resolve({}),
    getDeviceReductionInfo: () => Promise.resolve(info),
    reduceDevices: () => Promise.resolve({ success: true }),
  },
}));

afterEach(cleanup);

function renderPage() {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <Devices />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Devices page: reduce', () => {
  it('shows «Уменьшить» next to «Докупить» and opens the reduction sheet', async () => {
    renderPage();
    const reduce = await screen.findByTestId('devices-reduce');
    expect(screen.getByTestId('devices-buy')).toBeTruthy();
    fireEvent.click(reduce);
    expect(screen.getByTestId('devices-reduce-sheet')).toBeTruthy();
    await screen.findByTestId('reduce-terms');
    expect(screen.queryByTestId('devices-reduce')).toBeNull();
  });

  it('hides «Уменьшить» when the limit is already at the tariff minimum', async () => {
    info = { ...info, available: false, current_device_limit: 5, can_reduce: 0 };
    renderPage();
    await screen.findByTestId('devices-buy');
    // дать запросу reduction-info ответить
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.queryByTestId('devices-reduce')).toBeNull();
  });
});
