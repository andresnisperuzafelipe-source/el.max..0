import React, { useEffect, useRef } from 'react';
import { Crosshair, RotateCcw } from 'lucide-react';
import { CalibrationSettings, HudControlState } from '../types/geminiVip';
import { soundEngine } from '../utils/sound';

interface HudPreviewCanvasProps {
  controls: HudControlState;
  calibration: CalibrationSettings;
  onCalibrationChange: (next: CalibrationSettings) => void;
  onApplyPreset: (preset: 'legit' | 'balanced' | 'full') => void;
  onReset: () => void;
}

interface SimTarget {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  label: string;
}

export function HudPreviewCanvas({
  controls,
  calibration,
  onCalibrationChange,
  onApplyPreset,
  onReset,
}: HudPreviewCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0.5,
    y: 0.5,
    active: false,
  });

  const controlsRef = useRef(controls);
  controlsRef.current = controls;

  const calibrationRef = useRef(calibration);
  calibrationRef.current = calibration;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const targets: SimTarget[] = [
      { id: 1, x: 0.24, y: 0.42, vx: 0.0014, vy: 0.0005, w: 34, h: 64, label: 'OBJ-01' },
      { id: 2, x: 0.54, y: 0.34, vx: -0.0011, vy: 0.0008, w: 32, h: 60, label: 'OBJ-02' },
      { id: 3, x: 0.76, y: 0.56, vx: -0.0015, vy: -0.0007, w: 36, h: 68, label: 'OBJ-03' },
    ];

    let animationId = 0;
    let sweepAngle = 0;

    const render = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(300, Math.floor(rect.width));
      const height = Math.max(240, Math.floor(rect.height));

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Background
      ctx.fillStyle = '#0C0A14';
      ctx.fillRect(0, 0, width, height);

      // Subtle tactical grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      const gridStep = 36;
      for (let gx = 0; gx < width; gx += gridStep) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = 0; gy < height; gy += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      // Move targets smoothly
      for (const t of targets) {
        t.x += t.vx;
        t.y += t.vy;
        if (t.x < 0.14 || t.x > 0.86) t.vx *= -1;
        if (t.y < 0.22 || t.y > 0.78) t.vy *= -1;
      }

      const activeControls = controlsRef.current;
      const cal = calibrationRef.current;
      const alpha = cal.overlayOpacity / 100;
      const showVisualEsp = activeControls.espOverlay;

      // Reticle coordinates
      let rx = (pointerRef.current.active ? pointerRef.current.x : 0.5) * width;
      let ry = (pointerRef.current.active ? pointerRef.current.y : 0.5) * height;

      // Find nearest target inside FOV for Aim simulation
      const fovPx = cal.fovRadius;
      let nearestTarget: { tx: number; ty: number; dist: number } | null = null;
      for (const t of targets) {
        const tx = t.x * width;
        const ty = t.y * height - t.h * 0.22;
        const dist = Math.hypot(tx - rx, ty - ry);
        if (dist <= fovPx && (!nearestTarget || dist < nearestTarget.dist)) {
          nearestTarget = { tx, ty, dist };
        }
      }

      const hasAimActive =
        activeControls.aimLock ||
        activeControls.aimSilent ||
        activeControls.aimLegit ||
        activeControls.aimMagnet;

      if (hasAimActive && nearestTarget) {
        const pull = activeControls.aimLock
          ? 0.72
          : activeControls.aimMagnet
            ? 0.45
            : activeControls.aimLegit
              ? 0.24
              : 0.12;
        rx += (nearestTarget.tx - rx) * pull;
        ry += (nearestTarget.ty - ry) * pull;
      }

      // Draw targets silhouettes
      for (const t of targets) {
        const px = t.x * width;
        const py = t.y * height;

        // Silhouette body
        ctx.fillStyle = 'rgba(148, 163, 184, 0.18)';
        ctx.beginPath();
        ctx.arc(px, py - t.h * 0.34, t.w * 0.26, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.roundRect(px - t.w * 0.34, py - t.h * 0.16, t.w * 0.68, t.h * 0.58, 6);
        ctx.fill();

        // ESP Line
        if ((showVisualEsp && activeControls.espLine) || (!showVisualEsp && activeControls.espLine)) {
          ctx.save();
          ctx.globalAlpha = showVisualEsp ? alpha : alpha * 0.35;
          ctx.strokeStyle = '#22D3EE';
          ctx.lineWidth = cal.lineThickness;
          ctx.beginPath();
          ctx.moveTo(width / 2, 16);
          ctx.lineTo(px, py - t.h * 0.5);
          ctx.stroke();
          ctx.restore();
        }

        // ESP Box & Corner Brackets
        if (activeControls.espBox || activeControls.espBoxTia) {
          ctx.save();
          ctx.globalAlpha = showVisualEsp ? alpha : alpha * 0.35;
          const bx = px - t.w * 0.55;
          const by = py - t.h * 0.56;
          const bw = t.w * 1.1;
          const bh = t.h * 1.1;

          if (activeControls.espBox) {
            ctx.strokeStyle = '#22D3EE';
            ctx.lineWidth = cal.lineThickness;
            ctx.strokeRect(bx, by, bw, bh);
          }

          if (activeControls.espBoxTia) {
            ctx.strokeStyle = '#C084FC';
            ctx.lineWidth = Math.max(1.5, cal.lineThickness);
            const c = 8;
            // Corner accents
            ctx.beginPath();
            ctx.moveTo(bx, by + c);
            ctx.lineTo(bx, by);
            ctx.lineTo(bx + c, by);
            ctx.moveTo(bx + bw - c, by);
            ctx.lineTo(bx + bw, by);
            ctx.lineTo(bx + bw, by + c);
            ctx.moveTo(bx, by + bh - c);
            ctx.lineTo(bx, by + bh);
            ctx.lineTo(bx + c, by + bh);
            ctx.moveTo(bx + bw - c, by + bh);
            ctx.lineTo(bx + bw, by + bh);
            ctx.lineTo(bx + bw, by + bh - c);
            ctx.stroke();

            // Ray tracer dot
            ctx.fillStyle = '#F43F5E';
            ctx.beginPath();
            ctx.arc(px, py - t.h * 0.34, 3, 0, Math.PI * 2);
            ctx.fill();
          }

          // Label
          ctx.font = '500 10px "JetBrains Mono", monospace';
          ctx.fillStyle = '#E2E8F0';
          ctx.fillText(t.label, bx, by - 6);
          ctx.restore();
        }
      }

      // Silent Aim trajectory line
      if (activeControls.aimSilent && nearestTarget) {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.75)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(nearestTarget.tx, nearestTarget.ty);
        ctx.stroke();
        ctx.restore();
      }

      // Aim FOV & Reticle
      ctx.save();
      ctx.strokeStyle = hasAimActive ? 'rgba(192, 132, 252, 0.55)' : 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(rx, ry, fovPx, 0, Math.PI * 2);
      ctx.stroke();

      // Center crosshair
      ctx.strokeStyle = hasAimActive ? '#22D3EE' : '#E2E8F0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(rx - 9, ry);
      ctx.lineTo(rx - 3, ry);
      ctx.moveTo(rx + 3, ry);
      ctx.lineTo(rx + 9, ry);
      ctx.moveTo(rx, ry - 9);
      ctx.lineTo(rx, ry - 3);
      ctx.moveTo(rx, ry + 3);
      ctx.lineTo(rx, ry + 9);
      ctx.stroke();
      ctx.restore();

      // Mini Radar in top-right when enabled
      if (activeControls.radar) {
        const radarR = 44;
        const rcx = width - radarR - 16;
        const rcy = radarR + 16;
        sweepAngle = (sweepAngle + 0.025) % (Math.PI * 2);

        ctx.save();
        ctx.fillStyle = 'rgba(14, 12, 24, 0.85)';
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(rcx, rcy, radarR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = 'rgba(34, 211, 238, 0.16)';
        ctx.beginPath();
        ctx.arc(rcx, rcy, radarR * 0.55, 0, Math.PI * 2);
        ctx.stroke();

        // Sweep line
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.6)';
        ctx.beginPath();
        ctx.moveTo(rcx, rcy);
        ctx.lineTo(
          rcx + Math.cos(sweepAngle) * radarR,
          rcy + Math.sin(sweepAngle) * radarR
        );
        ctx.stroke();

        // Blips
        for (const t of targets) {
          const bx = rcx + (t.x - 0.5) * radarR * 1.6;
          const by = rcy + (t.y - 0.5) * radarR * 1.6;
          ctx.fillStyle = '#F43F5E';
          ctx.beginPath();
          ctx.arc(bx, by, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      ctx.restore();
      animationId = requestAnimationFrame(render);
    };

    animationId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationId);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0.05, Math.min(0.95, (e.clientY - rect.top) / rect.height)),
      active: true,
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  return (
    <div className="flex h-full flex-col rounded-3xl border border-white/[0.1] bg-[#14111F]/55 p-5 shadow-[0_24px_64px_rgba(0,0,0,0.6)] sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Crosshair className="h-4 w-4 text-cyan-400" aria-hidden="true" />
            <h2
              className="text-base font-bold text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Simulador Visual GEMINi -VIP
            </h2>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            Mueve el cursor o dedo sobre el lienzo para probar los interruptores en tiempo real.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick(false);
            onReset();
          }}
          className="flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/10 bg-[#1C182A] px-3 text-xs font-medium text-zinc-300 transition-colors hover:border-white/20 hover:text-white focus-visible:outline-2 focus-visible:outline-cyan-400"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Restablecer</span>
        </button>
      </div>

      {/* Live Canvas */}
      <div className="relative mt-4 overflow-hidden rounded-2xl border border-white/10 bg-[#0C0A14]">
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="block h-[280px] w-full touch-none sm:h-[340px] lg:h-[390px]"
          aria-label="Previsualización interactiva de overlay GEMINi -VIP"
        />
      </div>

      {/* Presets */}
      <div className="mt-5">
        <span className="text-xs font-medium text-zinc-400">Perfiles rápidos</span>
        <div className="mt-2 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick(true);
              onApplyPreset('legit');
            }}
            className="min-h-[44px] whitespace-nowrap rounded-xl border border-white/10 bg-[#1B1829] px-3 text-xs font-semibold text-zinc-200 transition-colors hover:border-cyan-400/50 hover:text-white focus-visible:outline-2 focus-visible:outline-cyan-400"
          >
            Perfil Legit
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick(true);
              onApplyPreset('balanced');
            }}
            className="min-h-[44px] whitespace-nowrap rounded-xl border border-white/10 bg-[#1B1829] px-3 text-xs font-semibold text-zinc-200 transition-colors hover:border-purple-400/50 hover:text-white focus-visible:outline-2 focus-visible:outline-purple-400"
          >
            Equilibrado
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick(true);
              onApplyPreset('full');
            }}
            className="min-h-[44px] whitespace-nowrap rounded-xl border border-white/10 bg-[#1B1829] px-3 text-xs font-semibold text-zinc-200 transition-colors hover:border-rose-400/50 hover:text-white focus-visible:outline-2 focus-visible:outline-rose-400"
          >
            Visual Completo
          </button>
        </div>
      </div>

      {/* Calibration Sliders */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block rounded-2xl bg-[#1A1727] p-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-zinc-300">Radio FOV</span>
            <span className="font-mono font-semibold tabular-nums text-cyan-300">
              {calibration.fovRadius} px
            </span>
          </div>
          <input
            type="range"
            min={35}
            max={130}
            value={calibration.fovRadius}
            onChange={(e) =>
              onCalibrationChange({
                ...calibration,
                fovRadius: Number(e.target.value),
              })
            }
            className="mt-3 h-2 w-full cursor-pointer accent-cyan-400"
          />
        </label>

        <label className="block rounded-2xl bg-[#1A1727] p-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-zinc-300">Opacidad Overlay</span>
            <span className="font-mono font-semibold tabular-nums text-purple-300">
              {calibration.overlayOpacity}%
            </span>
          </div>
          <input
            type="range"
            min={25}
            max={100}
            value={calibration.overlayOpacity}
            onChange={(e) =>
              onCalibrationChange({
                ...calibration,
                overlayOpacity: Number(e.target.value),
              })
            }
            className="mt-3 h-2 w-full cursor-pointer accent-purple-400"
          />
        </label>
      </div>
    </div>
  );
}
