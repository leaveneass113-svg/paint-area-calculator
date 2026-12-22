import { DimensionItem, RoomData } from './types';

export const generateId = () => Math.random().toString(36).substring(2, 9);

export const calculateItemArea = (item: DimensionItem): number => {
  const w = parseFloat(item.width) || 0;
  const h = parseFloat(item.height) || 0;
  const q = parseFloat(item.quantity || '1') || 1;
  const sides = parseFloat(item.sides || '1') || 1;
  return w * h * q * sides;
};

export const calculateTotalArea = (items: DimensionItem[]): number => {
  return items.reduce((sum, item) => sum + calculateItemArea(item), 0);
};

export const getRoomWallArea = (room: RoomData): number => {
  // If the room explicitly requests perimeter-mode, use perimeter entries
  // to compute wall area: sum(perimeter_length * wall_height).
  if (room.calculationMode === 'perimeter') {
    const multiplier = room.paintSide === 'both' ? 2 : 1;
    const totalPerimeterArea = room.perimeters.reduce((sum, p) => {
      const perim = parseFloat(p.perimeter) || 0;
      const h = parseFloat(p.height) || 0;
      return sum + (perim * h);
    }, 0);
    return totalPerimeterArea * multiplier;
  }

  // Normal wall-mode: calculate from individual walls (lengths * height * qty * sides).
  const totalWallItems = calculateTotalArea(room.walls);
  if (totalWallItems > 0) return totalWallItems;

  // Fallback: if walls are not provided (e.g. incomplete walls), derive wall area
  // from perimeter entries (treat perimeter as total length around room).
  if (room.perimeters && room.perimeters.length > 0) {
    const multiplier = room.paintSide === 'both' ? 2 : 1;
    const totalPerimeterArea = room.perimeters.reduce((sum, p) => {
      const perim = parseFloat(p.perimeter) || 0;
      const h = parseFloat(p.height) || 0;
      return sum + (perim * h);
    }, 0);
    return totalPerimeterArea * multiplier;
  }

  return 0;
};

export const getRoomNetArea = (room: RoomData): number => {
  const wallArea = getRoomWallArea(room);
  const deductionArea = calculateTotalArea(room.deductions);
  const wallNetArea = Math.max(0, wallArea - deductionArea);
  
  let ceilingArea = 0;
  if (room.includeCeiling) {
    // Prefer explicit ceilingArea if provided
    if (room.ceilingArea && room.ceilingArea !== '') {
      ceilingArea = parseFloat(room.ceilingArea) || 0;
    }
  }

  return wallNetArea + ceilingArea;
};

export const getProjectTotalArea = (rooms: RoomData[]): number => {
  return rooms.reduce((sum, room) => sum + getRoomNetArea(room), 0);
};
