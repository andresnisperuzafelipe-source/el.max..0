import React, { useState } from 'react';
import { Hexagon, KeyRound, Play, Smartphone, Check, AlertCircle } from 'lucide-react';
import { GeminiVipLogo } from './GeminiVipLogo';
import { soundEngine } from '../utils/sound';
import { isValidVipKey } from '../utils/validKeys';

interface LoginScreenProps {
  savedKey: string;
  onUnlock: (key: string) => void;
}

export function LoginScreen({ savedKey, onUnlock }: LoginScreenProps) {
  const [keyInput, setKeyInput] = useState(savedKey);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'warning' | 'error' | 'success';
    text: string;
  } | null>(null);

  const handlePaste = async () => {
    soundEngine.playClick(true);
    try {
      const clipboardText = await navigator.clipboard.readText();
      if (clipboardText && clipboardText.trim().length > 0) {
        setKeyInput(clipboardText.trim());
        setStatusMessage({
          type: 'success',
          text: 'Key pegada desde el portapapeles. Lista para iniciar.',
        });
        return;
      }
    } catch {
      // Clipboard API blocked in iframe/browser
    }
    soundEngine.playClick(false);
    setStatusMessage({
      type: 'warning',
      text: 'Copia tu Key primero o ingrésala manualmente en el campo.',
    });
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = keyInput.trim();
    if (!isValidVipKey(cleaned)) {
      soundEngine.playClick(false);
      setStatusMessage({
        type: 'error',
        text: 'Key inválida. Ingresa una contraseña GEMINi -VIP autorizada.',
      });
      return;
    }
    soundEngine.playUnlock();
    onUnlock(cleaned);
  };

  return (
    <div className="relative w-full overflow-hidden rounded-3xl border border-white/[0.1] bg-[#121118]/50 shadow-[0_24px_64px_rgba(0,0,0,0.65)]">
      {/* Top crimson accent bar matching screenshot 1 */}
      <div className="h-[3px] w-full bg-gradient-to-r from-[#E11D48] via-[#FB7185] to-[#E11D48]" />

      <div className="px-6 pt-8 pb-7 sm:px-8 sm:pt-10 sm:pb-8">
        {/* Emblem */}
        <div className="flex flex-col items-center text-center">
          <GeminiVipLogo variant="crest" />

          <h1
            className="mt-5 text-[28px] font-extrabold tracking-[0.06em] sm:text-[32px]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <span className="text-[#F43F5E]">GEMINi</span>{' '}
            <span className="text-white">-VIP</span>
          </h1>

          <p className="mt-2 text-xs font-medium tracking-[0.14em] text-zinc-400">
            GEMINi -VIP INJERTOR
          </p>
        </div>

        {/* Status Message */}
        {statusMessage && (
          <div
            className={`mt-6 flex items-center justify-center gap-2 text-center text-sm font-medium ${
              statusMessage.type === 'warning'
                ? 'text-amber-400'
                : statusMessage.type === 'success'
                  ? 'text-emerald-400'
                  : 'text-rose-400'
            }`}
            role="status"
          >
            {statusMessage.type === 'success' ? (
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin} className={`${statusMessage ? 'mt-5' : 'mt-7'} space-y-4`}>
          <div className="flex min-h-[54px] items-center gap-2.5 rounded-2xl border border-white/10 bg-[#1A1824]/75 px-3.5 py-2 focus-within:border-[#7C3AED] focus-within:ring-2 focus-within:ring-[#7C3AED]/25">
            <Hexagon className="h-4 w-4 shrink-0 text-[#F43F5E]" aria-hidden="true" />
            <input
              type="text"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="Ingresa la Key GEMINi -VIP"
              aria-label="Key de acceso GEMINi -VIP"
              className="w-full min-w-0 bg-transparent font-mono text-sm text-white placeholder:font-sans placeholder:text-zinc-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={handlePaste}
              className="min-h-[38px] shrink-0 whitespace-nowrap rounded-lg border border-cyan-400/60 bg-cyan-500/10 px-3.5 text-xs font-semibold tracking-wider text-cyan-300 transition-colors hover:bg-cyan-500/20 focus-visible:outline-2 focus-visible:outline-cyan-400"
            >
              PEGAR
            </button>
          </div>

          <button
            type="submit"
            className="flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#7C3AED] px-5 py-3 text-sm font-bold tracking-[0.08em] text-white shadow-[0_8px_24px_rgba(124,58,237,0.35)] transition-all hover:bg-[#6D28D9] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA]"
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span className="whitespace-nowrap">INICIAR CON KEY</span>
          </button>
        </form>

        {/* Secondary Actions matching screenshot 1 */}
        <div className="mt-4 space-y-3">
          <a
            href="https://whatsapp.com/channel/0029VbDyqolBKfi0CgufQl0Y"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => soundEngine.playClick(true)}
            className="flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-2xl border border-white/10 bg-[#0C0B12]/70 px-4 py-3 text-xs font-bold tracking-[0.08em] text-zinc-100 transition-colors hover:border-white/20 hover:bg-[#161422]/85 focus-visible:outline-2 focus-visible:outline-zinc-400"
          >
            <Smartphone className="h-4 w-4 text-sky-400" aria-hidden="true" />
            <span className="whitespace-nowrap">ENTRAR AL CANAL GEMINi -VIP</span>
          </a>

          <a
            href="https://alpharede.com/OOkczAYOGQq"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => soundEngine.playClick(true)}
            className="flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-2xl border border-white/10 bg-[#0C0B12]/70 px-4 py-3 text-xs font-bold tracking-[0.08em] text-zinc-100 transition-colors hover:border-amber-400/40 hover:bg-[#161422]/85 focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            <KeyRound className="h-4 w-4 text-amber-400" aria-hidden="true" />
            <span className="whitespace-nowrap">OBTENER KEY GEMINi -VIP</span>
          </a>
        </div>

        {/* Footer signature */}
        <p className="mt-7 text-center text-xs font-semibold tracking-[0.18em] text-zinc-500">
          GEMINi -VIP
        </p>
      </div>
    </div>
  );
}
