import React from 'react';
import { getProxyUrl } from '../lib/utils';

export const Logo = ({ className = '', showText = true, src }: { className?: string, showText?: boolean, src?: string | null }) => {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div className="relative group/logo">
        {/* Cinematic Glow Background */}
        <div className="absolute -inset-10 bg-brand-teal/20 rounded-full blur-[50px] opacity-0 group-hover/logo:opacity-100 transition-all duration-700 mx-auto" />
        
        <div className="relative z-10 flex items-center gap-4">
          {src ? (
            <img 
              src={getProxyUrl(src)} 
              alt="Logo" 
              className="w-full h-auto max-h-[140px] object-contain drop-shadow-[0_0_20px_rgba(68,227,255,0.5)] transition-transform duration-500 group-hover/logo:scale-105"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-4">
              <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center mb-2">
                <span className="text-brand-teal font-black text-xl">Q</span>
              </div>
              {showText && <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Awaiting Identity</span>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
