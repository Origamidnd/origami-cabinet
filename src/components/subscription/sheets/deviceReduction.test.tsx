// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DeviceReductionSheet } from './DeviceReductionSheet';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, o?: unknown) =>
      o && typeof o === 'object' ? `${key} ${JSON.stringify(o)}` : key,
    i18n: { language: 'ru' },
  }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

const reduceDevices = vi.fn().mockResolvedValue({ success: true });
let info = {
  available: true,
  current_device_limit: 6,
  min_device_limit: 5,
  can_reduce: 1,
  connected_devices_count: 6,
};
vi.mock('../../../api/subscription', () => ({
  subscriptionApi: {
    getDeviceReductionInfo: () => Promise.resolve(info),
    reduceDevices: (n: number, id?: number) => reduceDevices(n, id),
  },
}));

afterEach(() => {
  cleanup();
  reduceDevices.mockClear();
});

function Harness() {
  const [target, setTarget] = useState(0);
  return (
    <QueryClientProvider client={new QueryClient()}>
      <DeviceReductionSheet
        open
        onOpen={() => {}}
        onClose={() => {}}
        subscriptionPresent
        subscriptionId={7}
        targetDeviceLimit={target}
        onTargetDeviceLimitChange={setTarget}
        isDark
      />
    </QueryClientProvider>
  );
}

describe('DeviceReductionSheet', () => {
  it('lets a client with every slot in use drop the bought device and warns before reducing', async () => {
    render(<Harness />);
    // Окно само ставит лимит на шаг ниже текущего: 6 -> 5.
    await screen.findByText(/newDeviceLimit \{"count":5\}/);
    const terms = screen.getByTestId('reduce-terms');
    expect(terms.textContent).toContain('origami.reduce.noRefund');
    expect(screen.getByTestId('reduce-unlink').textContent).toContain('"count":1');
    expect(screen.queryByText(/disconnectDevicesFirst/)).toBeNull();
    const reduce = screen.getByRole('button', { name: 'subscription.additionalOptions.reduce' });
    expect((reduce as HTMLButtonElement).disabled).toBe(false);
    // Ниже лимита тарифа опустить нельзя.
    expect(
      (
        screen.getByLabelText(
          'subscription.additionalOptions.decrementDevices',
        ) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
    fireEvent.click(reduce);
    await vi.waitFor(() => expect(reduceDevices).toHaveBeenCalledWith(5, 7));
  });

  it('does not promise to unlink anything when the new limit covers the connected devices', async () => {
    info = { ...info, connected_devices_count: 3 };
    render(<Harness />);
    await screen.findByTestId('reduce-terms');
    expect(screen.queryByTestId('reduce-unlink')).toBeNull();
  });
});
