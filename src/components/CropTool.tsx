import { useState, useRef } from 'react';
import { Crop } from 'lucide-react';
import { getProxyUrl, getRobustImageUrl } from '../lib/utils';
import { X } from 'lucide-react';

export const CropTool = ({ image, onCrop, onCancel }: { image: string, onCrop: (cropped: string) => void, onCancel: () => void }) => {
  const [selection, setSelection] = useState({ x: 25, y: 25, width: 50, height: 50 });
  const containerRef = useRef<HTMLDivElement>(null);
  const [isResizing, setIsResizing] = useState<string | null>(null);
  const [isMoving, setIsMoving] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    if (isMoving) {
      const dx = x - startPos.x;
      const dy = y - startPos.y;
      setSelection(p => ({
        ...p,
        x: Math.max(0, Math.min(100 - p.width, p.x + dx)),
        y: Math.max(0, Math.min(100 - p.height, p.y + dy)),
      }));
      setStartPos({ x, y });
    } else if (isResizing) {
      if (isResizing === 'br') {
        setSelection(p => ({
          ...p,
          width: Math.max(5, Math.min(100 - p.x, x - p.x)),
          height: Math.max(5, Math.min(100 - p.y, y - p.y)),
        }));
      }
    }
  };

  const handleApply = async () => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = image.startsWith('data:') ? image : getProxyUrl(getRobustImageUrl(image));
    await new Promise(r => img.onload = r);
    
    const canvas = document.createElement('canvas');
    const scaleX = img.naturalWidth / 100;
    const scaleY = img.naturalHeight / 100;
    
    canvas.width = (selection.width * scaleX);
    canvas.height = (selection.height * scaleY);
    
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(
      img, 
      selection.x * scaleX, selection.y * scaleY, 
      selection.width * scaleX, selection.height * scaleY,
      0, 0, canvas.width, canvas.height
    );
    
    onCrop(canvas.toDataURL('image/jpeg', 0.9));
  };

  return (
    <div 
      className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center p-8 cursor-default select-none"
      onMouseMove={handleMouseMove}
      onMouseUp={() => { setIsResizing(null); setIsMoving(false); }}
    >
      <div className="w-full max-w-4xl flex flex-col gap-6">
        <div className="flex items-center justify-between">
           <div className="space-y-1">
             <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Diagnostic Focus Tool</h3>
             <p className="text-[10px] font-black text-brand-teal uppercase tracking-widest">Drag box to reposition • Drag corner to resize</p>
           </div>
           <div className="flex gap-4">
              <button onClick={onCancel} className="px-6 py-2 rounded-xl bg-white/5 text-white text-[10px] font-black uppercase tracking-widest border border-white/10 hover:bg-white/10 transition-all">Cancel</button>
              <button onClick={handleApply} className="px-6 py-2 rounded-xl bg-brand-teal text-black text-[10px] font-black uppercase tracking-widest shadow-xl shadow-brand-teal/20 active:scale-95 transition-all">Apply Focus (Crop)</button>
           </div>
        </div>
        
        <div 
          ref={containerRef} 
          className="relative aspect-video max-h-[70vh] bg-black/40 rounded-[2.5rem] overflow-hidden border border-white/10 shadow-2xl group"
        >
           <img src={image} className="w-full h-full object-contain opacity-40 pointer-events-none" />
           <div 
             className="absolute border-2 border-brand-teal shadow-[0_0_50px_rgba(45,212,191,0.3)] bg-transparent cursor-move"
             style={{
               left: `${selection.x}%`,
               top: `${selection.y}%`,
               width: `${selection.width}%`,
               height: `${selection.height}%`
             }}
             onMouseDown={(e) => {
               const rect = containerRef.current?.getBoundingClientRect();
               if (!rect) return;
               const x = ((e.clientX - rect.left) / rect.width) * 100;
               const y = ((e.clientY - rect.top) / rect.height) * 100;
               setIsMoving(true);
               setStartPos({ x, y });
             }}
           >
              <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-20 pointer-events-none border border-brand-teal/30">
                 {[...Array(9)].map((_, i) => <div key={i} className="border border-brand-teal/20" />)}
              </div>
              
              <div 
                className="absolute -bottom-2 -right-2 w-6 h-6 bg-brand-teal rounded-full cursor-nwse-resize flex items-center justify-center shadow-lg hover:scale-125 transition-transform"
                onMouseDown={(e) => {
                  e.stopPropagation();
                  setIsResizing('br');
                }}
              >
                <div className="w-2 h-2 bg-black rounded-full" />
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
