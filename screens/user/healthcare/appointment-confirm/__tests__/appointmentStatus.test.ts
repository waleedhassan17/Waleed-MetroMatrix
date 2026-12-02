/**
 * The patient's booking result shows the status the SERVER returned:
 * confirmed when the doctor approves bookings automatically, pending otherwise.
 */
jest.mock('../../../../../networks/healthcare/appointmentApi', () => ({ fetchAppointmentByIdApi: jest.fn() }));

import reducer, {
  confirmationStatusCopy,
  fetchConfirmedAppointment,
  selectAppointmentStatus,
} from '../appointmentConfirmSlice';

const stateWith = (appointment: any) => {
  const slice = reducer(undefined, { type: '@@init' } as any);
  const next = reducer(slice, { type: fetchConfirmedAppointment.fulfilled.type, payload: appointment, meta: {} } as any);
  return { appointmentConfirm: next } as any;
};

const appointment = (status: string) => ({
  id: 'a1',
  status,
  date: '2026-12-05',
  timeSlot: { start: '10:00', end: '10:30' },
  type: 'in-clinic',
  payment: { status: 'unpaid', amount: 2000 },
});

describe('booking result status', () => {
  it('an auto-confirmed appointment reads as confirmed', () => {
    const status = selectAppointmentStatus(stateWith(appointment('confirmed')));
    expect(status).toBe('confirmed');
    expect(confirmationStatusCopy(status)).toEqual({
      confirmed: true,
      title: 'Booking Confirmed!',
      subtitle: expect.stringContaining('is confirmed'),
      badge: 'Confirmed',
    });
  });

  it('a pending appointment reads as pending, and says the doctor still has to confirm', () => {
    const status = selectAppointmentStatus(stateWith(appointment('pending')));
    expect(status).toBe('pending');
    const copy = confirmationStatusCopy(status);
    expect(copy).toMatchObject({ confirmed: false, badge: 'Pending Confirmation' });
    expect(copy.subtitle).toMatch(/once the doctor confirms/);
  });

  it('never claims a confirmation before the appointment has loaded', () => {
    const empty = { appointmentConfirm: reducer(undefined, { type: '@@init' } as any) } as any;
    expect(selectAppointmentStatus(empty)).toBeNull();
    expect(confirmationStatusCopy(null).confirmed).toBe(false);
    expect(confirmationStatusCopy('something-new').confirmed).toBe(false);
  });
});
