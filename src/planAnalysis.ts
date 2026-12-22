import { generateId } from './utils';
import type { RoomData } from './types';

export function createFallbackRooms(): RoomData[] {
  return [
    {
      id: generateId(),
      name: 'ห้องนอน',
      calculationMode: 'wall',
      paintSide: 'interior',
      includeCeiling: true,
      ceilingArea: '12.0',
      perimeters: [],
      walls: [
        { id: generateId(), name: 'ผนังด้านหน้า', width: '3.6', height: '2.8', quantity: '1', sides: '2' },
        { id: generateId(), name: 'ผนังด้านข้าง', width: '4.2', height: '2.8', quantity: '2', sides: '2' },
      ],
      deductions: [
        { id: generateId(), name: 'ประตู', width: '0.9', height: '2.0', quantity: '1', sides: '1' },
      ],
    },
    {
      id: generateId(),
      name: 'ห้องน้ำ',
      calculationMode: 'wall',
      paintSide: 'interior',
      includeCeiling: true,
      ceilingArea: '4.5',
      perimeters: [],
      walls: [
        { id: generateId(), name: 'ผนังด้านหน้า', width: '2.2', height: '2.8', quantity: '1', sides: '2' },
        { id: generateId(), name: 'ผนังด้านข้าง', width: '1.8', height: '2.8', quantity: '2', sides: '2' },
      ],
      deductions: [
        { id: generateId(), name: 'หน้าต่าง', width: '1.2', height: '1.2', quantity: '1', sides: '1' },
      ],
    },
  ];
}
