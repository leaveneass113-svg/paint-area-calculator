import React, { useRef, useState } from 'react';
import { RoomData } from '../types';
import { getProjectTotalArea } from '../utils';
import { Calculator, PaintBucket, Layers } from 'lucide-react';

interface SummaryPanelProps {
  rooms: RoomData[];
}

export function SummaryPanel({ rooms }: SummaryPanelProps) {
  const computedTotalArea = getProjectTotalArea(rooms);
  
  const [calcMode, setCalcMode] = useState<'auto' | 'manual'>('auto');
  const [manualArea, setManualArea] = useState<string>('');
  const manualAreaInputRef = useRef<HTMLInputElement>(null);
  
  const activeArea = calcMode === 'auto' ? computedTotalArea : (parseFloat(manualArea) || 0);

  // Paint calculation settings
  const [paintUnit, setPaintUnit] = useState<'gallon' | 'bucket_2_5' | 'bucket_5'>('bucket_5');
  const [coverage, setCoverage] = useState<string>('150'); // sqm per unit
  const [coats, setCoats] = useState<string>('2');
  
  const handleUnitChange = (unit: 'gallon' | 'bucket_2_5' | 'bucket_5') => {
    setPaintUnit(unit);
    if (unit === 'gallon') setCoverage('30');
    if (unit === 'bucket_2_5') setCoverage('75');
    if (unit === 'bucket_5') setCoverage('150');
  };
  
  const coverageNum = parseFloat(coverage) || 0;
  const coatsNum = parseFloat(coats) || 0;
  
  const unitsNeeded = (activeArea > 0 && coverageNum > 0) ? (activeArea * coatsNum) / coverageNum : 0;
  const canEstimate = activeArea > 0 && coverageNum > 0;
  const unitLabel = paintUnit === 'gallon' ? 'แกลลอน' : 'ถัง';

  const enterManualArea = () => {
    setCalcMode('manual');
    requestAnimationFrame(() => manualAreaInputRef.current?.focus());
  };

  let defaultCoverageText = '';
  if (paintUnit === 'gallon') defaultCoverageText = 'ปกติ 30-35 ตร.ม.';
  if (paintUnit === 'bucket_2_5') defaultCoverageText = 'ปกติ 70-80 ตร.ม.';
  if (paintUnit === 'bucket_5') defaultCoverageText = 'ปกติ 150-160 ตร.ม.';

  return (
    <div className="glass-panel rounded-3xl overflow-hidden sticky top-20 sm:top-24 shadow-lg shadow-black/50">
      <div className="p-4 sm:p-5 border-b border-white/5 flex items-center gap-3 bg-white/5">
        <div className="bg-cyan-500/20 text-cyan-400 p-2 rounded-xl border border-cyan-500/20 shadow-inner">
          <Calculator size={20} />
        </div>
        <h3 className="font-medium text-white tracking-wide">สรุปผลการคำนวณ</h3>
      </div>
      
      <div className="p-4 sm:p-5 space-y-6">
        
        {/* Area Source Toggle */}
        <div className="flex p-1 bg-white/5 border border-white/10 rounded-full shadow-inner">
          <button 
            onClick={() => setCalcMode('auto')} 
            className={`flex-1 py-2 text-xs font-medium rounded-full transition-all ${calcMode === 'auto' ? 'bg-white/10 text-white shadow-md border border-white/10' : 'text-zinc-500 hover:text-zinc-300 border border-transparent'}`}
          >
            ดึงค่าจากห้อง
          </button>
          <button 
            onClick={() => setCalcMode('manual')} 
            className={`flex-1 py-2 text-xs font-medium rounded-full transition-all ${calcMode === 'manual' ? 'bg-white/10 text-white shadow-md border border-white/10' : 'text-zinc-500 hover:text-zinc-300 border border-transparent'}`}
          >
            กรอกพื้นที่เอง
          </button>
        </div>

        <div className="space-y-3">
          <label className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
            <Layers size={14} className="text-cyan-400" />
            พื้นที่ทาสีสุทธิรวม (ตร.ม.)
          </label>
          
          {calcMode === 'auto' ? (
            <div className="text-4xl font-light text-cyan-400 font-mono tracking-tight bg-white/5 p-4 rounded-xl border border-white/5 shadow-inner">
              {computedTotalArea.toFixed(2)}
            </div>
          ) : (
            <input
              ref={manualAreaInputRef}
              type="number"
              min="0"
              step="0.1"
              value={manualArea}
              onChange={(e) => setManualArea(e.target.value)}
              placeholder="ระบุพื้นที่ทาสีรวม..."
              className="w-full glass-input text-2xl font-mono text-cyan-400 px-4 py-3"
            />
          )}
        </div>
        
        <div className="border-t border-white/10 pt-6 space-y-4">
          <h4 className="text-sm font-medium text-white flex items-center gap-1.5">
            <PaintBucket size={16} className="text-cyan-400" />
            ตั้งค่าสีที่ใช้
          </h4>
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5 font-medium">ขนาดบรรจุภัณฑ์</label>
              <select
                value={paintUnit}
                onChange={(e) => handleUnitChange(e.target.value as any)}
                className="w-full glass-input text-sm"
              >
                <option value="bucket_5" className="bg-zinc-900 text-zinc-200">ถังใหญ่ (5 แกลลอน / 18.9 ลิตร)</option>
                <option value="bucket_2_5" className="bg-zinc-900 text-zinc-200">ถังกลาง (2.5 แกลลอน / 9 ลิตร)</option>
                <option value="gallon" className="bg-zinc-900 text-zinc-200">แกลลอน (1 แกลลอน / 3.785 ลิตร)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5 flex justify-between items-end">
                <span className="font-medium">พื้นที่ครอบคลุม (ตร.ม. / {unitLabel} / รอบ)</span>
                <span className="text-[10px] text-cyan-200/50 bg-white/5 px-2 py-0.5 rounded-md border border-white/10">{defaultCoverageText}</span>
              </label>
              <input
                type="number"
                value={coverage}
                onChange={(e) => setCoverage(e.target.value)}
                className="w-full glass-input text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5 font-medium">จำนวนรอบที่ทา (รอบ)</label>
              <input
                type="number"
                value={coats}
                onChange={(e) => setCoats(e.target.value)}
                className="w-full glass-input text-sm"
              />
              <p className="text-[10px] text-zinc-500 mt-2 leading-relaxed">
                * โดยมาตรฐานการทาสีทับหน้าเพื่อให้สีสม่ำเสมอและสวยงาม จะแนะนำให้ทา 2 รอบ
              </p>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-cyan-500/10 to-blue-500/5 border border-cyan-500/20 rounded-2xl p-6 mt-6 relative overflow-hidden shadow-inner">
            <div className="absolute -right-4 -bottom-4 text-cyan-500/10">
              <PaintBucket size={80} strokeWidth={1} />
            </div>
            <div className="relative z-10">
              <p className="text-xs font-medium text-cyan-400/80 mb-2">สีที่ต้องใช้โดยประมาณ</p>
              {canEstimate ? (
                <>
                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-bold text-cyan-400 tracking-tight font-mono">
                      {Math.ceil(unitsNeeded)}
                    </span>
                    <span className="text-sm font-medium text-cyan-500">{unitLabel}</span>
                  </div>
                  <p className="text-[10px] text-cyan-200/60 mt-2 font-mono bg-black/20 inline-block px-2 py-1 rounded">
                    {activeArea.toFixed(2)} × {coatsNum} ÷ {coverageNum} = {unitsNeeded.toFixed(2)} {unitLabel} (ปัดขึ้นเพื่อซื้อ)
                  </p>
                </>
              ) : activeArea <= 0 ? (
                <div role="status" className="space-y-2">
                  <p className="text-sm font-semibold text-amber-200">ยังคำนวณไม่ได้ — พื้นที่รวมเป็น 0 ตร.ม.</p>
                  <p className="text-xs text-zinc-300">
                    {calcMode === 'auto'
                      ? 'กรอกมิติห้องเพื่อคำนวณอัตโนมัติ หรือระบุพื้นที่เอง'
                      : 'ระบุพื้นที่ทาสีรวมในช่องด้านบนก่อนคำนวณสี'}
                  </p>
                  {calcMode === 'auto' && (
                    <button
                      type="button"
                      onClick={enterManualArea}
                      className="rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-3 py-2 text-xs font-medium text-cyan-200 transition-colors hover:bg-cyan-400/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                    >
                      กรอกพื้นที่เอง
                    </button>
                  )}
                </div>
              ) : (
                <p role="status" className="text-sm text-amber-200">
                  กรอกพื้นที่ครอบคลุมต่อหน่วยให้มากกว่า 0 เพื่อคำนวณจำนวนสี
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
