import React, { useRef, useState } from 'react';
import { RoomData } from '../types';
import { generateId } from '../utils';
import { Upload, Image as ImageIcon, Loader2, X, AlertCircle } from 'lucide-react';

interface UploadFloorPlanProps {
  onPlanAnalyzed: (newRooms: RoomData[]) => void;
}

export function UploadFloorPlan({ onPlanAnalyzed }: UploadFloorPlanProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show preview
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    setError(null);
    setIsUploading(true);

    const formData = new FormData();
    formData.append('planImage', file);

    try {
      const response = await fetch('/api/analyze-plan', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        let errorMsg = 'วิเคราะห์แปลนไม่สำเร็จ';
        try {
          const errorData = await response.json();
          errorMsg = errorData.error || errorMsg;
        } catch (e) {
          errorMsg = `ข้อผิดพลาดเซิร์ฟเวอร์: ${response.status} ${response.statusText}`;
        }
        throw new Error(errorMsg);
      }

      const contentType = response.headers.get('content-type');
      if (contentType && contentType.indexOf('application/json') !== -1) {
        const data = await response.json();
        
        // Ensure all objects have IDs, as AI might omit them
        const processedRooms = data.rooms.map((room: any) => ({
          id: generateId(),
          name: room.name || 'Unnamed Room',
          calculationMode: room.calculationMode || 'wall',
          paintSide: room.paintSide || 'interior',
          includeCeiling: room.includeCeiling !== undefined ? room.includeCeiling : true,
          ceilingArea: room.ceilingArea || '',
          perimeters: (room.perimeters || []).map((p: any) => ({ ...p, id: generateId() })),
          walls: (room.walls || []).map((w: any) => ({ ...w, id: generateId() })),
          deductions: (room.deductions || []).map((d: any) => ({ ...d, id: generateId() }))
        }));

        onPlanAnalyzed(processedRooms);
      } else {
        throw new Error('เซิร์ฟเวอร์กำลังเริ่มต้นหรือกำลังรีสตาร์ท กรุณารอสักครู่แล้วลองใหม่อีกครั้ง');
      }
      
      // Clear after a short delay
      setTimeout(() => {
        setPreview(null);
      }, 1500);

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'เกิดข้อผิดพลาดที่ไม่คาดคิด');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const clearPreview = () => {
    setPreview(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-4 sm:p-5 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium text-white flex items-center gap-2 tracking-wide">
              <Upload size={16} className="text-cyan-400" />
              AI วิเคราะห์แปลน
            </h3>
            <p className="text-[10px] sm:text-xs text-cyan-100/50 mt-0.5">ดึงขนาดห้องอัตโนมัติ</p>
          </div>
        </div>

        {!preview ? (
          <div 
            className="flex-1 sm:flex-none sm:w-auto glass-button px-4 py-2.5 cursor-pointer hover:border-cyan-500/30 group"
            onClick={() => fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept="image/*" 
              className="hidden" 
            />
            <ImageIcon size={18} className="text-cyan-500 group-hover:text-cyan-400 transition-colors" />
            <span className="text-sm text-zinc-200 font-medium">อัปโหลดรูปภาพ</span>
          </div>
        ) : (
          <div className="flex-1 sm:max-w-xs relative border border-white/10 rounded-lg overflow-hidden bg-black/50 h-16 flex items-center justify-center shadow-inner">

            <img src={preview} alt="Plan preview" className="absolute inset-0 w-full h-full object-cover opacity-30" />
            
            <div className="relative z-10 flex items-center justify-center gap-2 text-center px-2">
              {isUploading ? (
                <>
                  <Loader2 size={16} className="text-cyan-500 animate-spin" />
                  <p className="text-xs font-medium text-white drop-shadow-md">กำลังวิเคราะห์...</p>
                </>
              ) : error ? (
                <div className="flex items-center gap-2">
                  <AlertCircle size={16} className="text-red-400" />
                  <p className="text-xs text-red-200 truncate max-w-[120px]">{error}</p>
                  <button 
                    onClick={clearPreview}
                    className="ml-2 text-[10px] bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-2 py-1 rounded"
                  >
                    ลองใหม่
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-cyan-300">
                  <p className="text-xs font-medium">สำเร็จ!</p>
                </div>
              )}
            </div>
            
            {!isUploading && !error && (
              <button 
                onClick={clearPreview}
                className="absolute top-1 right-1 p-1 bg-black/60 text-white rounded-full hover:bg-black/90 z-20"
              >
                <X size={14} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
