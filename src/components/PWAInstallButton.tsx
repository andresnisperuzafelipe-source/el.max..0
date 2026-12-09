import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { soundEngine } from '../utils/sound';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    soundEngine.playClick(true);
    if (isInstallable) {
      const ok = await install();
      if (!ok) {
        setGuideOpen(true);
      }
      return;
    }
    setGuideOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="flex min-h-[42px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-[#161324]/85 px-3.5 py-2 text-xs font-semibold text-zinc-100 transition-colors hover:border-cyan-400/50 hover:text-white focus-visible:outline-2 focus-visible:outline-cyan-400"
      >
        <Download className="h-3.5 w-3.5 shrink-0 text-cyan-400" aria-hidden="true" />
        <span>Instalar App Android</span>
      </button>

      {guideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Instalar GEMINi -VIP en tu dispositivo"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
        >
          <div className="w-full max-w-sm rounded-3xl border border-white/12 bg-[#14111F] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Smartphone className="h-5 w-5 text-cyan-400" aria-hidden="true" />
                <h3
                  className="text-base font-bold text-white"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Instalar GEMINi -VIP
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                aria-label="Cerrar instrucciones"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2 text-xs leading-relaxed text-zinc-300">
                <li>1. Abre esta página directamente en Safari (fuera de la vista previa).</li>
                <li>2. Toca el botón Compartir en la barra inferior.</li>
                <li>3. Selecciona Añadir a pantalla de inicio.</li>
              </ol>
            ) : (
              <div className="mt-4 space-y-3 text-xs leading-relaxed text-zinc-300">
                <p>
                  La app ya cuenta con manifiesto e iconos PWA listos para instalar o empaquetar:
                </p>
                <ol className="space-y-1.5 text-zinc-300">
                  <li>1. Abre la URL publicada directamente en Chrome de Android.</li>
                  <li>2. Toca el menú de Chrome (⋮) y elige Instalar aplicación.</li>
                  <li>
                    3. Para generar un archivo .apk descargable, publica la app e ingresa su URL en
                    pwabuilder.com o compílala con Capacitor en Android Studio.
                  </li>
                </ol>
              </div>
            )}

            <button
              type="button"
              onClick={() => setGuideOpen(false)}
              className="mt-5 min-h-[44px] w-full rounded-xl bg-[#7C3AED] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#6D28D9]"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
}
