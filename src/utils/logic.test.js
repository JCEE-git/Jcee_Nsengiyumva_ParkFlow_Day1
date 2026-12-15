import { describe, it, expect } from 'vitest';
import { validateLogin, authenticate, validateEntry, formatPlate, slotStats, toCsv, filterRecords } from './logic.js';
import { USERS, makeSlots, makeSessions } from '../data/mock.js';

describe('login', () => {
  it('validates empty and malformed input', () => {
    expect(validateLogin({ identifier: '', password: '' })).toHaveProperty('identifier');
    expect(validateLogin({ identifier: 'abc', password: '123' })).toHaveProperty('password');
    expect(validateLogin({ identifier: 'jcee@parkflow.rw', password: 'DemoPass24!' })).toEqual({});
  });
  it('authenticates by email or phone and rejects bad passwords', () => {
    expect(authenticate(USERS, { identifier: 'jcee@parkflow.rw', password: 'DemoPass24!' }).role).toBe('Attendant');
    expect(authenticate(USERS, { identifier: '+250 788 000 002', password: 'DemoPass24!' }).role).toBe('Manager');
    expect(authenticate(USERS, { identifier: 'aline@parkflow.rw', password: 'DemoPass24!' })).toBeNull();
  });
});

describe('vehicle entry', () => {
  const slots = makeSlots();
  const sessions = makeSessions();
  it('formats plates', () => expect(formatPlate('raj204f')).toBe('RAJ 204 F'));
  it('prevents duplicate vehicles and occupied slots', () => {
    expect(validateEntry({ plate: 'rab123c', slot: 'A02' }, sessions, slots).plate).toMatch(/already parked/);
    expect(validateEntry({ plate: 'RAJ 204 F', slot: 'A01' }, sessions, slots).slot).toMatch(/not available/);
    expect(validateEntry({ plate: 'RAJ 204 F', phone: '+250 788 645 210', slot: 'A02' }, sessions, slots)).toEqual({});
  });
});

describe('dashboard and reports', () => {
  it('computes slot statistics', () => {
    expect(slotStats(makeSlots())).toEqual({ total: 16, available: 7, occupied: 8, reserved: 1, pct: 50 });
  });
  it('filters records and exports escaped CSV', () => {
    const rec = [{ id: 'PF-1', plate: 'RAJ 204 F', type: 'Car', slot: 'A02', lot: 'Lot "A"', entry: new Date('2026-06-15T09:00').getTime(), status: 'Active' }];
    expect(filterRecords(rec, { from: '2026-06-16' })).toHaveLength(0);
    expect(filterRecords(rec, { from: '2026-06-15', to: '2026-06-15', query: 'raj204' })).toHaveLength(1);
    const csv = toCsv(rec).split('\r\n');
    expect(csv[0]).toBe('"Ticket","Plate","Type","Slot","Lot","Entry","Exit","Status"');
    expect(csv[1]).toContain('"Lot ""A"""');
  });
});
