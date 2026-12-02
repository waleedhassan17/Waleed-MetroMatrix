/**
 * Doctor auto-confirm reaches the server: the weekly-hours save carries it in
 * `settings`, and the settings-only call PATCHes it on its own.
 */
const mockRequest = jest.fn();
jest.mock('../config', () => ({
  healthcareApiRequest: (...a: any[]) => mockRequest(...a),
}));

import { applyWeeklyHours, updateAutoConfirm } from '../doctorHubApi';

const SETTINGS = { slotDuration: 30, bufferMinutes: 0, videoConsultation: true, autoConfirm: true };

beforeEach(() => mockRequest.mockReset());

describe('doctor auto-confirm over the network', () => {
  it('applyWeeklyHours sends autoConfirm with the weekly hours', async () => {
    mockRequest.mockResolvedValue({ success: true, data: { version: 4, partial: false, summary: {}, conflicts: [] } });
    const res = await applyWeeklyHours({ baseVersion: 3, weeklyAvailability: [], settings: SETTINGS } as any);
    expect(res.success).toBe(true);
    const [endpoint, options] = mockRequest.mock.calls[0];
    expect(endpoint).toBe('/doctors/me/availability');
    expect(options.method).toBe('PUT');
    expect(options.data.settings.autoConfirm).toBe(true);
    expect(options.data.baseVersion).toBe(3);
  });

  it.each([true, false])('updateAutoConfirm(%s) PATCHes the setting and reads back what the server stored', async (value) => {
    mockRequest.mockResolvedValue({ success: true, data: { settings: { ...SETTINGS, autoConfirm: value } } });
    const res = await updateAutoConfirm(value);
    expect(mockRequest).toHaveBeenCalledWith('/doctors/me/availability/settings', { method: 'PATCH', data: { autoConfirm: value } });
    expect(res.success && res.data.autoConfirm).toBe(value);
  });

  it('passes a server refusal through', async () => {
    mockRequest.mockResolvedValue({ success: false, message: 'slotDuration change your slots', data: null });
    const res = await updateAutoConfirm(true);
    expect(res.success).toBe(false);
  });
});
