import React from 'react';
import { DimensionItem } from '../types';
import { calculateItemArea, calculateTotalArea } from '../utils';
import { Plus, Trash2 } from 'lucide-react';

interface DimensionTableProps {
  title: string;
  type: 'wall' | 'deduction';
  items: DimensionItem[];
  onAdd: () => void;
  onUpdate: (id: string, field: keyof DimensionItem, value: string) => void;
  onRemove: (id: string) => void;
}

export function DimensionTable({ title, type, items, onAdd, onUpdate, onRemove }: DimensionTableProps) {
  const totalArea = calculateTotalArea(items);

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-medium text-white">
          {title}
        </h4>
        <span className="text-[10px] sm:text-xs font-mono text-cyan-200/50 bg-white/5 px-2.5 py-1 rounded-lg border border-white/10 shadow-inner">
          รวม: {totalArea.toFixed(2)} ตร.ม.
        </span>
      </div>
      
      <div className="space-y-3">
        {items.map((item, index) => (
          <div key={item.id} className="flex flex-col xl:flex-row gap-3 items-start xl:items-center bg-white/5 p-3 rounded-xl border border-white/5 transition-all hover:border-white/10">
            <input
              type="text"
              value={item.name}
              onChange={(e) => onUpdate(item.id, 'name', e.target.value)}
              placeholder={type === 'wall' ? `ผนัง ${index + 1}` : `ส่วนหักลบ ${index + 1}`}
              className="flex-1 w-full min-w-[120px] glass-input text-sm"
            />
            <div className="flex gap-2 w-full xl:w-auto">
              <div className="relative flex-1 xl:w-24">
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={item.width}
                  onChange={(e) => onUpdate(item.id, 'width', e.target.value)}
                  placeholder="กว้าง"
                  className="w-full pr-8 glass-input text-sm"
                />
                <span className="absolute right-3 top-2.5 text-xs text-zinc-500 pointer-events-none">ม.</span>
              </div>
              <div className="relative flex-1 xl:w-24">
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={item.height}
                  onChange={(e) => onUpdate(item.id, 'height', e.target.value)}
                  placeholder="สูง"
                  className="w-full pr-8 glass-input text-sm"
                />
                <span className="absolute right-3 top-2.5 text-xs text-zinc-500 pointer-events-none">ม.</span>
              </div>
              <div className="relative flex-1 xl:w-20">
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={item.quantity || '1'}
                  onChange={(e) => onUpdate(item.id, 'quantity', e.target.value)}
                  placeholder="จำนวน"
                  className="w-full pr-8 glass-input text-sm"
                />
                <span className="absolute right-3 top-2.5 text-xs text-zinc-500 pointer-events-none">ชิ้น</span>
              </div>
              <div className="relative flex-1 xl:w-24">
                <select
                  value={item.sides || '1'}
                  onChange={(e) => onUpdate(item.id, 'sides', e.target.value)}
                  className="w-full glass-input text-sm appearance-none"
                >
                  <option value="1" className="bg-zinc-900 text-zinc-200">ทา 1 ด้าน</option>
                  <option value="2" className="bg-zinc-900 text-zinc-200">ทา 2 ด้าน</option>
                </select>
              </div>
              <div className="w-16 flex items-center justify-end text-sm font-mono text-zinc-400">
                {calculateItemArea(item).toFixed(2)}
              </div>
              <button
                onClick={() => onRemove(item.id)}
                className="p-2.5 text-zinc-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors ml-1"
                title="ลบ"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
      
      <button
        onClick={onAdd}
        className="mt-4 glass-button px-4 py-2 text-xs sm:text-sm font-medium hover:text-cyan-400 text-zinc-400"
      >
        <Plus size={14} />
        {type === 'wall' ? 'เพิ่มผนัง' : 'เพิ่มส่วนหักลบ (เช่น ประตู, หน้าต่าง)'}
      </button>
    </div>
  );
}
