/**
 * "Approve bookings automatically" (doctor auto-confirm), on the doctor's
 * weekly-hours screen: flipping the switch changes the draft settings, and
 * saving sends `autoConfirm` to the server through networks/healthcare/doctorHubApi.
 */
jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);
// The whole section renders; the first render on a cold transform cache takes seconds.
jest.setTimeout(30000);

const mockPreview = jest.fn();
const mockApply = jest.fn();
jest.mock('../../../../../networks/healthcare/doctorHubApi', () => ({
  ...jest.requireActual('../../../../../networks/healthcare/doctorHubApi'),
  previewWeeklyHours: (...a: any[]) => mockPreview(...a),
  applyWeeklyHours: (...a: any[]) => mockApply(...a),
}));

import React from 'react';
import { Switch } from 'react-native';

import { ThemeProvider } from '../../../../../theme';
import { normalizeWeek } from '../../../../../utils/healthcare/timeRanges';
import type { AvailabilityHub, BookingSettings } from '../../../../../models/healthcare/doctorHub';
import WeeklyHoursSection from '../WeeklyHoursSection';

// react-test-renderer ships no types; this is the little of it these tests use.
interface TestNode {
  type: unknown;
  props: Record<string, any>;
  findAll: (match: (node: TestNode) => boolean) => TestNode[];
  findAllByType: (type: unknown) => TestNode[];
}
interface Rendered {
  root: TestNode;
}
const TestRenderer: {
  create: (node: React.ReactElement) => Rendered;
  act: (fn: () => void | Promise<void>) => any;
} = require('react-test-renderer');

const SETTINGS: BookingSettings = {
  slotDuration: 30,
  bufferMinutes: 0,
  videoConsultation: true,
  autoConfirm: false,
  timezone: 'Asia/Karachi',
};

const hub = (settings: BookingSettings): AvailabilityHub => ({
  version: 3,
  timezone: 'Asia/Karachi',
  settings,
  slotDurationChosen: true,
  weeklyAvailability: [],
  timeOff: [],
  clinics: [],
  horizon: { days: 30, from: '2026-12-02', through: '2027-01-01' },
  verificationStatus: 'verified',
});

function render(settings: BookingSettings, overrides: Partial<React.ComponentProps<typeof WeeklyHoursSection>> = {}) {
  const props = {
    hub: hub(SETTINGS),
    week: normalizeWeek([]),
    settings,
    dirty: false,
    onWeekChange: jest.fn(),
    onSettingsChange: jest.fn(),
    onDiscard: jest.fn(),
    onApplied: jest.fn(),
    onClinicAdded: jest.fn(),
    onReloadHub: jest.fn(),
    ...overrides,
  };
  let tree!: Rendered;
  TestRenderer.act(() => {
    tree = TestRenderer.create(
      <ThemeProvider module="neutral" mode="light">
        <WeeklyHoursSection {...props} />
      </ThemeProvider>
    );
  });
  return { tree, props };
}

const autoConfirmSwitch = (tree: Rendered) =>
  tree.root.findAllByType(Switch).find((s) => s.props.accessibilityLabel === 'Approve bookings automatically')!;

const pressButton = async (tree: Rendered, label: string) => {
  const button = tree.root.findAll((n) => n.props.label === label && typeof n.props.onPress === 'function')[0];
  expect(button).toBeDefined();
  await TestRenderer.act(async () => {
    await button.props.onPress();
  });
};

beforeEach(() => {
  mockPreview.mockReset();
  mockApply.mockReset();
});

describe('Approve bookings automatically', () => {
  it('shows the stored setting', () => {
    expect(autoConfirmSwitch(render(SETTINGS).tree).props.value).toBe(false);
    expect(autoConfirmSwitch(render({ ...SETTINGS, autoConfirm: true }).tree).props.value).toBe(true);
  });

  it('flipping it changes only autoConfirm in the draft settings', () => {
    const { tree, props } = render(SETTINGS);
    TestRenderer.act(() => autoConfirmSwitch(tree).props.onValueChange(true));
    expect(props.onSettingsChange).toHaveBeenCalledWith({ ...SETTINGS, autoConfirm: true });
  });

  it('saving sends autoConfirm to the server with the weekly hours', async () => {
    mockPreview.mockResolvedValue({
      success: true,
      data: {
        baseVersion: 3,
        window: { from: '2026-12-02', through: '2027-01-01' },
        summary: { add: 0, remove: 0, keep: 12, conflicts: 0, skipped: 0 },
        byDate: [],
        conflicts: [],
        skipped: [],
        warnings: [],
      },
    });
    mockApply.mockResolvedValue({
      success: true,
      data: { version: 4, partial: false, summary: { removed: 0, added: 0, kept: 12, skipped: 0, conflicts: 0 }, conflicts: [] },
    });
    const { tree, props } = render({ ...SETTINGS, autoConfirm: true }, { dirty: true });

    await pressButton(tree, 'Review changes');
    expect(mockPreview).toHaveBeenCalledWith(
      expect.objectContaining({ settings: expect.objectContaining({ autoConfirm: true }) })
    );

    await pressButton(tree, 'Apply changes');
    expect(mockApply).toHaveBeenCalledWith(
      expect.objectContaining({ baseVersion: 3, settings: expect.objectContaining({ autoConfirm: true }) })
    );
    expect(props.onApplied).toHaveBeenCalled();
  });
});
