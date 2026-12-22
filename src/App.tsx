import React, { useState } from 'react';
import { RoomData, DimensionItem, PerimeterItem } from './types';
import { generateId } from './utils';
import { RoomCard } from './components/RoomCard';
import { SummaryPanel } from './components/SummaryPanel';
import { UploadFloorPlan } from './components/UploadFloorPlan';
import { Plus, PaintRoller, RotateCcw } from 'lucide-react';

export default function App() {
  const [rooms, setRooms] = useState<RoomData[]>([
    {
      id: generateId(),
      name: 'ห้อง 1',
      calculationMode: 'wall',
      paintSide: 'interior',
      includeCeiling: true,
      ceilingArea: '',
      perimeters: [{ id: generateId(), name: 'ส่วนที่ 1', perimeter: '', height: '' }],
      walls: [{ id: generateId(), name: 'ผนัง 1', width: '', height: '', quantity: '1', sides: '1' }],
      deductions: []
    }
  ]);

  // --- Room Actions ---
  const addRoom = () => {
    setRooms([
      ...rooms,
      {
        id: generateId(),
        name: `ห้อง ${rooms.length + 1}`,
        calculationMode: 'wall',
        paintSide: 'interior',
        includeCeiling: true,
        ceilingArea: '',
        perimeters: [{ id: generateId(), name: 'ส่วนที่ 1', perimeter: '', height: '' }],
        walls: [{ id: generateId(), name: 'ผนัง 1', width: '', height: '', quantity: '1', sides: '1' }],
        deductions: []
      }
    ]);
  };

  const removeRoom = (id: string) => {
    setRooms(rooms.filter(r => r.id !== id));
  };

  const updateRoomField = (id: string, field: keyof RoomData, value: any) => {
    setRooms(rooms.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  // --- Perimeter Actions ---
  const addPerimeter = (roomId: string) => {
    setRooms(rooms.map(r => {
      if (r.id !== roomId) return r;
      return {
        ...r,
        perimeters: [...r.perimeters, { id: generateId(), name: `ส่วนที่ ${r.perimeters.length + 1}`, perimeter: '', height: '' }]
      };
    }));
  };

  const updatePerimeter = (roomId: string, perimId: string, field: keyof PerimeterItem, value: string) => {
    setRooms(rooms.map(r => {
      if (r.id !== roomId) return r;
      return {
        ...r,
        perimeters: r.perimeters.map(p => p.id === perimId ? { ...p, [field]: value } : p)
      };
    }));
  };

  const removePerimeter = (roomId: string, perimId: string) => {
    setRooms(rooms.map(r => {
      if (r.id !== roomId) return r;
      return {
        ...r,
        perimeters: r.perimeters.filter(p => p.id !== perimId)
      };
    }));
  };

  // --- Wall Actions ---
  const addWall = (roomId: string) => {
    setRooms(rooms.map(r => {
      if (r.id !== roomId) return r;
      return {
        ...r,
        walls: [...r.walls, { id: generateId(), name: `ผนัง ${r.walls.length + 1}`, width: '', height: '', quantity: '1', sides: '1' }]
      };
    }));
  };

  const updateWall = (roomId: string, wallId: string, field: keyof DimensionItem, value: string) => {
    setRooms(rooms.map(r => {
      if (r.id !== roomId) return r;
      return {
        ...r,
        walls: r.walls.map(w => w.id === wallId ? { ...w, [field]: value } : w)
      };
    }));
  };

  const removeWall = (roomId: string, wallId: string) => {
    setRooms(rooms.map(r => {
      if (r.id !== roomId) return r;
      return {
        ...r,
        walls: r.walls.filter(w => w.id !== wallId)
      };
    }));
  };

  // --- Deduction Actions ---
  const addDeduction = (roomId: string) => {
    setRooms(rooms.map(r => {
      if (r.id !== roomId) return r;
      return {
        ...r,
        deductions: [...r.deductions, { id: generateId(), name: `ประตู/หน้าต่าง ${r.deductions.length + 1}`, width: '', height: '', quantity: '1', sides: '1' }]
      };
    }));
  };

  const updateDeduction = (roomId: string, dedId: string, field: keyof DimensionItem, value: string) => {
    setRooms(rooms.map(r => {
      if (r.id !== roomId) return r;
      return {
        ...r,
        deductions: r.deductions.map(d => d.id === dedId ? { ...d, [field]: value } : d)
      };
    }));
  };

  const removeDeduction = (roomId: string, dedId: string) => {
    setRooms(rooms.map(r => {
      if (r.id !== roomId) return r;
      return {
        ...r,
        deductions: r.deductions.filter(d => d.id !== dedId)
      };
    }));
  };

  const handlePlanAnalyzed = (newRooms: RoomData[]) => {
    // If the default initial state is empty or has a single empty room, replace it. 
    // Otherwise append.
    if (rooms.length === 1 && rooms[0].walls[0].width === '' && rooms[0].perimeters[0].perimeter === '') {
      setRooms(newRooms);
    } else {
      setRooms([...rooms, ...newRooms]);
    }
  };

  return (
    <div className="min-h-screen text-zinc-200 font-sans pb-24 selection:bg-cyan-900/50 no-scrollbar relative">
      {/* Floating Header */}
      <header className="sticky top-4 sm:top-6 z-50 mx-4 sm:mx-auto max-w-5xl rounded-2xl glass-panel">
        <div className="px-4 sm:px-5 h-16 flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-cyan-500/20">
            <PaintRoller size={20} />
          </div>
          <div>
            <h1 className="font-semibold text-base sm:text-lg leading-tight text-white tracking-wide">โปรแกรมคำนวณพื้นที่ทาสี</h1>
            <p className="text-[10px] sm:text-xs text-cyan-200/70 font-medium">AI Support • Floating UI</p>
          </div>
          <button
            type="button"
            aria-label="รีเซ็ตข้อมูลทั้งหมด"
            title="รีเซ็ตข้อมูลทั้งหมด"
            onClick={() => {
              if (window.confirm('ต้องการล้างข้อมูลทั้งหมดและกลับไปค่าเริ่มต้นหรือไม่?')) {
                window.location.reload();
              }
            }}
            className="ml-auto inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-red-400/20 bg-red-500/10 px-3 text-sm font-medium text-red-200 transition-colors hover:bg-red-500/20 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
          >
            <RotateCcw size={16} aria-hidden="true" />
            <span className="hidden sm:inline">รีเซ็ต</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="flex flex-col lg:flex-row gap-6 sm:gap-8 items-start">

          
          {/* Left Column: Rooms */}
          <div className="flex-1">
            <UploadFloorPlan onPlanAnalyzed={handlePlanAnalyzed} />
            
            {rooms.length === 0 ? (
              <div className="text-center py-16 bg-zinc-950 rounded-xl border border-dashed border-zinc-900">
                <PaintRoller size={48} strokeWidth={1.5} className="mx-auto text-cyan-900 mb-4" />
                <h3 className="text-base font-medium text-zinc-300">ยังไม่มีข้อมูลห้อง</h3>
                <p className="text-zinc-600 text-sm mt-1 mb-6">เพิ่มห้องเพื่อเริ่มการคำนวณพื้นที่ทาสี</p>
                <button
                  onClick={addRoom}
                  className="inline-flex items-center gap-2 bg-cyan-950 hover:bg-cyan-900 text-cyan-400 border border-cyan-900/50 px-5 py-2.5 rounded-lg font-medium transition-colors text-sm shadow-lg shadow-black/50"
                >
                  <Plus size={18} />
                  เพิ่มห้องใหม่
                </button>
              </div>
            ) : (
              <div className="space-y-4 sm:space-y-6">
                {rooms.map(room => (
                  <RoomCard
                    key={room.id}
                    room={room}
                    onUpdateField={updateRoomField}
                    onRemove={removeRoom}
                    onAddPerimeter={addPerimeter}
                    onUpdatePerimeter={updatePerimeter}
                    onRemovePerimeter={removePerimeter}
                    onAddWall={addWall}
                    onUpdateWall={updateWall}
                    onRemoveWall={removeWall}
                    onAddDeduction={addDeduction}
                    onUpdateDeduction={updateDeduction}
                    onRemoveDeduction={removeDeduction}
                  />
                ))}
                
                <button
                  onClick={addRoom}
                  className="w-full py-4 flex items-center justify-center gap-2 text-cyan-600 font-medium border border-dashed border-zinc-900 rounded-xl hover:bg-zinc-950 hover:text-cyan-400 hover:border-cyan-900/50 transition-all shadow-md shadow-black/30"
                >
                  <Plus size={18} />
                  เพิ่มห้องใหม่
                </button>
              </div>
            )}
          </div>

          {/* Right Column: Summary */}
          <div className="w-full lg:w-80 xl:w-96 shrink-0">
            <SummaryPanel rooms={rooms} />
          </div>

        </div>
      </main>
    </div>
  );
}
