"use client";

interface SkyBackdropProps {
  isNight: boolean;
}

export default function SkyBackdrop({ isNight }: SkyBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden select-none"
    >
      {!isNight ? (
        /* MODE SIANG: Langit cerah + Matahari di latar atas */
        <div className="absolute inset-0 transition-opacity duration-700">
          <div className="absolute -top-32 left-1/2 h-80 w-[52rem] -translate-x-1/2 rounded-full bg-sky-200/35 blur-3xl" />

          {/* Ilustrasi Matahari di kanan atas */}
          <div className="animate-sun-pulse absolute top-16 right-5 h-28 w-28 sm:top-20 sm:right-14 sm:h-36 sm:w-36">
            <div className="absolute inset-0 rounded-full bg-amber-300/30 blur-2xl" />
            <svg
              viewBox="0 0 140 140"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="relative h-full w-full"
            >
              <circle cx="70" cy="70" r="46" fill="url(#sunHalo)" />
              {/* Sinar matahari minimalis */}
              <g stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" opacity="0.72">
                <line x1="70" y1="8" x2="70" y2="20" />
                <line x1="70" y1="120" x2="70" y2="132" />
                <line x1="8" y1="70" x2="20" y2="70" />
                <line x1="120" y1="70" x2="132" y2="70" />
                <line x1="26" y1="26" x2="35" y2="35" />
                <line x1="105" y1="105" x2="114" y2="114" />
                <line x1="114" y1="26" x2="105" y2="35" />
                <line x1="35" y1="105" x2="26" y2="114" />
              </g>
              <circle cx="70" cy="70" r="27" fill="url(#sunCore)" />
              <defs>
                <radialGradient id="sunHalo" cx="0.5" cy="0.5" r="0.5">
                  <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="sunCore" x1="45" y1="42" x2="95" y2="98">
                  <stop offset="0%" stopColor="#FDE047" />
                  <stop offset="100%" stopColor="#F59E0B" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>
      ) : (
        /* MODE MALAM: Bulan + Aurora Borealis mengalir lembut */
        <div className="absolute inset-0 transition-opacity duration-700">
          {/* Gradasi langit malam dalam */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(14,116,144,0.22),_rgba(15,23,42,0.85)_60%,_rgba(2,6,23,0.98))]" />

          {/* Efek Aurora Borealis mengalir lembut */}
          <div className="animate-aurora-1 absolute -top-28 -left-1/4 h-[28rem] w-[135%] opacity-75 blur-3xl">
            <div
              className="h-full w-full rounded-[100%]"
              style={{
                background:
                  "linear-gradient(110deg, rgba(16,185,129,0) 8%, rgba(16,185,129,0.42) 28%, rgba(6,182,212,0.45) 48%, rgba(139,92,246,0.34) 70%, rgba(16,185,129,0) 92%)",
              }}
            />
          </div>

          <div className="animate-aurora-2 absolute -top-12 -right-1/4 h-[24rem] w-[125%] opacity-65 blur-3xl">
            <div
              className="h-full w-full rounded-[100%]"
              style={{
                background:
                  "linear-gradient(250deg, rgba(56,189,248,0) 10%, rgba(52,211,153,0.38) 32%, rgba(56,189,248,0.42) 54%, rgba(168,85,247,0.32) 76%, rgba(56,189,248,0) 95%)",
              }}
            />
          </div>

          {/* Pita aurora tipis untuk detail gelombang langit */}
          <svg
            viewBox="0 0 1440 420"
            preserveAspectRatio="none"
            className="animate-aurora-1 absolute top-0 left-0 h-80 w-full opacity-40"
          >
            <path
              d="M0,180 C240,80 480,260 760,150 C1040,40 1240,210 1440,120 L1440,0 L0,0 Z"
              fill="url(#auroraRibbon)"
            />
            <defs>
              <linearGradient id="auroraRibbon" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.05" />
                <stop offset="35%" stopColor="#34D399" stopOpacity="0.32" />
                <stop offset="65%" stopColor="#38BDF8" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.08" />
              </linearGradient>
            </defs>
          </svg>

          {/* Ilustrasi Bulan bercahaya di kanan atas */}
          <div className="animate-moon-float absolute top-16 right-5 h-24 w-24 sm:top-20 sm:right-14 sm:h-32 sm:w-32">
            <div className="absolute -inset-3 rounded-full bg-sky-300/20 blur-2xl" />
            <svg
              viewBox="0 0 120 120"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="relative h-full w-full"
            >
              <circle cx="60" cy="60" r="46" fill="url(#moonGlow)" />
              <circle cx="60" cy="60" r="24" fill="url(#moonSurface)" />
              {/* Detail kawah bulan halus */}
              <circle cx="52" cy="52" r="4.5" fill="#CBD5E1" opacity="0.55" />
              <circle cx="68" cy="64" r="3.2" fill="#CBD5E1" opacity="0.5" />
              <circle cx="56" cy="70" r="2.3" fill="#CBD5E1" opacity="0.45" />
              <defs>
                <radialGradient id="moonGlow" cx="0.5" cy="0.5" r="0.5">
                  <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="moonSurface" x1="40" y1="38" x2="82" y2="82">
                  <stop offset="0%" stopColor="#F8FAFC" />
                  <stop offset="100%" stopColor="#CBD5E1" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}
