import { useEffect, useState } from 'react';
import { Eye, KeyRound, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { LoginScreen } from './components/LoginScreen';
import { ControlPanel } from './components/ControlPanel';
import { HudPreviewCanvas } from './components/HudPreviewCanvas';
import { WhiteParticlesBackground } from './components/WhiteParticlesBackground';
import { FloatingOverlayWindow } from './components/FloatingOverlayWindow';
import { PWAInstallButton } from './components/PWAInstallButton';
import {
  ActiveScreen,
  CalibrationSettings,
  HudControlState,
  MobileTab,
} from './types/geminiVip';
import { soundEngine } from './utils/sound';
import { isValidVipKey } from './utils/validKeys';

const STORAGE_KEY_CONTROLS = 'gemini_vip_controls_v1';
const STORAGE_KEY_LICENSE = 'gemini_vip_license_v1';

const DEFAULT_CONTROLS: HudControlState = {
  espOverlay: false,
  espLine: true,
  espBox: true,
  radar: false,
  espBoxTia: false,
  aimLock: false,
  aimSilent: false,
  aimLegit: false,
  aimMagnet: false,
};

const DEFAULT_CALIBRATION: CalibrationSettings = {
  fovRadius: 72,
  overlayOpacity: 90,
  lineThickness: 1.5,
};

export default function App() {
  const [savedKey, setSavedKey] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_LICENSE) ?? '';
    } catch {
      return '';
    }
  });

  const [screen, setScreen] = useState<ActiveScreen>(() => {
    try {
      const existing = localStorage.getItem(STORAGE_KEY_LICENSE);
      return existing && isValidVipKey(existing) ? 'panel' : 'login';
    } catch {
      return 'login';
    }
  });

  const [mobileTab, setMobileTab] = useState<MobileTab>('controls');

  const [controls, setControls] = useState<HudControlState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_CONTROLS);
      if (raw) {
        return { ...DEFAULT_CONTROLS, ...JSON.parse(raw) };
      }
    } catch {
      // ignore invalid storage
    }
    return DEFAULT_CONTROLS;
  });

  const [calibration, setCalibration] = useState<CalibrationSettings>(DEFAULT_CALIBRATION);
  const [ambientAudio, setAmbientAudio] = useState(false);
  const [floatingOpen, setFloatingOpen] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [noticeBanner, setNoticeBanner] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CONTROLS, JSON.stringify(controls));
    } catch {
      // ignore storage errors
    }
  }, [controls]);

  useEffect(() => {
    return () => {
      soundEngine.toggleAmbient(false);
    };
  }, []);

  const handleUnlock = (key: string) => {
    setSavedKey(key);
    try {
      localStorage.setItem(STORAGE_KEY_LICENSE, key);
    } catch {
      // ignore storage errors
    }
    setScreen('panel');
  };

  const handleLockSession = () => {
    setScreen('login');
  };

  const handleToggleControl = (key: keyof HudControlState) => {
    setControls((prev) => {
      const nextVal = !prev[key];
      soundEngine.playClick(nextVal);
      return { ...prev, [key]: nextVal };
    });
  };

  const handleToggleAudio = () => {
    setAmbientAudio((prev) => {
      const next = !prev;
      soundEngine.toggleAmbient(next);
      return next;
    });
  };

  const handleGrantPermission = () => {
    setPermissionGranted(true);
    setFloatingOpen(true);
    setControls((prev) => ({ ...prev, espOverlay: true }));
    setNoticeBanner('Ventana flotante y superposición GEMINi -VIP activadas.');
    setTimeout(() => setNoticeBanner(null), 3500);
  };

  const handleApplyPreset = (preset: 'legit' | 'balanced' | 'full') => {
    if (preset === 'legit') {
      setControls({
        espOverlay: true,
        espLine: false,
        espBox: true,
        radar: true,
        espBoxTia: false,
        aimLock: false,
        aimSilent: false,
        aimLegit: true,
        aimMagnet: false,
      });
      setCalibration({ fovRadius: 56, overlayOpacity: 80, lineThickness: 1.5 });
      return;
    }

    if (preset === 'balanced') {
      setControls({
        espOverlay: true,
        espLine: true,
        espBox: true,
        radar: true,
        espBoxTia: false,
        aimLock: false,
        aimSilent: false,
        aimLegit: true,
        aimMagnet: true,
      });
      setCalibration({ fovRadius: 76, overlayOpacity: 90, lineThickness: 1.5 });
      return;
    }

    setControls({
      espOverlay: true,
      espLine: true,
      espBox: true,
      radar: true,
      espBoxTia: true,
      aimLock: true,
      aimSilent: true,
      aimLegit: false,
      aimMagnet: true,
    });
    setCalibration({ fovRadius: 105, overlayOpacity: 100, lineThickness: 2 });
  };

  const handleReset = () => {
    setControls(DEFAULT_CONTROLS);
    setCalibration(DEFAULT_CALIBRATION);
    setPermissionGranted(false);
  };

  return (
    <div className="relative min-h-screen bg-[#0B0C14] text-zinc-100 selection:bg-purple-500/30 selection:text-white">
      {/* Subtle radial atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top_left,rgba(124,58,237,0.1),transparent_48%),radial-gradient(ellipse_at_bottom_right,rgba(225,29,72,0.07),transparent_48%)]"
      />

      {/* Animated white particles background */}
      <WhiteParticlesBackground />

      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-4 flex justify-end">
          <PWAInstallButton />
        </div>

        {screen === 'login' ? (
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="mx-auto w-full max-w-[440px] lg:col-span-6 lg:max-w-none">
              <LoginScreen savedKey={savedKey} onUnlock={handleUnlock} />
            </div>

            <aside className="hidden lg:col-span-6 lg:block">
              <div className="rounded-3xl border border-white/[0.1] bg-[#110F1A]/50 p-8">
                <p className="text-xs font-semibold tracking-[0.16em] text-[#F43F5E]">
                  SUITE VISUAL GEMINi -VIP
                </p>
                <h2
                  className="mt-3 text-3xl font-bold leading-tight text-white text-balance"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Acceso y control unificado en una interfaz renovada.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  Ingresa tu clave personal o genera una Key de acceso rápido para abrir el panel
                  de configuración GEMINi -VIP y probar cada módulo en el simulador en tiempo real.
                </p>

                <div className="mt-7 space-y-4 border-t border-white/[0.07] pt-6">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/12 text-rose-400">
                      <KeyRound className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">Validación de Key Instantánea</h3>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        Pega tu clave con un toque o genera una nueva Key GEMINi -VIP al instante.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/12 text-cyan-400">
                      <Eye className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">Previsualización ESP & Radar</h3>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        Cada interruptor de línea, marco, radar y retículo actualiza el lienzo en vivo.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-500/12 text-purple-400">
                      <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">Perfiles Guardados</h3>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        Tus ajustes de superposición se conservan automáticamente en el dispositivo.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        ) : (
          <div className="w-full space-y-5">
            {/* Feedback banner when permission granted */}
            {noticeBanner && (
              <div
                role="status"
                className="flex items-center justify-between gap-3 rounded-2xl border border-cyan-400/30 bg-cyan-500/10 px-4 py-3 text-xs font-medium text-cyan-200 sm:text-sm"
              >
                <span>{noticeBanner}</span>
                <button
                  type="button"
                  onClick={() => setNoticeBanner(null)}
                  className="shrink-0 text-xs font-semibold text-cyan-300 hover:text-white"
                >
                  Cerrar
                </button>
              </div>
            )}

            {/* Mobile switcher between Panel & Live Preview */}
            <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/[0.1] bg-[#13101D]/65 p-1.5 lg:hidden">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick(true);
                  setMobileTab('controls');
                }}
                className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3 text-xs font-semibold transition-colors ${
                  mobileTab === 'controls'
                    ? 'bg-[#252038] text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span className="whitespace-nowrap">Panel GEMINi -VIP</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick(true);
                  setMobileTab('preview');
                }}
                className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3 text-xs font-semibold transition-colors ${
                  mobileTab === 'preview'
                    ? 'bg-[#252038] text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                <span className="whitespace-nowrap">Vista Previa HUD</span>
              </button>
            </div>

            {/* Responsive 2-column desktop workspace */}
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              <div
                className={`lg:col-span-5 ${
                  mobileTab === 'controls' ? 'block' : 'hidden lg:block'
                }`}
              >
                <ControlPanel
                  controls={controls}
                  onToggleControl={handleToggleControl}
                  ambientAudio={ambientAudio}
                  onToggleAudio={handleToggleAudio}
                  floatingOpen={floatingOpen}
                  onToggleFloating={() => setFloatingOpen((prev) => !prev)}
                  permissionGranted={permissionGranted}
                  onGrantPermission={handleGrantPermission}
                  onLockSession={handleLockSession}
                />
              </div>

              <div
                className={`lg:col-span-7 ${
                  mobileTab === 'preview' ? 'block' : 'hidden lg:block'
                }`}
              >
                <HudPreviewCanvas
                  controls={controls}
                  calibration={calibration}
                  onCalibrationChange={setCalibration}
                  onApplyPreset={handleApplyPreset}
                  onReset={handleReset}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      <FloatingOverlayWindow
        isOpen={screen === 'panel' && floatingOpen}
        controls={controls}
        onToggleControl={handleToggleControl}
        onClose={() => setFloatingOpen(false)}
      />
    </div>
  );
}
