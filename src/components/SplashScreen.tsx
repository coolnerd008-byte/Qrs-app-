import { motion } from 'motion/react';

export function SplashScreen({ onComplete }: { onComplete: () => void }) {
  return (
    <motion.div
        className="absolute inset-0 w-full h-full z-[100] flex items-center justify-center bg-[#0A0A0A] text-white overflow-hidden"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.8, delay: 2.5 }}
        onAnimationComplete={onComplete}
    >
      <div className="flex flex-col items-center px-4 text-center w-full max-w-lg">
          <div className="relative flex flex-col items-center mb-6">
              <h1 className="font-black italic tracking-widest drop-shadow-[0_0_20px_rgba(64,191,180,0.3)] text-6xl md:text-8xl bg-gradient-to-r from-teal-400 via-emerald-400 to-cyan-500 bg-clip-text text-transparent">Qrs</h1>
              <div className="mt-4 relative overflow-visible w-[200px] md:w-[240px] h-[40px] md:h-[50px]">
                <svg className="w-full h-full overflow-visible pointer-events-none" viewBox="0 0 240 40">
                    <motion.path 
                        d="M0,20 L40,20 L45,5 L55,35 L65,20 L95,20 L100,5 L110,35 L120,20 L150,20 L155,5 L165,35 L175,20 L240,20"
                        fill="none"
                        stroke="#40E0D0"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 1.8, repeat: Infinity, repeatType: "loop", ease: "linear" }}
                        className="drop-shadow-[0_0_12px_rgba(64,224,208,0.6)]"
                    />
                </svg>
              </div>
          </div>
          <h2 className="text-lg md:text-2xl font-black uppercase tracking-[0.1em] md:tracking-[0.2em] italic text-slate-200">Quiescent Rhythm Spectra</h2>
          <p className="inline-block bg-white/5 rounded-full font-black text-teal-300 uppercase tracking-[0.1em] md:tracking-widest italic border border-teal-500/20 px-4 md:px-6 py-2 text-[10px] md:text-sm mt-8 max-w-full truncate">
            Comprehensive Cardiology Companion
          </p>
      </div>
    </motion.div>
  );
}
