import React from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { getRobustImageUrl, getAssetProxyUrl, cn } from '../lib/utils'; // Keep imports safe

interface ReliableImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  className?: string;
  fallbackQuery?: string;
}

export function ReliableImage({ src, alt, className, fallbackQuery, style, ...props }: ReliableImageProps) {
  const [hasError, setHasError] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);
  const imgRef = React.useRef<HTMLImageElement>(null);

  const resolvedUrl = getAssetProxyUrl(getRobustImageUrl(src, alt || fallbackQuery));

  React.useEffect(() => {
    // Reset state on source changes
    setIsLoading(true);
    setHasError(false);

    // If image is already fully complete (cached by the browser), update states immediately
    if (imgRef.current && imgRef.current.complete) {
      if (imgRef.current.naturalWidth === 0) {
        setHasError(true);
      }
      setIsLoading(false);
    }
  }, [src]);

  const holdsScale = !!(style && (style as any).transform);

  return (
    <div 
      style={style}
      className={cn(
        "relative group rounded-xl bg-slate-900/50 border border-white/5 flex items-center justify-center", 
        holdsScale ? "overflow-visible" : "overflow-hidden",
        className
      )}
    >
      {isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/60 backdrop-blur-[4px] z-10 space-y-4">
           <div className="relative">
              <div className="w-12 h-12 border-2 border-brand-teal/10 border-t-brand-teal rounded-full animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                 <div className="w-6 h-6 bg-brand-teal rounded-full animate-pulse blur-[4px] opacity-50" />
                 <ImageIcon className="w-4 h-4 text-brand-teal relative z-10 animate-bounce" />
              </div>
              {/* Radar pulse effect */}
              <div className="absolute inset-0 border border-brand-teal/20 rounded-full animate-ping opacity-20" />
           </div>
           <div className="space-y-1 text-center">
              <p className="text-[9px] font-black uppercase text-brand-teal tracking-[0.3em] animate-pulse">Scanning Asset</p>
              <div className="w-24 h-[1px] bg-white/5 mx-auto relative overflow-hidden">
                 <motion.div 
                   animate={{ x: [-100, 100] }}
                   transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                   className="absolute inset-0 bg-gradient-to-r from-transparent via-brand-teal to-transparent w-10"
                 />
              </div>
           </div>
        </div>
      )}

      <img
        ref={imgRef}
        src={resolvedUrl}
        alt={alt}
        onLoad={() => setIsLoading(false)}
        onError={() => {
          setHasError(true);
          setIsLoading(false);
        }}
        className={cn(
          "w-full h-full object-contain transition-all duration-700", 
          hasError ? "opacity-20 blur-sm" : (isLoading ? "opacity-0 scale-95" : "opacity-100 scale-100"), 
          className
        )}
        referrerPolicy="no-referrer"
        {...props}
      />
      
      {hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm z-10 transition-opacity duration-300">
          <div className="text-rose-400 font-bold mb-4 flex items-center gap-2">
            <ImageIcon className="w-5 h-5" /> Image Unavailable
          </div>
        </div>
      )}
    </div>
  );
}
