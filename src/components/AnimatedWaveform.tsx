import React, { useEffect, useRef } from 'react';
import { cn } from '../lib/utils';

export type WaveformType = 'cvp_giant_v' | 'cvp_cannon_a' | 'jvp_normal' | 'jvp_absent_a' | 'arterial_paradoxus' | 'art_tamponade' | 'art_aortic_regurgitation' | 'art_aortic_stenosis' | 'ecg_normal' | 'ecg_abnormal' | 'ecg_afib' | 'ecg_vt' | 'ecg_svt' | 'ecg_bradycardia' | 'flatline';

interface AnimatedWaveformProps {
  type: WaveformType;
  className?: string;
  color?: string;
}

export function AnimatedWaveform({ type, className, color = '#00e5ff' }: AnimatedWaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.width;
    let height = canvas.height;
    
    // Handle resize
    const observer = new ResizeObserver(() => {
      if (canvas.parentElement) {
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;
        width = canvas.width;
        height = canvas.height;
      }
    });
    if (canvas.parentElement) {
       observer.observe(canvas.parentElement);
    }

    let animationId: number;
    let time = 0;
    
    // Waveform generator functions (t represents time, normalized to a beat, e.g., 1 beat = 1 second)
    const getCvpCannonA = (t: number) => {
      const beatProgress = (t % 1200) / 1200; // Slightly slower heart rate
      let y = 0;
      // Cannon a wave: Atria contracting against closed tricuspid valve
      if (beatProgress > 0 && beatProgress < 0.2) {
        y += Math.sin(beatProgress * Math.PI * 5) * 0.9; // Massive spike
      }
      if (beatProgress > 0.3 && beatProgress < 0.6) {
        y += Math.sin((beatProgress - 0.3) * Math.PI / 0.3) * 0.25; // v wave
      }
      return y;
    };

    const getCvpGiantV = (t: number) => {
      const beatProgress = (t % 1000) / 1000;
      let y = 0;
      // Absent or reduced x-descent, massive V wave
      if (beatProgress > 0 && beatProgress < 0.2) y += Math.sin(beatProgress * Math.PI * 5) * 0.2; 
      if (beatProgress > 0.2 && beatProgress < 0.8) {
        const vProg = (beatProgress - 0.2) / 0.6;
        y += Math.sin(vProg * Math.PI) * 0.9; // Severe TR
      }
      return y;
    };

    const getJvpNormal = (t: number) => {
      const beatProgress = (t % 1000) / 1000;
      let y = 0;
      // a wave at 0.1
      if (beatProgress > 0 && beatProgress < 0.2) y += Math.sin(beatProgress * Math.PI * 5) * 0.3;
      // c wave at 0.25
      if (beatProgress > 0.2 && beatProgress < 0.35) y += Math.sin((beatProgress - 0.2) * Math.PI / 0.15) * 0.15; 
      // x descent happens naturally between c and v
      if (beatProgress > 0.35 && beatProgress < 0.5) y -= Math.sin((beatProgress - 0.35) * Math.PI / 0.15) * 0.2;
      // v wave at 0.6
      if (beatProgress > 0.5 && beatProgress < 0.8) {
        const vProg = (beatProgress - 0.5) / 0.3;
        y += Math.sin(vProg * Math.PI) * 0.25;
      }
      // y descent at 0.85
      if (beatProgress > 0.8 && beatProgress < 1.0) y -= Math.sin((beatProgress - 0.8) * Math.PI / 0.2) * 0.2;
      return y;
    };

    const getJvpAbsentA = (t: number) => {
      const beatProgress = (t % 900) / 900; // slightly irregular/faster due to AFib
      let y = 0;
      // NO a wave
      // c wave
      if (beatProgress > 0.2 && beatProgress < 0.4) y += Math.sin((beatProgress - 0.2) * Math.PI / 0.2) * 0.15;
      // x descent blunted
      if (beatProgress > 0.4 && beatProgress < 0.5) y -= Math.sin((beatProgress - 0.4) * Math.PI / 0.1) * 0.05;
      // prominent v wave typical of AFib
      if (beatProgress > 0.5 && beatProgress < 0.8) {
        const vProg = (beatProgress - 0.5) / 0.3;
        y += Math.sin(vProg * Math.PI) * 0.35;
      }
      if (beatProgress > 0.8 && beatProgress < 1.0) y -= Math.sin((beatProgress - 0.8) * Math.PI / 0.2) * 0.2;
      return y;
    };

    const getArterialParadoxus = (t: number) => {
      const beatProgress = (t % 800) / 800; // HR 75
      const respProgress = (t % 4000) / 4000; // Respiration 15/min
      
      const inspirationDrop = Math.sin(respProgress * Math.PI * 2) * 0.4;
      
      let y = 0;
      if (beatProgress < 0.25) {
         y += Math.sin((beatProgress / 0.25) * Math.PI / 2) * (1 - Math.max(0, inspirationDrop));
      } else if (beatProgress < 0.5) {
         const downProg = (beatProgress - 0.25) / 0.25;
         y += (1 - downProg * 0.6) * (1 - Math.max(0, inspirationDrop));
      } else if (beatProgress < 0.6) {
         const notchProg = (beatProgress - 0.5) / 0.1;
         y += (0.4 + Math.sin(notchProg * Math.PI) * 0.1) * (1 - Math.max(0, inspirationDrop));
      } else {
         const runProg = (beatProgress - 0.6) / 0.4;
         y += (0.4 * (1 - Math.max(0, inspirationDrop))) * (1 - runProg); 
      }
      return y;
    };

    const getArtAorticRegurg = (t: number) => {
      const beatProgress = (t % 900) / 900;
      let y = 0;
      // Wide pulse pressure, rapid upstroke, rapid downstroke
      if (beatProgress < 0.15) { // Rapid rise
         y += Math.sin((beatProgress / 0.15) * Math.PI / 2) * 1.5; 
      } else if (beatProgress < 0.3) { // Rapid fall
         const downProg = (beatProgress - 0.15) / 0.15;
         y += (1 - downProg) * 1.5;
         if (downProg > 0.8) y += 0.1; // bisferiens notch hint
      } else if (beatProgress < 0.4) {
         const notchProg = (beatProgress - 0.3) / 0.1;
         y += Math.sin(notchProg * Math.PI) * 0.1; // small or absent dicrotic notch
      } else {
         const runProg = (beatProgress - 0.4) / 0.6;
         y -= runProg * 0.5; // continuous drop, low diastolic pressure
      }
      
      // Shift so baseline is 0
      y += 0.2;
      return y;
    };

    const getArtAorticStenosis = (t: number) => {
      const beatProgress = (t % 900) / 900;
      let y = 0;
      // Pulsus parvus et tardus: weak and slow upstroke
      if (beatProgress < 0.4) { 
         y += Math.sin((beatProgress / 0.4) * Math.PI / 2) * 0.6;
      } else if (beatProgress < 0.6) {
         const downProg = (beatProgress - 0.4) / 0.2;
         y += (1 - downProg * 0.4) * 0.6;
      } else if (beatProgress < 0.7) {
         const notchProg = (beatProgress - 0.6) / 0.1;
         y += (0.6 + Math.sin(notchProg * Math.PI) * 0.05) * 0.6;
      } else {
         const runProg = (beatProgress - 0.7) / 0.3;
         y += (0.6 * 0.6) * (1 - runProg);
      }
      return y;
    };

    const getECGNormal = (t: number, speed_multiplier: number = 1) => {
      const beatInterval = 1000 / speed_multiplier;
      const beatProgress = (t % beatInterval) / beatInterval;
      let y = 0;
      // P wave
      if (beatProgress > 0.1 && beatProgress < 0.2) {
         y += Math.sin((beatProgress - 0.1) * 10 * Math.PI) * 0.15;
      }
      // QRS
      if (beatProgress > 0.3 && beatProgress < 0.35) {
         const qrsProg = (beatProgress - 0.3) / 0.05;
         if (qrsProg < 0.2) y -= qrsProg * 5 * 0.1; // Q
         else if (qrsProg < 0.5) y += (qrsProg - 0.2) * 3.33 * 0.8; // R
         else y -= (1 - qrsProg) * 2 * 0.2; // S
      }
      // T wave
      if (beatProgress > 0.5 && beatProgress < 0.7) {
         y += Math.sin((beatProgress - 0.5) * 5 * Math.PI) * 0.25;
      }
      return y;
    };

    const getECGAFib = (t: number) => {
      // Irregularly irregular beats. Use a noise-based interval variation for demonstration
      const noise = Math.sin(t * 0.01) * 200;
      const beatInterval = 600 + noise; // Faster and shifting
      const beatProgress = (t % beatInterval) / beatInterval;
      
      let y = (Math.random() - 0.5) * 0.05; // fine baseline fibrillary waves
      
      // QRS only, no P
      if (beatProgress > 0.1 && beatProgress < 0.15) {
         const qrsProg = (beatProgress - 0.1) / 0.05;
         if (qrsProg < 0.2) y -= qrsProg * 5 * 0.1;
         else if (qrsProg < 0.5) y += (qrsProg - 0.2) * 3.33 * 0.8;
         else y -= (1 - qrsProg) * 2 * 0.2;
      }
      // T wave blunted
      if (beatProgress > 0.3 && beatProgress < 0.5) {
         y += Math.sin((beatProgress - 0.3) * 5 * Math.PI) * 0.15;
      }
      return y;
    };

    const getECGVT = (t: number) => {
      const beatInterval = 330; // ~180 bpm
      const beatProgress = (t % beatInterval) / beatInterval;
      let y = 0;
      // Wide QRS
      if (beatProgress < 0.6) {
         y += Math.sin(beatProgress * Math.PI / 0.6) * 0.9;
      }
      // Shallow T
      if (beatProgress > 0.7 && beatProgress < 0.9) {
         y -= Math.sin((beatProgress - 0.7) * Math.PI / 0.2) * 0.2;
      }
      return y;
    };

    const getECGSVT = (t: number) => {
      // SVT: Very fast (300ms interval = 200 bpm), narrow QRS, usually no P wave visible
      const beatInterval = 300; 
      const beatProgress = (t % beatInterval) / beatInterval;
      let y = 0;
      // QRS
      if (beatProgress > 0.1 && beatProgress < 0.15) {
         const qrsProg = (beatProgress - 0.1) / 0.05;
         if (qrsProg < 0.2) y -= qrsProg * 5 * 0.1;
         else if (qrsProg < 0.5) y += (qrsProg - 0.2) * 3.33 * 0.8;
         else y -= (1 - qrsProg) * 2 * 0.2;
      }
      // T wave
      if (beatProgress > 0.3 && beatProgress < 0.5) {
         y += Math.sin((beatProgress - 0.3) * 5 * Math.PI) * 0.2;
      }
      return y;
    };

    const getECGAbnormal = (t: number) => {
      // Coarse Ventricular Fibrillation
      return Math.sin(t * 0.015) * 0.4 + Math.sin(t * 0.03) * 0.2 + Math.sin(t * 0.005) * 0.2 + (Math.random() - 0.5) * 0.1;
    };

    const getWaveY = (t: number) => {
      let val = 0;
      if (type === 'cvp_giant_v') val = getCvpGiantV(t);
      else if (type === 'cvp_cannon_a') val = getCvpCannonA(t);
      else if (type === 'jvp_normal') val = getJvpNormal(t);
      else if (type === 'jvp_absent_a') val = getJvpAbsentA(t);
      else if (type === 'arterial_paradoxus' || type === 'art_tamponade') val = getArterialParadoxus(t);
      else if (type === 'art_aortic_regurgitation') val = getArtAorticRegurg(t);
      else if (type === 'art_aortic_stenosis') val = getArtAorticStenosis(t);
      else if (type === 'ecg_abnormal') val = getECGAbnormal(t);
      else if (type === 'ecg_afib') val = getECGAFib(t);
      else if (type === 'ecg_vt') val = getECGVT(t);
      else if (type === 'ecg_svt') val = getECGSVT(t);
      else if (type === 'ecg_bradycardia') val = getECGNormal(t, 0.4); // 40% speed
      else if (type === 'flatline') return height / 2;
      else val = getECGNormal(t);
      
      // Map to canvas height (invert Y since canvas 0 is top)
      return height - (val * (height * 0.4) + height * 0.3); // leaving padding
    };

    const speed = 0.15; // pixels per ms
    const points: {x: number, y: number}[] = [];
    const trailLength = 2500; // ms to keep

    let lastTime = performance.now();
    
    // Initialize points to fill screen
    const startTime = lastTime - (width / speed);
    for (let i = startTime; i < lastTime; i += 16) {
       points.push({ x: (i - startTime) * speed, y: getWaveY(i) });
    }

    const draw = (currentTime: number) => {
      const dt = currentTime - lastTime;
      time += dt;
      lastTime = currentTime;

      // Add new point
      points.push({ x: width, y: getWaveY(currentTime) });

      // Shift points
      for (let i = 0; i < points.length; i++) {
         points[i].x -= dt * speed;
      }

      // Remove off-screen points
      while (points.length > 0 && points[0].x < 0) {
         points.shift();
      }

      // Clear canvas
      ctx.clearRect(0, 0, width, height);
      
      // Draw grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < width; i += 20) {
        ctx.moveTo(i, 0); ctx.lineTo(i, height);
      }
      for (let i = 0; i < height; i += 20) {
        ctx.moveTo(0, i); ctx.lineTo(width, i);
      }
      ctx.stroke();

      // Draw wave
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      
      for (let i = 0; i < points.length; i++) {
         if (i === 0) ctx.moveTo(points[i].x, points[i].y);
         else ctx.lineTo(points[i].x, points[i].y);
      }
      ctx.stroke();

      // Draw glow
      ctx.shadowBlur = 10;
      ctx.shadowColor = color;
      ctx.stroke();
      ctx.shadowBlur = 0;

      animationId = requestAnimationFrame(draw);
    };

    animationId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animationId);
      observer.disconnect();
    };
  }, [type, color]);

  return (
    <canvas 
      ref={canvasRef} 
      className={cn("w-full h-full block bg-black", className)}
    />
  );
}
