"use client";

import {
  getAvatarById,
  getMobaFrameById,
  type MobaFrameOption,
} from "@/lib/avatar-catalog";

export type AvatarSize = "sm" | "md" | "lg";

interface UserAvatarBadgeProps {
  avatarId?: string | null;
  frameId?: string | null;
  size?: AvatarSize;
  className?: string;
}

const SIZE_CLASSES: Record<
  AvatarSize,
  { outer: string; padding: string; corner: string }
> = {
  sm: { outer: "h-10 w-10", padding: "p-[3px]", corner: "h-3 w-3" },
  md: { outer: "h-12 w-12", padding: "p-[3.5px]", corner: "h-3.5 w-3.5" },
  lg: { outer: "h-16 w-16", padding: "p-[4.5px]", corner: "h-4 w-4" },
};

function AvatarVectorArtwork({ avatarId }: { avatarId: string }) {
  switch (avatarId) {
    // === HEWAN LUCU ===
    case "cat_hetero":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <polygon points="14,26 18,10 29,21" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="50,26 46,10 35,21" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="17,24 19.5,14 26,21" fill="#FDA4AF" />
          <polygon points="47,24 44.5,14 38,21" fill="#FDA4AF" />
          <ellipse cx="32" cy="37" rx="19" ry="16" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.2" />
          <circle cx="24" cy="36" r="3.4" fill="#0284C7" />
          <circle cx="40" cy="36" r="3.4" fill="#FACC15" stroke="#854D0E" strokeWidth="0.8" />
          <circle cx="24.8" cy="35" r="1.1" fill="#FFFFFF" />
          <circle cx="40.8" cy="35" r="1.1" fill="#FFFFFF" />
          <polygon points="30,41 34,41 32,43.8" fill="#FB7185" />
          <path d="M28 45.5 Q32 48.5 36 45.5" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </svg>
      );

    case "cat_oren":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <polygon points="14,27 18,10 29,21" fill="#FB923C" stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="50,27 46,10 35,21" fill="#FB923C" stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round" />
          <ellipse cx="32" cy="38" rx="19" ry="16" fill="#FDBA74" stroke="#0F172A" strokeWidth="2.2" />
          <path d="M29 22 L32 28 L35 22" stroke="#C2410C" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <circle cx="24" cy="36" r="3" fill="#0F172A" />
          <circle cx="40" cy="36" r="3" fill="#0F172A" />
          <circle cx="19" cy="41" r="3" fill="#FB7185" opacity="0.6" />
          <circle cx="45" cy="41" r="3" fill="#FB7185" opacity="0.6" />
          <path d="M29 43 Q32 46 35 43" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </svg>
      );

    case "shiba_inu":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <polygon points="15,28 16,12 28,22" fill="#D97706" stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="49,28 48,12 36,22" fill="#D97706" stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round" />
          <ellipse cx="32" cy="38" rx="19" ry="16" fill="#F59E0B" stroke="#0F172A" strokeWidth="2.2" />
          <ellipse cx="32" cy="43" rx="14" ry="10.5" fill="#FEF3C7" />
          <circle cx="24" cy="34" r="2.7" fill="#0F172A" />
          <circle cx="40" cy="34" r="2.7" fill="#0F172A" />
          <ellipse cx="24" cy="29.5" rx="2.5" ry="1.4" fill="#FEF3C7" />
          <ellipse cx="40" cy="29.5" rx="2.5" ry="1.4" fill="#FEF3C7" />
          <ellipse cx="32" cy="40" rx="3" ry="2.2" fill="#0F172A" />
          <path d="M28 45 Q32 48 36 45" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </svg>
      );

    case "panda_studio":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <circle cx="17" cy="20" r="7" fill="#1E293B" />
          <circle cx="47" cy="20" r="7" fill="#1E293B" />
          <ellipse cx="32" cy="37" rx="19" ry="16.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.2" />
          <ellipse cx="23" cy="35" rx="5.2" ry="6.2" transform="rotate(-18 23 35)" fill="#1E293B" />
          <ellipse cx="41" cy="35" rx="5.2" ry="6.2" transform="rotate(18 41 35)" fill="#1E293B" />
          <circle cx="24" cy="35" r="1.8" fill="#FFFFFF" />
          <circle cx="40" cy="35" r="1.8" fill="#FFFFFF" />
          <ellipse cx="32" cy="42" rx="3" ry="2" fill="#0F172A" />
          <path d="M29 46 Q32 48.5 35 46" stroke="#0F172A" strokeWidth="1.7" strokeLinecap="round" fill="none" />
        </svg>
      );

    case "rubah_pintar":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <polygon points="13,26 16,9 29,21" fill="#EA580C" stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="51,26 48,9 35,21" fill="#EA580C" stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="14,37 32,54 50,37 47,23 17,23" fill="#F97316" stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="16,37 32,53 26,35" fill="#FFFBEB" />
          <polygon points="48,37 32,53 38,35" fill="#FFFBEB" />
          <circle cx="24" cy="34" r="2.6" fill="#0F172A" />
          <circle cx="40" cy="34" r="2.6" fill="#0F172A" />
          <circle cx="32" cy="47" r="2.6" fill="#0F172A" />
        </svg>
      );

    case "kelinci_putih":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <ellipse cx="24" cy="18" rx="4.5" ry="12" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
          <ellipse cx="40" cy="18" rx="4.5" ry="12" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
          <ellipse cx="24" cy="18" rx="2.2" ry="7.5" fill="#FBCFE8" />
          <ellipse cx="40" cy="18" rx="2.2" ry="7.5" fill="#FBCFE8" />
          <ellipse cx="32" cy="40" rx="17" ry="14" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.1" />
          <circle cx="25" cy="39" r="2.6" fill="#0F172A" />
          <circle cx="39" cy="39" r="2.6" fill="#0F172A" />
          <circle cx="32" cy="43" r="2.2" fill="#F472B6" />
          <path d="M29 47 Q32 49.5 35 47" stroke="#0F172A" strokeWidth="1.7" strokeLinecap="round" fill="none" />
        </svg>
      );

    case "beruang_madu":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <circle cx="18" cy="21" r="6.5" fill="#92400E" stroke="#0F172A" strokeWidth="2" />
          <circle cx="46" cy="21" r="6.5" fill="#92400E" stroke="#0F172A" strokeWidth="2" />
          <ellipse cx="32" cy="38" rx="19" ry="16" fill="#B45309" stroke="#0F172A" strokeWidth="2.1" />
          <ellipse cx="32" cy="42" rx="9" ry="7" fill="#FDE68A" />
          <circle cx="24" cy="34" r="2.6" fill="#0F172A" />
          <circle cx="40" cy="34" r="2.6" fill="#0F172A" />
          <ellipse cx="32" cy="40" rx="3.2" ry="2.2" fill="#0F172A" />
          <path d="M29 45 Q32 47.5 35 45" stroke="#0F172A" strokeWidth="1.7" strokeLinecap="round" fill="none" />
        </svg>
      );

    case "koala_tenang":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <circle cx="15" cy="29" r="8.5" fill="#94A3B8" stroke="#0F172A" strokeWidth="2" />
          <circle cx="49" cy="29" r="8.5" fill="#94A3B8" stroke="#0F172A" strokeWidth="2" />
          <circle cx="15" cy="29" r="4.5" fill="#F8FAFC" />
          <circle cx="49" cy="29" r="4.5" fill="#F8FAFC" />
          <ellipse cx="32" cy="37" rx="17" ry="15" fill="#CBD5E1" stroke="#0F172A" strokeWidth="2.1" />
          <circle cx="24" cy="35" r="2.4" fill="#0F172A" />
          <circle cx="40" cy="35" r="2.4" fill="#0F172A" />
          <ellipse cx="32" cy="39" rx="4.2" ry="5.5" fill="#334155" />
        </svg>
      );

    case "penguin_pintar":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <ellipse cx="32" cy="36" rx="19" ry="19" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          <path d="M18 35 C18 24 27 24 32 30 C37 24 46 24 46 35 C46 47 40 53 32 53 C24 53 18 47 18 35 Z" fill="#FFFFFF" />
          <circle cx="25" cy="35" r="2.6" fill="#0F172A" />
          <circle cx="39" cy="35" r="2.6" fill="#0F172A" />
          <polygon points="27,40 37,40 32,46" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );

    case "burung_hantu":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <polygon points="16,23 19,13 27,20" fill="#78350F" stroke="#0F172A" strokeWidth="2" />
          <polygon points="48,23 45,13 37,20" fill="#78350F" stroke="#0F172A" strokeWidth="2" />
          <ellipse cx="32" cy="37" rx="18" ry="17" fill="#92400E" stroke="#0F172A" strokeWidth="2.1" />
          <circle cx="24" cy="34" r="6.8" fill="#FEF3C7" stroke="#0F172A" strokeWidth="1.6" />
          <circle cx="40" cy="34" r="6.8" fill="#FEF3C7" stroke="#0F172A" strokeWidth="1.6" />
          <circle cx="24" cy="34" r="3" fill="#0F172A" />
          <circle cx="40" cy="34" r="3" fill="#0F172A" />
          <polygon points="29,39 35,39 32,45" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.4" />
        </svg>
      );

    // === DOODLE DPIB ===
    case "doodle_rumah":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <polygon points="12,31 32,14 52,31" fill="#EF4444" stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="17" y="31" width="30" height="20" rx="2" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.2" />
          <rect x="27" y="38" width="10" height="13" fill="#38BDF8" stroke="#0F172A" strokeWidth="1.8" />
          <rect x="20" y="35" width="5" height="5" fill="#BAE6FD" stroke="#0F172A" strokeWidth="1.3" />
          <rect x="39" y="35" width="5" height="5" fill="#BAE6FD" stroke="#0F172A" strokeWidth="1.3" />
        </svg>
      );

    case "doodle_pensil":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <g transform="rotate(-35 32 32)">
            <rect x="26" y="13" width="12" height="32" rx="2" fill="#FACC15" stroke="#0F172A" strokeWidth="2.1" />
            <rect x="26" y="13" width="12" height="7" rx="1.5" fill="#F472B6" stroke="#0F172A" strokeWidth="2" />
            <polygon points="26,45 38,45 32,56" fill="#FDE68A" stroke="#0F172A" strokeWidth="2" strokeLinejoin="round" />
            <polygon points="30,52 34,52 32,56" fill="#0F172A" />
          </g>
        </svg>
      );

    case "doodle_kopi":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <path d="M25 18 Q23 13 26 10" stroke="#78350F" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M33 17 Q31 12 34 9" stroke="#78350F" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M41 18 Q39 13 42 10" stroke="#78350F" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M44 29 H50 C53 29 53 39 44 39" stroke="#0F172A" strokeWidth="2.4" fill="none" />
          <path d="M18 25 H45 V41 C45 47 40 51 31.5 51 C23 51 18 47 18 41 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.2" />
          <circle cx="27" cy="36" r="2" fill="#0F172A" />
          <circle cx="36" cy="36" r="2" fill="#0F172A" />
          <path d="M29 41 Q31.5 43.5 34 41" stroke="#0F172A" strokeWidth="1.7" strokeLinecap="round" fill="none" />
        </svg>
      );

    case "doodle_awan":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <path d="M19 44 H45 C50 44 53 40 53 36 C53 32 50 29 46 29 C45 22 39 18 32 18 C25 18 20 23 19 29 C14 29 11 33 11 37 C11 41 14 44 19 44 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="26" cy="33" r="2.2" fill="#0F172A" />
          <circle cx="38" cy="33" r="2.2" fill="#0F172A" />
          <path d="M29 37 Q32 40 35 37" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </svg>
      );

    case "doodle_bintang":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <polygon
            points="32,11 38,24 52,26 42,36 44,50 32,43 20,50 22,36 12,26 26,24"
            fill="#FDE047"
            stroke="#0F172A"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="28" cy="31" r="2" fill="#0F172A" />
          <circle cx="36" cy="31" r="2" fill="#0F172A" />
          <path d="M29 36 Q32 39 35 36" stroke="#0F172A" strokeWidth="1.7" strokeLinecap="round" fill="none" />
        </svg>
      );

    case "doodle_jangka":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <circle cx="32" cy="16" r="4" fill="#38BDF8" stroke="#0F172A" strokeWidth="2" />
          <line x1="30" y1="20" x2="18" y2="50" stroke="#0F172A" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="34" y1="20" x2="46" y2="50" stroke="#0F172A" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M21 38 Q32 43 43 38" stroke="#0284C7" strokeWidth="2.2" fill="none" />
          <rect x="41" y="34" width="6" height="10" rx="1" fill="#FACC15" stroke="#0F172A" strokeWidth="1.5" />
        </svg>
      );

    case "doodle_kaktus":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <rect x="26" y="16" width="12" height="26" rx="6" fill="#22C55E" stroke="#0F172A" strokeWidth="2.1" />
          <path d="M26 29 H19 C17 29 17 22 20 22" stroke="#16A34A" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <path d="M38 26 H45 C47 26 47 19 44 19" stroke="#16A34A" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <polygon points="21,40 43,40 40,53 24,53" fill="#EA580C" stroke="#0F172A" strokeWidth="2.1" strokeLinejoin="round" />
          <circle cx="29" cy="27" r="1.5" fill="#0F172A" />
          <circle cx="35" cy="27" r="1.5" fill="#0F172A" />
        </svg>
      );

    case "doodle_helm":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <path d="M16 38 C16 23 23 17 32 17 C41 17 48 23 48 38 Z" fill="#FACC15" stroke="#0F172A" strokeWidth="2.2" />
          <rect x="29" y="15" width="6" height="16" rx="2" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.8" />
          <rect x="12" y="37" width="40" height="6" rx="3" fill="#EAB308" stroke="#0F172A" strokeWidth="2.1" />
          <path d="M24 44 Q32 49 40 44" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );

    case "doodle_kamera":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <rect x="24" y="17" width="16" height="6" rx="2" fill="#14B8A6" stroke="#0F172A" strokeWidth="2" />
          <rect x="13" y="22" width="38" height="26" rx="5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.2" />
          <circle cx="32" cy="35" r="8" fill="#38BDF8" stroke="#0F172A" strokeWidth="2" />
          <circle cx="32" cy="35" r="3.5" fill="#0F172A" />
          <circle cx="44" cy="28" r="2.2" fill="#F43F5E" />
        </svg>
      );

    case "doodle_planet":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <circle cx="32" cy="32" r="14" fill="#8B5CF6" stroke="#0F172A" strokeWidth="2.2" />
          <ellipse cx="32" cy="33" rx="23" ry="6.5" transform="rotate(-18 32 33)" fill="none" stroke="#38BDF8" strokeWidth="3.2" />
          <circle cx="27" cy="29" r="1.9" fill="#FFFFFF" />
          <circle cx="36" cy="29" r="1.9" fill="#FFFFFF" />
        </svg>
      );

    // === ROBOT / TOBOT ===
    case "tobot_biru":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <polygon points="32,10 21,21 27,21 32,15 37,21 43,21" fill="#FACC15" stroke="#0F172A" strokeWidth="1.6" />
          <rect x="16" y="20" width="32" height="29" rx="6" fill="#0284C7" stroke="#0F172A" strokeWidth="2.2" />
          <rect x="20" y="27" width="24" height="9" rx="3" fill="#0F172A" />
          <rect x="23" y="29.5" width="7" height="4" rx="1" fill="#38BDF8" />
          <rect x="34" y="29.5" width="7" height="4" rx="1" fill="#38BDF8" />
          <rect x="25" y="41" width="14" height="3.5" rx="1.5" fill="#BAE6FD" />
        </svg>
      );

    case "gundam_rx":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <polygon points="32,18 14,10 22,22 32,20 42,22 50,10" fill="#FACC15" stroke="#0F172A" strokeWidth="1.7" strokeLinejoin="round" />
          <polygon points="18,22 46,22 43,48 32,53 21,48" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="21" y="29" width="22" height="6" rx="1.5" fill="#0F172A" />
          <rect x="23" y="30.5" width="6" height="3" fill="#4ADE80" />
          <rect x="35" y="30.5" width="6" height="3" fill="#4ADE80" />
          <polygon points="28,43 36,43 32,49" fill="#EF4444" stroke="#0F172A" strokeWidth="1.3" />
        </svg>
      );

    case "cyber_cyan":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <line x1="32" y1="10" x2="32" y2="18" stroke="#0F172A" strokeWidth="2.4" />
          <circle cx="32" cy="10" r="3.2" fill="#06B6D4" stroke="#0F172A" strokeWidth="1.5" />
          <rect x="15" y="18" width="34" height="31" rx="8" fill="#334155" stroke="#0F172A" strokeWidth="2.2" />
          <rect x="20" y="23" width="24" height="19" rx="4" fill="#0F172A" />
          <path d="M24 31 Q26 28 28 31" stroke="#22D3EE" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d="M36 31 Q38 28 40 31" stroke="#22D3EE" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d="M27 37 Q32 40 37 37" stroke="#22D3EE" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );

    case "mecha_kuning":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <rect x="13" y="25" width="6" height="16" rx="2" fill="#0F172A" />
          <rect x="45" y="25" width="6" height="16" rx="2" fill="#0F172A" />
          <rect x="18" y="18" width="28" height="31" rx="5" fill="#F59E0B" stroke="#0F172A" strokeWidth="2.2" />
          <polygon points="21,26 43,26 40,35 24,35" fill="#0F172A" />
          <rect x="25" y="29" width="14" height="3.5" rx="1.5" fill="#FEF08A" />
          <rect x="25" y="40" width="14" height="4" rx="1" fill="#FFFBEB" stroke="#0F172A" strokeWidth="1.4" />
        </svg>
      );

    case "neko_bot":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <polygon points="16,25 19,12 28,20" fill="#EC4899" stroke="#0F172A" strokeWidth="2" />
          <polygon points="48,25 45,12 36,20" fill="#EC4899" stroke="#0F172A" strokeWidth="2" />
          <rect x="16" y="20" width="32" height="29" rx="9" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.2" />
          <rect x="20" y="26" width="24" height="11" rx="5" fill="#1E1B4B" />
          <circle cx="27" cy="31.5" r="2.6" fill="#F472B6" />
          <circle cx="37" cy="31.5" r="2.6" fill="#F472B6" />
          <path d="M29 42 L32 44 L35 42" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </svg>
      );

    case "titan_merah":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <polygon points="15,24 22,12 42,12 49,24 46,49 32,53 18,49" fill="#E11D48" stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="21,28 43,28 40,35 24,35" fill="#0F172A" />
          <polygon points="23,30 30,31.5 23,33" fill="#FDE047" />
          <polygon points="41,30 34,31.5 41,33" fill="#FDE047" />
          <rect x="27" y="40" width="10" height="5" rx="1" fill="#CBD5E1" stroke="#0F172A" strokeWidth="1.3" />
        </svg>
      );

    case "drone_dpib":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <line x1="12" y1="20" x2="26" y2="20" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="38" y1="20" x2="52" y2="20" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="19" y1="20" x2="24" y2="27" stroke="#475569" strokeWidth="2.2" />
          <line x1="45" y1="20" x2="40" y2="27" stroke="#475569" strokeWidth="2.2" />
          <rect x="17" y="25" width="30" height="22" rx="11" fill="#4F46E5" stroke="#0F172A" strokeWidth="2.2" />
          <circle cx="32" cy="36" r="7" fill="#0F172A" />
          <circle cx="32" cy="36" r="4" fill="#38BDF8" />
          <circle cx="33.5" cy="34.5" r="1.4" fill="#FFFFFF" />
        </svg>
      );

    case "astro_bot":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <circle cx="32" cy="34" r="18" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2.2" />
          <rect x="20" y="24" width="24" height="17" rx="8" fill="#0F172A" />
          <circle cx="27" cy="32" r="2.3" fill="#38BDF8" />
          <circle cx="37" cy="32" r="2.3" fill="#38BDF8" />
          <circle cx="32" cy="14" r="3" fill="#EF4444" stroke="#0F172A" strokeWidth="1.5" />
        </svg>
      );

    case "jade_sentinel":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <polygon points="18,18 46,18 49,33 43,49 32,53 21,49 15,33" fill="#059669" stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="21" y="27" width="22" height="8" rx="2" fill="#0F172A" />
          <rect x="24" y="29.5" width="16" height="3" rx="1.5" fill="#FDE047" />
          <path d="M27 42 H37" stroke="#A7F3D0" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case "arcade_bot":
    default:
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <rect x="16" y="17" width="32" height="32" rx="5" fill="#9333EA" stroke="#0F172A" strokeWidth="2.2" />
          <rect x="21" y="22" width="22" height="14" rx="2" fill="#020617" />
          <rect x="25" y="26" width="4" height="5" fill="#4ADE80" />
          <rect x="35" y="26" width="4" height="5" fill="#4ADE80" />
          <circle cx="24" cy="42" r="2.5" fill="#FACC15" />
          <circle cx="32" cy="42" r="2.5" fill="#38BDF8" />
          <circle cx="40" cy="42" r="2.5" fill="#FB7185" />
        </svg>
      );
  }
}

function FrameTopOrnament({ frame }: { frame: MobaFrameOption }) {
  if (frame.badgeCorner === "crown") {
    return (
      <svg
        viewBox="0 0 24 14"
        className="pointer-events-none absolute -top-1.5 left-1/2 z-20 h-3 w-5 -translate-x-1/2 drop-shadow-xs"
      >
        <polygon
          points="2,12 4,3 9,8 12,1 15,8 20,3 22,12"
          fill={frame.accentColor}
          stroke="#0F172A"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (frame.badgeCorner === "star") {
    return (
      <svg
        viewBox="0 0 16 16"
        className="pointer-events-none absolute -top-1 left-1/2 z-20 h-3 w-3 -translate-x-1/2"
      >
        <polygon
          points="8,1 10,6 15,6 11,9 12.5,14 8,11 3.5,14 5,9 1,6 6,6"
          fill={frame.accentColor}
          stroke="#0F172A"
          strokeWidth="1.2"
        />
      </svg>
    );
  }

  if (frame.badgeCorner === "gem") {
    return (
      <svg
        viewBox="0 0 14 14"
        className="pointer-events-none absolute -top-1 left-1/2 z-20 h-2.5 w-2.5 -translate-x-1/2"
      >
        <polygon
          points="7,1 13,7 7,13 1,7"
          fill={frame.accentColor}
          stroke="#FFFFFF"
          strokeWidth="1.4"
        />
      </svg>
    );
  }

  return null;
}

export default function UserAvatarBadge({
  avatarId,
  frameId,
  size = "md",
  className = "",
}: UserAvatarBadgeProps) {
  const avatar = getAvatarById(avatarId);
  const frame = getMobaFrameById(frameId);
  const sz = SIZE_CLASSES[size];

  const spinClass =
    frame.effect === "neon_rgb"
      ? "animate-moba-spin-fast"
      : frame.animated
      ? "animate-moba-spin"
      : "";

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center ${sz.outer} ${className}`}
      title={`${avatar.name} • Frame ${frame.name}`}
    >
      {/* Aura lembut di belakang bingkai untuk frame beranimasi */}
      {frame.animated && (
        <span
          aria-hidden="true"
          style={{ backgroundColor: frame.glowColor }}
          className="animate-moba-glow pointer-events-none absolute inset-0 rounded-full blur-[5px]"
        />
      )}

      {/* Cincin Bingkai MOBA dengan klip rapat (overflow-hidden) agar kilauan tidak keluar area */}
      <div
        className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded-full ${sz.padding}`}
        style={{
          boxShadow: `0 2px 10px ${frame.glowColor}`,
        }}
      >
        {/* Layer Gradien Bingkai (berputar halus untuk frame beranimasi) */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-[-20%] rounded-full ${spinClass}`}
          style={{ background: frame.ringBackground }}
        />

        {/* Kilauan Glint Menyapu di Dalam Area Bingkai */}
        {frame.animated && (
          <span
            aria-hidden="true"
            className="animate-moba-glint pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/75 to-transparent"
          />
        )}

        {/* Wadah Avatar Bagian Dalam */}
        <div
          className={`relative z-10 flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-gradient-to-br ${avatar.bgGradient}`}
          style={{
            boxShadow: `inset 0 0 0 1.5px ${frame.innerBorder}`,
          }}
        >
          <AvatarVectorArtwork avatarId={avatar.id} />
        </div>
      </div>

      {/* Ornamen sudut MOBA di puncak bingkai */}
      <FrameTopOrnament frame={frame} />

      {/* Kilau bintang mungil di tepi bingkai khusus efek star_sparkle / pulse_glint */}
      {frame.animated &&
        (frame.effect === "star_sparkle" || frame.effect === "pulse_glint") && (
          <>
            <span
              aria-hidden="true"
              className="animate-moba-sparkle pointer-events-none absolute top-0.5 right-0.5 z-20 h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_6px_#ffffff]"
            />
            <span
              aria-hidden="true"
              style={{ animationDelay: "0.9s" }}
              className="animate-moba-sparkle pointer-events-none absolute bottom-0.5 left-0.5 z-20 h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_6px_#ffffff]"
            />
          </>
        )}
    </div>
  );
}
