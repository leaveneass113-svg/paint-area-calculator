import test from 'node:test';
import assert from 'node:assert/strict';
import { getRoomNetArea } from '../src/utils';
import type { RoomData } from '../src/types';

const perimeterRoom: RoomData = {
  id: 'room-1',
  name: 'Room',
  calculationMode: 'perimeter',
  paintSide: 'interior',
  includeCeiling: true,
  ceilingArea: '',
  perimeters: [{ id: 'perimeter-1', name: 'Perimeter', perimeter: '20', height: '2.8' }],
  walls: [],
  deductions: [],
};

test('does not use perimeter length as ceiling area when ceiling area is blank', () => {
  assert.equal(getRoomNetArea(perimeterRoom), 56);
});

test('adds an explicitly entered ceiling area', () => {
  assert.equal(getRoomNetArea({ ...perimeterRoom, ceilingArea: '12' }), 68);
});
