import { reducer } from './useParkReducer';
import { INITIAL_STATE } from '../models/ParkState';

const car = { lat: 12.9716, lon: 77.5946, accuracy: 8 };
const away = { lat: 12.9728, lon: 77.5961, accuracy: 8 };
const parked = reducer(INITIAL_STATE, { type: 'PARK', payload: car });

beforeEach(() => localStorage.clear());

test('walking away never moves the saved car', () => {
  const later = reducer(parked, { type: 'SET_USER_COORDS', payload: away });
  expect(later.session.coordinates).toEqual(car);
  expect(later.distanceToCarMetres).toBeGreaterThan(200);
  expect(later.distanceToCarMetres).toBeLessThan(220);
});

test('parking twice keeps the first spot', () => {
  const again = reducer(parked, { type: 'PARK', payload: away });
  expect(again.session.coordinates).toEqual(car);
  expect(again.session.parkedAt).toBe(parked.session.parkedAt);
});

test('a spot can be saved without GPS', () => {
  const blind = reducer(INITIAL_STATE, { type: 'PARK', payload: null });
  expect(blind.session.status).toBe('Parked');
  expect(blind.session.coordinates).toBeNull();
  expect(reducer(blind, { type: 'SET_USER_COORDS', payload: away }).distanceToCarMetres).toBeNull();
});

test('leaving keeps the spot in the past list and starts clean', () => {
  const named = reducer(parked, { type: 'SET_PLACE', payload: 'Vittal Mallya Road' });
  const left = reducer(named, { type: 'CLEAR' });
  expect(left.history[0]).toMatchObject({ coordinates: car, place: 'Vittal Mallya Road' });
  expect(left.session.status).toBe('Searching');
  expect(reducer(left, { type: 'PARK', payload: away }).session.place).toBeNull();
});
