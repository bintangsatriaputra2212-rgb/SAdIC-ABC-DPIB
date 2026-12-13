"use client";

import { useEffect, useRef } from "react";

export default function AmbientDrafterIllustrations() {
  const leftTopRef = useRef<HTMLDivElement | null>(null);
  const leftBottomRef = useRef<HTMLDivElement | null>(null);
  const rightTopRef = useRef<HTMLDivElement | null>(null);
  const rightBottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    let currentScroll = window.scrollY;
    let targetScroll = window.scrollY;

    const clamp = (val: number, min: number, max: number) =>
      Math.max(min, Math.min(max, val));

    const updateParallax = () => {
      currentScroll += (targetScroll - currentScroll) * 0.08;

      const offsetLT = clamp(-currentScroll * 0.055, -34, 18);
      const offsetLB = clamp(currentScroll * 0.04, -18, 28);
      const offsetRT = clamp(-currentScroll * 0.065, -38, 18);
      const offsetRB = clamp(currentScroll * 0.045, -18, 30);

      if (leftTopRef.current) {
        leftTopRef.current.style.transform = `translate3d(0, ${offsetLT.toFixed(2)}px, 0)`;
      }
      if (leftBottomRef.current) {
        leftBottomRef.current.style.transform = `translate3d(0, ${offsetLB.toFixed(2)}px, 0)`;
      }
      if (rightTopRef.current) {
        rightTopRef.current.style.transform = `translate3d(0, ${offsetRT.toFixed(2)}px, 0)`;
      }
      if (rightBottomRef.current) {
        rightBottomRef.current.style.transform = `translate3d(0, ${offsetRB.toFixed(2)}px, 0)`;
      }

      if (Math.abs(targetScroll - currentScroll) > 0.25) {
        rafId = window.requestAnimationFrame(updateParallax);
      } else {
        rafId = 0;
      }
    };

    const handleScroll = () => {
      targetScroll = window.scrollY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] hidden overflow-hidden select-none xl:block"
    >
      {/* SISI KIRI ATAS: Drafter bertopi proyek mengecek gulungan gambar kerja */}
      <div
        ref={leftTopRef}
        className="pointer-events-none absolute top-48 left-3 w-40 opacity-80 will-change-transform 2xl:left-9 2xl:w-48"
      >
        <div className="animate-antigravity-float">
          <svg
            viewBox="0 0 210 230"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-auto w-full drop-shadow-xs"
          >
            {/* Lingkaran blueprint berputar lembut */}
            <circle
              cx="102"
              cy="114"
              r="76"
              fill="#F0F9FF"
              stroke="#BAE6FD"
              strokeWidth="1.2"
              strokeDasharray="5 5"
            />
            {/* Bayangan lantai */}
            <ellipse cx="96" cy="202" rx="48" ry="7" fill="#E2E8F0" />

            {/* Badan / Rompi drafter */}
            <path
              d="M66 196V142C66 128 77 118 91 118H101C115 118 126 128 126 142V196"
              fill="#FFFFFF"
              stroke="#334155"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Aksen rompi teknik */}
            <path
              d="M78 120L84 196M114 120L108 196"
              stroke="#0284C7"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <line
              x1="70"
              y1="164"
              x2="122"
              y2="164"
              stroke="#CBD5E1"
              strokeWidth="2"
            />

            {/* Kepala & Topi Proyek (animasi menunduk mengecek gambar) */}
            <g className="animate-head-inspect">
              <circle
                cx="96"
                cy="90"
                r="20"
                fill="#FFFFFF"
                stroke="#334155"
                strokeWidth="2.2"
              />
              <circle cx="91" cy="90" r="1.8" fill="#334155" />
              <circle cx="103" cy="90" r="1.8" fill="#334155" />
              <path
                d="M93 97C95.5 99.5 99.5 99.5 102 97"
                stroke="#334155"
                strokeWidth="1.8"
                strokeLinecap="round"
              />

              {/* Topi Proyek */}
              <path
                d="M74 81C74 66 84 57 96 57C108 57 118 66 118 81H74Z"
                fill="#F59E0B"
                stroke="#334155"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="M69 81H125"
                stroke="#334155"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M96 57V73"
                stroke="#FEF3C7"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </g>

            {/* Gulungan Gambar Kerja yang dibuka/dicek */}
            <g className="animate-blueprint-check">
              {/* Lembar blueprint terbuka sebagian */}
              <path
                d="M116 142L166 114L176 142L126 168Z"
                fill="#FFFFFF"
                stroke="#0284C7"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              {/* Garis denah di gulungan */}
              <path
                d="M128 144L158 128M134 153L162 138"
                className="animate-sketch-line"
                stroke="#38BDF8"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              {/* Tabung gulungan */}
              <path
                d="M112 144L158 108C162 105 168 108 169 113L171 120C172 124 170 128 166 130L120 164"
                fill="#E0F2FE"
                stroke="#0284C7"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <ellipse
                cx="164"
                cy="118"
                rx="6.5"
                ry="10"
                transform="rotate(-37 164 118)"
                fill="#FFFFFF"
                stroke="#0284C7"
                strokeWidth="2"
              />
              <circle cx="164" cy="118" r="2.2" fill="#0284C7" />
              <path
                d="M122 132C132 136 138 142 136 150"
                stroke="#334155"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </g>

            {/* Aksen dimensi arsitektur */}
            <path
              d="M32 68H56M36 64L32 68L36 72M52 64L56 68L52 72"
              stroke="#94A3B8"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text
              x="34"
              y="58"
              fill="#64748B"
              fontSize="9"
              fontFamily="monospace"
            >
              1:100
            </text>
          </svg>
        </div>
      </div>

      {/* SISI KIRI BAWAH: Meja Gambar Arsitektur dengan Mistar Geser Aktif */}
      <div
        ref={leftBottomRef}
        className="pointer-events-none absolute bottom-10 left-4 w-40 opacity-75 will-change-transform 2xl:left-11 2xl:w-44"
      >
        <div className="animate-antigravity-float-reverse">
          <svg
            viewBox="0 0 200 175"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-auto w-full"
          >
            {/* Kaki meja gambar */}
            <path
              d="M52 150L66 98M148 150L134 98M60 130H140"
              stroke="#475569"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Papan meja gambar */}
            <polygon
              points="32,92 156,58 168,98 44,130"
              fill="#FFFFFF"
              stroke="#334155"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Kertas gambar A3 */}
            <polygon
              points="48,92 144,66 153,95 57,121"
              fill="#F8FAFC"
              stroke="#0284C7"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Garis blueprint yang beranimasi */}
            <path
              d="M64 94L128 77M72 106L116 94M92 82L98 107"
              className="animate-sketch-line"
              stroke="#38BDF8"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            {/* Penggaris T menggeser naik-turun di papan */}
            <g className="animate-t-square-slide">
              <line
                x1="50"
                y1="82"
                x2="132"
                y2="114"
                stroke="#F59E0B"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <rect
                x="44"
                y="75"
                width="9"
                height="16"
                rx="2"
                transform="rotate(21 44 75)"
                fill="#334155"
              />
            </g>
            {/* Lampu meja gambar dengan cahaya lembut */}
            <circle
              cx="126"
              cy="40"
              r="14"
              fill="#FEF3C7"
              className="animate-lamp-glow"
            />
            <path
              d="M142 62L152 38L134 32"
              stroke="#334155"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M126 28L140 35L132 41L122 34Z"
              fill="#FEF3C7"
              stroke="#334155"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* SISI KANAN ATAS: Siswa Menggambar dengan Penggaris Segitiga & Rapido */}
      <div
        ref={rightTopRef}
        className="pointer-events-none absolute top-52 right-3 w-40 opacity-80 will-change-transform 2xl:right-9 2xl:w-48"
      >
        <div className="animate-antigravity-float-reverse">
          <svg
            viewBox="0 0 215 225"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-auto w-full drop-shadow-xs"
          >
            {/* Latar blueprint */}
            <rect
              x="22"
              y="32"
              width="170"
              height="158"
              rx="24"
              fill="#F8FAFC"
              stroke="#CBD5E1"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />

            {/* Kepala siswa fokus menggambar */}
            <g className="animate-head-inspect">
              <circle
                cx="94"
                cy="68"
                r="17"
                fill="#FFFFFF"
                stroke="#334155"
                strokeWidth="2.2"
              />
              <path
                d="M78 65C79 54 88 49 97 50C105 51 110 56 111 64C103 60 88 59 78 65Z"
                fill="#334155"
              />
              <circle cx="90" cy="70" r="1.6" fill="#334155" />
              <circle cx="100" cy="70" r="1.6" fill="#334155" />
            </g>

            {/* Bahu & seragam */}
            <path
              d="M64 120C64 102 77 92 94 92C111 92 124 102 124 120"
              fill="#FFFFFF"
              stroke="#334155"
              strokeWidth="2.2"
              strokeLinecap="round"
            />

            {/* Meja & Kertas Kerja */}
            <rect
              x="36"
              y="118"
              width="142"
              height="60"
              rx="8"
              fill="#FFFFFF"
              stroke="#334155"
              strokeWidth="2.2"
            />
            {/* Grid dasar kertas */}
            <path
              d="M48 158H166M48 136H166"
              stroke="#E2E8F0"
              strokeWidth="1.2"
              strokeLinecap="round"
            />

            {/* Sketsa atap & bangunan yang digambar ulang */}
            <path
              d="M58 158L94 128L130 158H58Z"
              className="animate-sketch-line"
              stroke="#0284C7"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Penggaris Segitiga menggeser halus */}
            <g className="animate-setsquare-slide">
              <polygon
                points="56,156 106,156 56,116"
                fill="rgba(14, 165, 233, 0.14)"
                stroke="#0284C7"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <polygon
                points="65,148 86,148 65,131"
                fill="#FFFFFF"
                stroke="#0284C7"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </g>

            {/* Pena Rapido bergerak menggambar sketsa */}
            <g className="animate-rapido-trace">
              <path
                d="M126 138L154 100L161 105L133 143L123 147L126 138Z"
                fill="#FFFFFF"
                stroke="#334155"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <line
                x1="147"
                y1="109"
                x2="154"
                y2="114"
                stroke="#F59E0B"
                strokeWidth="2.5"
              />
              <circle cx="123" cy="147" r="2.2" fill="#0284C7" />
            </g>
          </svg>
        </div>
      </div>

      {/* SISI KANAN BAWAH: Jangka Arsitek & Busur Sketsa Aktif */}
      <div
        ref={rightBottomRef}
        className="pointer-events-none absolute right-6 bottom-12 w-32 opacity-70 will-change-transform 2xl:right-14 2xl:w-36"
      >
        <div className="animate-antigravity-float">
          <svg
            viewBox="0 0 140 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-auto w-full"
          >
            {/* Busur lengkung tergambar halus */}
            <path
              d="M26 96C48 72 92 72 114 96"
              className="animate-sketch-line"
              stroke="#0284C7"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            {/* Jangka arsitek berayun lembut */}
            <g className="animate-compass-arc">
              <path
                d="M70 18L46 96M70 18L94 96"
                stroke="#475569"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <circle
                cx="70"
                cy="18"
                r="6"
                fill="#F59E0B"
                stroke="#334155"
                strokeWidth="2"
              />
              <path
                d="M52 64C63 70 77 70 88 64"
                stroke="#0284C7"
                strokeWidth="1.8"
                strokeDasharray="3 3"
              />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
