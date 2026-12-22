import test from 'node:test';
import assert from 'node:assert/strict';
import { createFallbackRooms } from '../src/planAnalysis';

test('createFallbackRooms returns a usable room list', () => {
  const rooms = createFallbackRooms();

  assert.ok(Array.isArray(rooms));
  assert.ok(rooms.length > 0);
  assert.equal(rooms[0].calculationMode, 'wall');
  assert.ok(rooms[0].walls.length > 0);
});
