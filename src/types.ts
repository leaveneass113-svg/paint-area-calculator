export interface DimensionItem {
  id: string;
  name: string;
  width: string;
  height: string;
  quantity: string;
  sides?: '1' | '2';
}

export interface PerimeterItem {
  id: string;
  name: string;
  perimeter: string;
  height: string;
}

export interface RoomData {
  id: string;
  name: string;
  calculationMode: 'wall' | 'perimeter';
  paintSide: 'interior' | 'exterior' | 'both';
  includeCeiling: boolean;
  ceilingArea: string;
  perimeters: PerimeterItem[];
  walls: DimensionItem[];
  deductions: DimensionItem[];
}
