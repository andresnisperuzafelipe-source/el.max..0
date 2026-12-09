import { useState } from 'react';
import geminiVipLogoImg from '../assets/gemini-vip-logo.png';

interface GeminiVipLogoProps {
  variant: 'crest' | 'monogram';
  className?: string;
}

export function GeminiVipLogo({ variant, className = '' }: GeminiVipLogoProps) {
  const [imgError, setImgError] = useState(false);

  if (variant === 'crest') {
    return (
      <div
        className={`relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-[#E11D48] bg-[#0B0A10] shadow-[0_0_28px_rgba(225,29,72,0.28)] ${className}`}
      >
        {!imgError ? (
          <img
            src={geminiVipLogoImg}
            alt="Logo GEMINi -VIP"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full scale-[1.06] object-cover object-center"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1B1322] to-[#0B0A10] text-xs font-bold tracking-wider text-rose-400">
            VIP
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#C026D3]/60 bg-[#141020] shadow-[0_0_18px_rgba(192,38,211,0.2)] ${className}`}
    >
      <svg
        viewBox="0 0 40 40"
        className="h-7 w-7"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="gvMonogramGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F0ABFC" />
            <stop offset="55%" stopColor="#C084FC" />
            <stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
        </defs>
        <path
          d="M19.5 11.5C15.1 11.5 11.5 15.1 11.5 19.5C11.5 23.9 15.1 27.5 19.5 27.5C22.8 27.5 25.5 25.5 26.5 22.6H20V19.6H29.8V21C29.2 26.5 24.8 30.6 19.4 30.6C13.3 30.6 8.4 25.6 8.4 19.5C8.4 13.4 13.3 8.4 19.4 8.4C22.4 8.4 25.1 9.6 27.1 11.7L24.8 14C23.4 12.4 21.6 11.5 19.5 11.5Z"
          fill="url(#gvMonogramGrad)"
        />
        <path
          d="M27.5 13L31.5 27H28.3L24.3 13H27.5Z"
          fill="#E879F9"
          fillOpacity="0.9"
        />
      </svg>
    </div>
  );
}
