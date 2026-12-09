import { Lock, Music2, VolumeX, CheckCircle2, PictureInPicture2 } from 'lucide-react';
import { GeminiVipLogo } from './GeminiVipLogo';
import { HudControlState } from '../types/geminiVip';
import { soundEngine } from '../utils/sound';

interface ControlPanelProps {
  controls: HudControlState;
  onToggleControl: (key: keyof HudControlState) => void;
  ambientAudio: boolean;
  onToggleAudio: () => void;
  floatingOpen: boolean;
  onToggleFloating: () => void;
  permissionGranted: boolean;
  onGrantPermission: () => void;
  onLockSession: () => void;
}

interface SwitchRowProps {
  id: string;
  label: string;
  checked: boolean;
  onToggle: () => void;
}

function SwitchRow({ id, label, checked, onToggle }: SwitchRowProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className="flex min-h-[56px] w-full items-center justify-between gap-4 rounded-2xl bg-[#1D1A2B]/70 px-4 py-3 text-left transition-colors duration-150 hover:bg-[#242036]/85 active:scale-[0.995] focus-visible:outline-2 focus-visible:outline-cyan-400"
    >
      <span className="text-sm font-semibold tracking-[0.01em] text-zinc-100">
        {label}
      </span>

      <span
        aria-hidden="true"
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors duration-200 ${
          checked
            ? 'bg-gradient-to-r from-[#06B6D4] to-[#22D3EE] shadow-[0_0_14px_rgba(34,211,238,0.45)]'
            : 'bg-[#100E19] border border-white/10'
        }`}
      >
        <span
          className={`h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </span>
    </button>
  );
}

export function ControlPanel({
  controls,
  onToggleControl,
  ambientAudio,
  onToggleAudio,
  floatingOpen,
  onToggleFloating,
  permissionGranted,
  onGrantPermission,
  onLockSession,
}: ControlPanelProps) {
  const activeCount = Object.values(controls).filter(Boolean).length;

  return (
    <div className="w-full">
      {/* Top Panel Header matching Screenshot 2 */}
      <div className="mb-4 flex items-center justify-between gap-3 px-1">
        <div className="flex min-w-0 items-center gap-3">
          <GeminiVipLogo variant="monogram" />
          <div className="min-w-0">
            <h1
              className="truncate bg-gradient-to-r from-[#F0ABFC] via-[#C084FC] to-[#A855F7] bg-clip-text text-xl font-extrabold tracking-[0.04em] text-transparent sm:text-2xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              GEMINi -VIP
            </h1>
            <p className="truncate text-xs font-medium text-zinc-400">
              Dev · GEMINi -VIP <span className="text-zinc-600">·</span>{' '}
              <span className={controls.espOverlay ? 'text-cyan-300' : 'text-zinc-400'}>
                {controls.espOverlay ? 'Overlay Activo' : `${activeCount} activos`}
              </span>
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick(!floatingOpen);
              onToggleFloating();
            }}
            aria-label={floatingOpen ? 'Ocultar ventana flotante' : 'Abrir ventana flotante'}
            title={floatingOpen ? 'Ocultar ventana flotante' : 'Ventana flotante'}
            className={`flex h-11 w-11 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-cyan-400 ${
              floatingOpen
                ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-300'
                : 'border-white/10 bg-[#181524] text-zinc-300 hover:border-white/25 hover:text-white'
            }`}
          >
            <PictureInPicture2 className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick(!ambientAudio);
              onToggleAudio();
            }}
            aria-label={ambientAudio ? 'Silenciar audio ambiental' : 'Activar audio ambiental'}
            title={ambientAudio ? 'Silenciar audio' : 'Activar audio'}
            className={`flex h-11 w-11 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-cyan-400 ${
              ambientAudio
                ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-300'
                : 'border-white/10 bg-[#181524] text-zinc-300 hover:border-white/25 hover:text-white'
            }`}
          >
            {ambientAudio ? (
              <Music2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick(false);
              onLockSession();
            }}
            aria-label="Volver a pantalla de acceso con Key"
            title="Pantalla de Key"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[#181524] text-zinc-300 transition-colors hover:border-rose-400/40 hover:text-rose-300 focus-visible:outline-2 focus-visible:outline-rose-400"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Main Container matching Screenshot 2 */}
      <div className="rounded-3xl border border-white/[0.1] bg-[#14111F]/50 p-5 shadow-[0_24px_64px_rgba(0,0,0,0.6)] sm:p-6">
        {/* Section 1: ESP Overlay */}
        <section aria-labelledby="esp-section-heading">
          <h2
            id="esp-section-heading"
            className="text-base font-bold tracking-tight text-[#22D3EE]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Configuración ESP Overlay (Red UDP)
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-zinc-400">
            Captura automática en tiempo real para visualizar líneas y marcos sin desfase.
          </p>

          <div className="mt-4 space-y-2.5">
            <SwitchRow
              id="toggle-esp-overlay"
              label="ACTIVAR ESP Overlay"
              checked={controls.espOverlay}
              onToggle={() => onToggleControl('espOverlay')}
            />
            <SwitchRow
              id="toggle-esp-line"
              label="Mostrar Líneas (ESP Line)"
              checked={controls.espLine}
              onToggle={() => onToggleControl('espLine')}
            />
            <SwitchRow
              id="toggle-esp-box"
              label="Mostrar Marcos (ESP Box)"
              checked={controls.espBox}
              onToggle={() => onToggleControl('espBox')}
            />
            <SwitchRow
              id="toggle-radar"
              label="RADAR"
              checked={controls.radar}
              onToggle={() => onToggleControl('radar')}
            />
            <SwitchRow
              id="toggle-esp-box-tia"
              label="ESP BOX & TIA"
              checked={controls.espBoxTia}
              onToggle={() => onToggleControl('espBoxTia')}
            />
          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-zinc-400">
            Marcos + trazadores ESP · Activa la superposición visual en el lienzo de prueba.
          </p>
        </section>

        {/* Section 2: Aim Antiban Overlay */}
        <section aria-labelledby="aim-section-heading" className="mt-7">
          <h2
            id="aim-section-heading"
            className="text-base font-bold tracking-tight text-[#22D3EE]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Aim Antiban Overlay
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-zinc-400">
            Ajusta el perfil de asistencia y respuesta del retículo en el simulador GEMINi -VIP.
          </p>

          <div className="mt-4 space-y-2.5">
            <SwitchRow
              id="toggle-aim-lock"
              label="AIM LOCK"
              checked={controls.aimLock}
              onToggle={() => onToggleControl('aimLock')}
            />
            <SwitchRow
              id="toggle-aim-silent"
              label="AIM SILENT"
              checked={controls.aimSilent}
              onToggle={() => onToggleControl('aimSilent')}
            />
            <SwitchRow
              id="toggle-aim-legit"
              label="AIM LEGIT"
              checked={controls.aimLegit}
              onToggle={() => onToggleControl('aimLegit')}
            />
            <SwitchRow
              id="toggle-aim-magnet"
              label="SEGUIMIENTO (AIM MAGNET)"
              checked={controls.aimMagnet}
              onToggle={() => onToggleControl('aimMagnet')}
            />
          </div>
        </section>

        {/* Bottom Gradient CTA matching Screenshot 2 */}
        <div className="mt-6">
          <button
            type="button"
            onClick={() => {
              soundEngine.playUnlock();
              onGrantPermission();
            }}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0EA5E9] via-[#3B82F6] to-[#7C3AED] px-5 py-3 text-sm font-bold tracking-[0.06em] text-white shadow-[0_10px_28px_rgba(59,130,246,0.3)] transition-all hover:brightness-110 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            {permissionGranted ? (
              <>
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">PERMISO GEMINi -VIP CONCEDIDO</span>
              </>
            ) : (
              <span className="whitespace-nowrap">CONCEDER PERMISO OVERLAY</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
