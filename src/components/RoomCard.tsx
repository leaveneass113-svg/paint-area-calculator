import React, { useState } from 'react';
import { RoomData, DimensionItem, PerimeterItem } from '../types';
import { getRoomNetArea, getRoomWallArea, calculateTotalArea } from '../utils';
import { DimensionTable } from './DimensionTable';
import { Trash2, GripVertical, Settings2, Layout, Maximize, Plus, ChevronDown, ChevronUp } from 'lucide-react';

interface RoomCardProps {
  room: RoomData;
  defaultExpanded?: boolean;
  onUpdateField: (id: string, field: keyof RoomData, value: any) => void;
  onRemove: (id: string) => void;
  onAddPerimeter: (roomId: string) => void;
  onUpdatePerimeter: (roomId: string, perimId: string, field: keyof PerimeterItem, value: string) => void;
  onRemovePerimeter: (roomId: string, perimId: string) => void;
  onAddWall: (roomId: string) => void;
  onUpdateWall: (roomId: string, wallId: string, field: keyof DimensionItem, value: string) => void;
  onRemoveWall: (roomId: string, wallId: string) => void;
  onAddDeduction: (roomId: string) => void;
  onUpdateDeduction: (roomId: string, dedId: string, field: keyof DimensionItem, value: string) => void;
  onRemoveDeduction: (roomId: string, dedId: string) => void;
}

export function RoomCard({
  room,
  defaultExpanded = false,
  onUpdateField,
  onRemove,
  onAddPerimeter,
  onUpdatePerimeter,
  onRemovePerimeter,
  onAddWall,
  onUpdateWall,
  onRemoveWall,
  onAddDeduction,
  onUpdateDeduction,
  onRemoveDeduction
}: RoomCardProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const wallArea = getRoomWallArea(room);
  const dedArea = calculateTotalArea(room.deductions);
  const netArea = getRoomNetArea(room);

  return (
    <div className="glass-panel rounded-2xl mb-5 transition-all shadow-xl shadow-black/40 hover:border-white/20 hover:shadow-cyan-900/10 group/card">
      {/* Header (Always Visible) */}
      <div 
        className="bg-white/5 border-b border-white/5 p-3 sm:p-4 flex items-center justify-between cursor-pointer hover:bg-white/10 transition-colors"
        onClick={(e) => {
          // Prevent collapsing if they clicked inside the input or trash button
          if ((e.target as HTMLElement).closest('input') || (e.target as HTMLElement).closest('.action-btn')) return;
          setIsExpanded(!isExpanded);
        }}
      >
        <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
          <div className="cursor-move text-zinc-600 hover:text-zinc-400 action-btn p-1 transition-colors">
            <GripVertical size={18} />
          </div>
          <input
            type="text"
            value={room.name}
            onChange={(e) => onUpdateField(room.id, 'name', e.target.value)}
            placeholder="ชื่อห้อง..."
            className="font-semibold text-base sm:text-lg bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-cyan-500/50 rounded px-2 py-1 w-full max-w-[150px] sm:max-w-xs text-white placeholder:text-zinc-600 truncate transition-all"
          />
          {!isExpanded && (
            <div className="ml-auto flex items-center gap-2 text-xs font-mono">
              <span className="text-zinc-500 hidden sm:inline">พื้นที่สุทธิ:</span>
              <span className="text-cyan-400 bg-cyan-900/20 px-2.5 py-1 rounded-lg border border-cyan-500/20 shadow-inner">{netArea.toFixed(2)} ตร.ม.</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-1 sm:gap-2 ml-2 shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemove(room.id);
            }}
            className="text-zinc-600 hover:text-red-400 hover:bg-red-500/10 p-1.5 sm:p-2 rounded-lg transition-colors action-btn"
            title="ลบห้องนี้"
          >
            <Trash2 size={16} />
          </button>
          <div className="text-zinc-500 p-1.5 sm:p-2 group-hover/card:text-zinc-400 transition-colors">
            {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </div>
        </div>
      </div>
      
      {/* Body (Collapsible) */}
      {isExpanded && (
        <>
          <div className="p-4 sm:p-5">
            <div className="mb-6 flex flex-col sm:flex-row sm:items-end gap-4 bg-white/5 border border-white/5 rounded-xl p-3">
              <div className="flex-1">
                <label className="block text-xs text-zinc-400 mb-2 font-medium">รูปแบบการคำนวณผนัง</label>
                <div className="flex bg-black/40 rounded-full p-1 border border-white/5 shadow-inner">
                  <button
                    onClick={() => onUpdateField(room.id, 'calculationMode', 'wall')}
                    className={`flex-1 flex justify-center items-center gap-2 px-2 py-2 text-xs sm:text-sm font-medium rounded-full transition-all ${room.calculationMode === 'wall' ? 'bg-white/10 text-white shadow-sm border border-white/10' : 'text-zinc-500 hover:text-zinc-300 border border-transparent'}`}
                  >
                    <Layout size={14} />
                    แยกแต่ละผนัง
                  </button>
                  <button
                    onClick={() => onUpdateField(room.id, 'calculationMode', 'perimeter')}
                    className={`flex-1 flex justify-center items-center gap-2 px-2 py-2 text-xs sm:text-sm font-medium rounded-full transition-all ${room.calculationMode === 'perimeter' ? 'bg-white/10 text-white shadow-sm border border-white/10' : 'text-zinc-500 hover:text-zinc-300 border border-transparent'}`}
                  >
                    <Maximize size={14} />
                    ความยาวรอบรูป
                  </button>
                </div>
              </div>
              
              {room.calculationMode === 'perimeter' && (
                <div className="sm:w-48">
                  <label className="block text-xs text-zinc-400 mb-2 font-medium">ด้านที่ทาสี (รวมความยาวรอบรูป)</label>
                  <select
                    value={room.paintSide || 'interior'}
                    onChange={(e) => onUpdateField(room.id, 'paintSide', e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-zinc-200 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-colors"
                  >
                    <option value="interior" className="bg-zinc-900 text-zinc-200">ทาด้านเดียว (เฉพาะภายใน)</option>
                    <option value="exterior" className="bg-zinc-900 text-zinc-200">ทาด้านเดียว (เฉพาะภายนอก)</option>
                    <option value="both" className="bg-zinc-900 text-zinc-200">ทาทั้งสองด้าน (x2)</option>
                  </select>
                </div>
              )}
            </div>

            <div className="mb-6 flex flex-col sm:flex-row gap-4 items-center bg-white/5 border border-white/5 rounded-xl p-3">
              <label className="flex items-center gap-2 cursor-pointer flex-1">
                <input
                  type="checkbox"
                  checked={room.includeCeiling}
                  onChange={(e) => onUpdateField(room.id, 'includeCeiling', e.target.checked)}
                  className="w-4 h-4 rounded border-white/20 bg-black/40 text-cyan-500 focus:ring-cyan-500/50 focus:ring-offset-0 transition-colors cursor-pointer"
                />
                <span className="text-sm font-medium text-zinc-300 select-none">รวมทาสีฝ้าเพดาน</span>
              </label>
              
              {room.includeCeiling && (
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <label className="text-xs text-zinc-400 whitespace-nowrap">พื้นที่ฝ้า:</label>
                  <div className="relative w-full sm:w-32">
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={room.ceilingArea}
                      onChange={(e) => onUpdateField(room.id, 'ceilingArea', e.target.value)}
                      placeholder="ตารางเมตร"
                      className="w-full pr-10 glass-input text-sm"
                    />
                    <span className="absolute right-3 top-2 text-xs text-zinc-500 pointer-events-none">ตร.ม.</span>
                  </div>
                </div>
              )}
            </div>

            {room.calculationMode === 'perimeter' ? (
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-sm font-medium text-white flex items-center gap-2">
                    <Settings2 size={16} className="text-cyan-400" />
                    ความยาวรอบรูป
                  </h4>
                  <span className="text-[10px] sm:text-xs font-mono text-cyan-200/50 bg-white/5 px-2.5 py-1 rounded-lg border border-white/10 shadow-inner">
                    รวมพื้นที่: {wallArea.toFixed(2)} ตร.ม.
                  </span>
                </div>
                
                <div className="space-y-3">
                  {room.perimeters.map((item, index) => {
                    const pArea = (parseFloat(item.perimeter) || 0) * (parseFloat(item.height) || 0) * (room.paintSide === 'both' ? 2 : 1);
                    return (
                      <div key={item.id} className="flex flex-col xl:flex-row gap-3 items-start xl:items-center bg-white/5 p-3 rounded-xl border border-white/5 transition-all hover:border-white/10">
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) => onUpdatePerimeter(room.id, item.id, 'name', e.target.value)}
                          placeholder={`ส่วนที่ ${index + 1}`}
                          className="flex-1 w-full min-w-[120px] glass-input text-sm"
                        />
                        <div className="flex gap-2 w-full xl:w-auto">
                          <div className="relative flex-1 xl:w-32">
                            <input
                              type="number"
                              min="0"
                              step="0.1"
                              value={item.perimeter}
                              onChange={(e) => onUpdatePerimeter(room.id, item.id, 'perimeter', e.target.value)}
                              placeholder="ความยาว"
                              className="w-full pr-8 glass-input text-sm"
                            />
                            <span className="absolute right-3 top-2.5 text-xs text-zinc-500 pointer-events-none">ม.</span>
                          </div>
                          <div className="relative flex-1 xl:w-28">
                            <input
                              type="number"
                              min="0"
                              step="0.1"
                              value={item.height}
                              onChange={(e) => onUpdatePerimeter(room.id, item.id, 'height', e.target.value)}
                              placeholder="ความสูง"
                              className="w-full pr-8 glass-input text-sm"
                            />
                            <span className="absolute right-3 top-2.5 text-xs text-zinc-500 pointer-events-none">ม.</span>
                          </div>
                          <div className="w-16 flex items-center justify-end text-sm font-mono text-zinc-400">
                            {pArea.toFixed(2)}
                          </div>
                          <button
                            onClick={() => onRemovePerimeter(room.id, item.id)}
                            className="p-2.5 text-zinc-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors ml-1"
                            title="ลบ"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                <button
                  onClick={() => onAddPerimeter(room.id)}
                  className="mt-4 glass-button px-4 py-2 text-xs sm:text-sm font-medium hover:text-cyan-400 text-zinc-400"
                >
                  <Plus size={14} />
                  เพิ่มส่วนความยาวรอบรูป
                </button>
              </div>
            ) : (
              <div className="mb-8">
                <DimensionTable
                  title="ผนังห้อง (ตร.ม.)"
                  type="wall"
                  items={room.walls}
                  onAdd={() => onAddWall(room.id)}
                  onUpdate={(id, field, value) => onUpdateWall(room.id, id, field, value)}
                  onRemove={(id) => onRemoveWall(room.id, id)}
                />
              </div>
            )}
            
            <div className="border-t border-zinc-900 my-6"></div>
            
            <DimensionTable
              title="ส่วนหักลบ (ตร.ม.)"
              type="deduction"
              items={room.deductions}
              onAdd={() => onAddDeduction(room.id)}
              onUpdate={(id, field, value) => onUpdateDeduction(room.id, id, field, value)}
              onRemove={(id) => onRemoveDeduction(room.id, id)}
            />
          </div>
          
          {/* Footer (Expanded state) */}
          <div className="bg-black/50 border-t border-zinc-900 p-3 sm:p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="text-[10px] sm:text-xs text-zinc-500 flex gap-3 font-mono flex-wrap">
              <span className="bg-zinc-900/50 px-2 py-1 rounded border border-zinc-800">ผนัง: {wallArea.toFixed(2)}</span>
              {room.includeCeiling && (
                <span className="bg-zinc-900/50 px-2 py-1 rounded border border-zinc-800">ฝ้า: {(parseFloat(room.ceilingArea) || 0).toFixed(2)}</span>
              )}
              <span className="bg-zinc-900/50 px-2 py-1 rounded border border-zinc-800">หักลบ: {dedArea.toFixed(2)}</span>
            </div>
            <div className="text-sm sm:text-base flex items-center gap-2">
              {room.calculationMode === 'perimeter' && room.paintSide === 'both' && (
                <span className="text-[9px] sm:text-[10px] bg-cyan-950/40 text-cyan-400 px-1.5 py-0.5 rounded border border-cyan-900/50 mr-1 hidden sm:inline-block">
                  ทา 2 ด้าน (x2)
                </span>
              )}
              <span className="text-zinc-500 text-xs sm:text-sm">พื้นที่สุทธิ:</span>
              <span className="font-medium text-cyan-400 font-mono bg-cyan-950/20 px-2.5 py-1 rounded border border-cyan-900/30 shadow-inner">
                {netArea.toFixed(2)} ตร.ม.
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
