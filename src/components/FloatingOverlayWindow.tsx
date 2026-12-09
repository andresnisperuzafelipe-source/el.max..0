import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, GripHorizontal, Minimize2, X } from 'lucide-react';
import { HudControlState } from '../types/geminiVip';
import { soundEngine } from '../utils/sound';
import geminiVipLogoImg from '../assets/gemini-vip-logo.png';

interface FloatingOverlayWindowProps {
  isOpen: boolean;
  controls: HudControlState;
  onToggleControl: (key: keyof HudControlState) => void;
  onClose: () => void;
}

interface DocumentPictureInPictureApi {
  requestWindow: (options?: { width?: number; height?: number }) => Promise<Window>;
}

declare global {
  interface Window {
    documentPictureInPicture?: DocumentPictureInPictureApi;
  }
}

const FLOATING_ITEMS: Array<{
  key: keyof HudControlState;
  label: string;
  group: 'esp' | 'aim';
}> = [
  { key: 'espOverlay', label: 'ACTIVAR ESP Overlay', group: 'esp' },
  { key: 'espLine', label: 'Mostrar Líneas (ESP Line)', group: 'esp' },
  { key: 'espBox', label: 'Mostrar Marcos (ESP Box)', group: 'esp' },
  { key: 'radar', label: 'RADAR', group: 'esp' },
  { key: 'espBoxTia', label: 'ESP BOX & TIA', group: 'esp' },
  { key: 'aimLock', label: 'AIM LOCK', group: 'aim' },
  { key: 'aimSilent', label: 'AIM SILENT', group: 'aim' },
  { key: 'aimLegit', label: 'AIM LEGIT', group: 'aim' },
  { key: 'aimMagnet', label: 'SEGUIMIENTO (AIM MAGNET)', group: 'aim' },
];

export function FloatingOverlayWindow({
  isOpen,
  controls,
  onToggleControl,
  onClose,
}: FloatingOverlayWindowProps) {
  const [minimized, setMinimized] = useState(false);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 16, y: 76 });
  const [pipNote, setPipNote] = useState<string | null>(null);
  const [pipActive, setPipActive] = useState(false);

  const dragRef = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  }>({
    dragging: false,
    startX: 0,
    startY: 0,
    origX: 16,
    origY: 76,
    moved: false,
  });

  const windowRef = useRef<HTMLDivElement | null>(null);
  const pipWindowRef = useRef<Window | null>(null);
  const pipVideoRef = useRef<HTMLVideoElement | null>(null);
  const pipCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const controlsRef = useRef(controls);
  controlsRef.current = controls;
  const onToggleRef = useRef(onToggleControl);
  onToggleRef.current = onToggleControl;

  // Keep position inside viewport on resize
  useEffect(() => {
    const clampPosition = () => {
      const elWidth = minimized ? 58 : Math.min(310, window.innerWidth - 24);
      const elHeight = minimized ? 58 : 420;
      setPosition((prev) => ({
        x: Math.max(12, Math.min(prev.x, window.innerWidth - elWidth - 12)),
        y: Math.max(12, Math.min(prev.y, window.innerHeight - elHeight - 12)),
      }));
    };
    window.addEventListener('resize', clampPosition);
    return () => window.removeEventListener('resize', clampPosition);
  }, [minimized]);

  // Sync Document PiP window contents when controls change
  useEffect(() => {
    const pipWin = pipWindowRef.current;
    if (!pipWin || pipWin.closed) return;

    FLOATING_ITEMS.forEach((item) => {
      const btn = pipWin.document.getElementById(`pip-btn-${item.key}`);
      const knob = pipWin.document.getElementById(`pip-knob-${item.key}`);
      const track = pipWin.document.getElementById(`pip-track-${item.key}`);
      const active = controls[item.key];
      if (btn) btn.setAttribute('aria-checked', String(active));
      if (track) {
        track.style.background = active
          ? 'linear-gradient(90deg, #06B6D4, #22D3EE)'
          : '#100E19';
      }
      if (knob) {
        knob.style.transform = active ? 'translateX(16px)' : 'translateX(0px)';
      }
    });
  }, [controls]);

  // Redraw fallback Video PiP canvas when controls change
  useEffect(() => {
    const canvas = pipCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0D0B16';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#22D3EE';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('GEMINi -VIP FLOTANTE', 16, 28);

    ctx.font = '12px sans-serif';
    FLOATING_ITEMS.forEach((item, index) => {
      const y = 56 + index * 28;
      const active = controls[item.key];
      ctx.fillStyle = active ? '#E2E8F0' : '#64748B';
      ctx.fillText(item.label, 16, y);

      ctx.fillStyle = active ? '#22D3EE' : '#1E293B';
      ctx.beginPath();
      ctx.roundRect(264, y - 12, 36, 18, 9);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(active ? 291 : 273, y - 3, 6, 0, Math.PI * 2);
      ctx.fill();
    });
  }, [controls, pipActive]);

  // Cleanup PiP on unmount
  useEffect(() => {
    return () => {
      if (pipWindowRef.current && !pipWindowRef.current.closed) {
        pipWindowRef.current.close();
      }
    };
  }, []);

  if (!isOpen) return null;

  const handlePointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: position.x,
      origY: position.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current.dragging) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
    }

    const elWidth = windowRef.current?.offsetWidth ?? (minimized ? 58 : 300);
    const elHeight = windowRef.current?.offsetHeight ?? (minimized ? 58 : 420);

    setPosition({
      x: Math.max(8, Math.min(dragRef.current.origX + dx, window.innerWidth - elWidth - 8)),
      y: Math.max(8, Math.min(dragRef.current.origY + dy, window.innerHeight - elHeight - 8)),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.dragging = false;
  };

  const handleLaunchExternalFloating = async () => {
    soundEngine.playClick(true);
    setPipNote(null);

    // 1. Try Document Picture-in-Picture (interactive OS-level floating window)
    if (window.documentPictureInPicture) {
      try {
        if (pipWindowRef.current && !pipWindowRef.current.closed) {
          pipWindowRef.current.focus();
          return;
        }
        const pipWin = await window.documentPictureInPicture.requestWindow({
          width: 310,
          height: 490,
        });
        pipWindowRef.current = pipWin;
        setPipActive(true);

        pipWin.document.body.style.margin = '0';
        pipWin.document.body.style.background = '#0E0C17';
        pipWin.document.body.style.color = '#F4F3F8';
        pipWin.document.body.style.fontFamily = 'system-ui, -apple-system, sans-serif';
        pipWin.document.body.style.padding = '14px';

        const header = pipWin.document.createElement('div');
        header.style.cssText =
          'display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,0.1);';
        header.innerHTML =
          '<strong style="font-size:15px;letter-spacing:0.04em;color:#E879F9;">GEMINi -VIP</strong><span style="font-size:11px;color:#22D3EE;">Flotante</span>';
        pipWin.document.body.appendChild(header);

        const list = pipWin.document.createElement('div');
        list.style.cssText = 'display:flex;flex-direction:column;gap:8px;';

        FLOATING_ITEMS.forEach((item) => {
          const active = controlsRef.current[item.key];
          const btn = pipWin.document.createElement('button');
          btn.id = `pip-btn-${item.key}`;
          btn.type = 'button';
          btn.setAttribute('role', 'switch');
          btn.setAttribute('aria-checked', String(active));
          btn.style.cssText =
            'display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,0.08);background:#1A1727;color:#F4F3F8;font-size:12px;font-weight:600;cursor:pointer;text-align:left;';

          const labelSpan = pipWin.document.createElement('span');
          labelSpan.textContent = item.label;

          const track = pipWin.document.createElement('span');
          track.id = `pip-track-${item.key}`;
          track.style.cssText = `position:relative;display:inline-flex;align-items:center;width:36px;height:20px;border-radius:999px;padding:2px;flex-shrink:0;transition:background 150ms;background:${
            active ? 'linear-gradient(90deg, #06B6D4, #22D3EE)' : '#100E19'
          };`;

          const knob = pipWin.document.createElement('span');
          knob.id = `pip-knob-${item.key}`;
          knob.style.cssText = `width:16px;height:16px;border-radius:999px;background:#FFFFFF;transition:transform 150ms;transform:translateX(${
            active ? '16px' : '0px'
          });`;

          track.appendChild(knob);
          btn.appendChild(labelSpan);
          btn.appendChild(track);

          btn.addEventListener('click', () => {
            onToggleRef.current(item.key);
          });

          list.appendChild(btn);
        });

        pipWin.document.body.appendChild(list);
        pipWin.addEventListener('pagehide', () => {
          pipWindowRef.current = null;
          setPipActive(false);
        });
        return;
      } catch {
        // Fallback to Canvas Video PiP if blocked by iframe or unsupported
      }
    }

    // 2. Fallback: Canvas Stream Picture-in-Picture (works on Android Chrome outside app)
    try {
      const canvas = pipCanvasRef.current;
      const video = pipVideoRef.current;
      if (canvas && video && 'requestPictureInPicture' in video) {
        const stream = canvas.captureStream(15);
        video.srcObject = stream;
        await video.play();
        await video.requestPictureInPicture();
        setPipActive(true);
        setPipNote('Mini ventana PiP activada fuera de la pestaña.');
        return;
      }
    } catch {
      // Blocked by iframe permissions policy or unsupported mobile browser
    }

    setPipNote(
      'Modo flotante activo dentro de la app. Los navegadores bloquean ventanas fuera del navegador por seguridad del sistema.'
    );
  };

  if (minimized) {
    return (
      <div
        ref={windowRef}
        style={{ transform: `translate3d(${position.x}px, ${position.y}px, 0)` }}
        className="fixed top-0 left-0 z-50 touch-none select-none"
      >
        <button
          type="button"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={() => {
            const wasDragged = dragRef.current.moved;
            handlePointerUp();
            if (!wasDragged) {
              soundEngine.playClick(true);
              setMinimized(false);
            }
          }}
          aria-label="Abrir ventana flotante GEMINi -VIP"
          className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-2 border-cyan-400 bg-[#12101E] shadow-[0_10px_30px_rgba(34,211,238,0.4)] transition-transform active:scale-95"
        >
          <img
            src={geminiVipLogoImg}
            alt="GEMINi -VIP"
            referrerPolicy="no-referrer"
            className="pointer-events-none h-full w-full scale-[1.06] object-cover object-center"
          />
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Hidden elements for Canvas Picture-in-Picture fallback */}
      <canvas ref={pipCanvasRef} width={320} height={315} className="hidden" />
      <video ref={pipVideoRef} muted playsInline className="hidden" />

      <div
        ref={windowRef}
        role="dialog"
        aria-label="Ventana flotante GEMINi -VIP"
        style={{ transform: `translate3d(${position.x}px, ${position.y}px, 0)` }}
        className="fixed top-0 left-0 z-50 w-[min(316px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-cyan-400/35 bg-[#12101D]/92 shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
      >
        {/* Draggable header */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="flex cursor-grab items-center justify-between gap-2 border-b border-white/10 bg-[#1A1629] px-3.5 py-2.5 touch-none select-none active:cursor-grabbing"
        >
          <div className="flex min-w-0 items-center gap-2">
            <GripHorizontal className="h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />
            <span
              className="truncate bg-gradient-to-r from-[#F0ABFC] to-[#22D3EE] bg-clip-text text-sm font-extrabold tracking-wide text-transparent"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              GEMINi -VIP
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                soundEngine.playClick(false);
                setMinimized(true);
              }}
              aria-label="Minimizar a burbuja flotante"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                soundEngine.playClick(false);
                onClose();
              }}
              aria-label="Cerrar ventana flotante"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-300 transition-colors hover:bg-rose-500/20 hover:text-rose-300"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable options list containing all 9 marked toggles */}
        <div className="max-h-[58vh] space-y-3 overflow-y-auto p-3">
          <div>
            <p className="mb-1.5 px-1 text-[11px] font-bold tracking-wide text-cyan-400">
              ESP Overlay
            </p>
            <div className="space-y-1.5">
              {FLOATING_ITEMS.filter((i) => i.group === 'esp').map((item) => {
                const checked = controls[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    onClick={() => onToggleControl(item.key)}
                    className="flex min-h-[42px] w-full items-center justify-between gap-2.5 rounded-xl bg-[#1D1A2B]/85 px-3 py-2 text-left transition-colors hover:bg-[#252138]"
                  >
                    <span className="text-xs font-semibold text-zinc-100">{item.label}</span>
                    <span
                      aria-hidden="true"
                      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                        checked
                          ? 'bg-gradient-to-r from-[#06B6D4] to-[#22D3EE]'
                          : 'border border-white/10 bg-[#100E19]'
                      }`}
                    >
                      <span
                        className={`h-4 w-4 rounded-full bg-white transition-transform ${
                          checked ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-1.5 px-1 text-[11px] font-bold tracking-wide text-cyan-400">
              Aim Antiban Overlay
            </p>
            <div className="space-y-1.5">
              {FLOATING_ITEMS.filter((i) => i.group === 'aim').map((item) => {
                const checked = controls[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    onClick={() => onToggleControl(item.key)}
                    className="flex min-h-[42px] w-full items-center justify-between gap-2.5 rounded-xl bg-[#1D1A2B]/85 px-3 py-2 text-left transition-colors hover:bg-[#252138]"
                  >
                    <span className="text-xs font-semibold text-zinc-100">{item.label}</span>
                    <span
                      aria-hidden="true"
                      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                        checked
                          ? 'bg-gradient-to-r from-[#06B6D4] to-[#22D3EE]'
                          : 'border border-white/10 bg-[#100E19]'
                      }`}
                    >
                      <span
                        className={`h-4 w-4 rounded-full bg-white transition-transform ${
                          checked ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* External Floating Window (PiP) Action */}
        <div className="border-t border-white/10 bg-[#14111F] p-3">
          <button
            type="button"
            onClick={handleLaunchExternalFloating}
            className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0EA5E9] to-[#7C3AED] px-3 py-2 text-xs font-bold text-white transition-all hover:brightness-110"
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">
              {pipActive ? 'Ventana Externa Activa' : 'Fijar al Salir (PiP)'}
            </span>
          </button>

          {pipNote && (
            <p className="mt-2 text-center text-[11px] leading-snug text-zinc-300">{pipNote}</p>
          )}
        </div>
      </div>
    </>
  );
}
