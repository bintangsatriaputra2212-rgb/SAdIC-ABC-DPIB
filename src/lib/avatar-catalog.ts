export type AvatarCategory = "hewan" | "doodle" | "robot";

export interface AvatarOption {
  id: string;
  name: string;
  category: AvatarCategory;
  bgGradient: string;
  accent: string;
}

export type MobaFrameEffect =
  | "static"
  | "spin_shimmer"
  | "pulse_glint"
  | "neon_rgb"
  | "star_sparkle";

export interface MobaFrameOption {
  id: string;
  name: string;
  tier: string;
  animated: boolean;
  effect: MobaFrameEffect;
  /** CSS gradient untuk cincin bingkai */
  ringBackground: string;
  /** Warna cincin dalam & aksen sudut */
  innerBorder: string;
  accentColor: string;
  glowColor: string;
  badgeCorner: "crown" | "gem" | "wing" | "star" | "hex";
}

export const AVATAR_CATEGORIES: readonly {
  key: AvatarCategory;
  label: string;
}[] = [
  { key: "hewan", label: "Hewan Lucu (10)" },
  { key: "doodle", label: "Doodle DPIB (10)" },
  { key: "robot", label: "Robot / Tobot (10)" },
];

/**
 * Katalog terstruktur 30 pilihan foto profil vektor (Hewan Lucu, Doodle, Robot/Tobot).
 */
export const AVATAR_CATALOG: readonly AvatarOption[] = [
  // === 1. HEWAN LUCU (10) ===
  {
    id: "cat_hetero",
    name: "Kucing Heterochromia",
    category: "hewan",
    bgGradient: "from-sky-100 to-indigo-100",
    accent: "#0284C7",
  },
  {
    id: "cat_oren",
    name: "Kucing Oren",
    category: "hewan",
    bgGradient: "from-amber-100 to-orange-100",
    accent: "#EA580C",
  },
  {
    id: "shiba_inu",
    name: "Shiba Ceria",
    category: "hewan",
    bgGradient: "from-orange-100 to-yellow-100",
    accent: "#D97706",
  },
  {
    id: "panda_studio",
    name: "Panda Studio",
    category: "hewan",
    bgGradient: "from-emerald-100 to-teal-100",
    accent: "#0F766E",
  },
  {
    id: "rubah_pintar",
    name: "Rubah Pintar",
    category: "hewan",
    bgGradient: "from-rose-100 to-amber-100",
    accent: "#E11D48",
  },
  {
    id: "kelinci_putih",
    name: "Kelinci Salju",
    category: "hewan",
    bgGradient: "from-pink-100 to-purple-100",
    accent: "#DB2777",
  },
  {
    id: "beruang_madu",
    name: "Beruang Madu",
    category: "hewan",
    bgGradient: "from-amber-100 to-stone-200",
    accent: "#92400E",
  },
  {
    id: "koala_tenang",
    name: "Koala Tenang",
    category: "hewan",
    bgGradient: "from-slate-100 to-sky-100",
    accent: "#475569",
  },
  {
    id: "penguin_pintar",
    name: "Penguin Pintar",
    category: "hewan",
    bgGradient: "from-cyan-100 to-blue-100",
    accent: "#1D4ED8",
  },
  {
    id: "burung_hantu",
    name: "Burung Hantu",
    category: "hewan",
    bgGradient: "from-violet-100 to-amber-100",
    accent: "#7C3AED",
  },

  // === 2. DOODLE DPIB (10) ===
  {
    id: "doodle_rumah",
    name: "Rumah Doodle",
    category: "doodle",
    bgGradient: "from-sky-50 to-amber-50",
    accent: "#EF4444",
  },
  {
    id: "doodle_pensil",
    name: "Pensil Drafter",
    category: "doodle",
    bgGradient: "from-yellow-50 to-amber-100",
    accent: "#CA8A04",
  },
  {
    id: "doodle_kopi",
    name: "Kopi Studio",
    category: "doodle",
    bgGradient: "from-stone-100 to-amber-100",
    accent: "#78350F",
  },
  {
    id: "doodle_awan",
    name: "Awan Senyum",
    category: "doodle",
    bgGradient: "from-sky-100 to-cyan-100",
    accent: "#0EA5E9",
  },
  {
    id: "doodle_bintang",
    name: "Bintang Sketsa",
    category: "doodle",
    bgGradient: "from-indigo-100 to-yellow-100",
    accent: "#EAB308",
  },
  {
    id: "doodle_jangka",
    name: "Jangka Teknik",
    category: "doodle",
    bgGradient: "from-blue-50 to-slate-200",
    accent: "#2563EB",
  },
  {
    id: "doodle_kaktus",
    name: "Kaktus Meja",
    category: "doodle",
    bgGradient: "from-emerald-50 to-lime-100",
    accent: "#16A34A",
  },
  {
    id: "doodle_helm",
    name: "Helm Proyek",
    category: "doodle",
    bgGradient: "from-amber-50 to-yellow-100",
    accent: "#D97706",
  },
  {
    id: "doodle_kamera",
    name: "Kamera Sketsa",
    category: "doodle",
    bgGradient: "from-teal-50 to-sky-100",
    accent: "#0D9488",
  },
  {
    id: "doodle_planet",
    name: "Planet Cincin",
    category: "doodle",
    bgGradient: "from-purple-100 to-indigo-100",
    accent: "#7C3AED",
  },

  // === 3. ROBOT / TOBOT (10) ===
  {
    id: "tobot_biru",
    name: "Tobot Guardian",
    category: "robot",
    bgGradient: "from-sky-100 to-blue-200",
    accent: "#0284C7",
  },
  {
    id: "gundam_rx",
    name: "Mecha RX Putih",
    category: "robot",
    bgGradient: "from-slate-100 to-sky-100",
    accent: "#DC2626",
  },
  {
    id: "cyber_cyan",
    name: "Cyber Bot Cyan",
    category: "robot",
    bgGradient: "from-cyan-100 to-slate-200",
    accent: "#06B6D4",
  },
  {
    id: "mecha_kuning",
    name: "Tobot Builder",
    category: "robot",
    bgGradient: "from-amber-100 to-yellow-200",
    accent: "#D97706",
  },
  {
    id: "neko_bot",
    name: "Neko Mecha",
    category: "robot",
    bgGradient: "from-pink-100 to-violet-100",
    accent: "#EC4899",
  },
  {
    id: "titan_merah",
    name: "Titan Merah",
    category: "robot",
    bgGradient: "from-rose-100 to-red-200",
    accent: "#E11D48",
  },
  {
    id: "drone_dpib",
    name: "Nano Drone DPIB",
    category: "robot",
    bgGradient: "from-indigo-100 to-cyan-100",
    accent: "#4F46E5",
  },
  {
    id: "astro_bot",
    name: "Astro Bot",
    category: "robot",
    bgGradient: "from-slate-200 to-indigo-100",
    accent: "#0F172A",
  },
  {
    id: "jade_sentinel",
    name: "Sentinel Hijau",
    category: "robot",
    bgGradient: "from-emerald-100 to-green-200",
    accent: "#059669",
  },
  {
    id: "arcade_bot",
    name: "Retro Arcade Bot",
    category: "robot",
    bgGradient: "from-violet-100 to-fuchsia-100",
    accent: "#9333EA",
  },
];

/**
 * Katalog terstruktur 24 Frame / Bingkai ala MOBA (10 Statis + 14 Beranimasi & Berkilau).
 */
export const MOBA_FRAME_CATALOG: readonly MobaFrameOption[] = [
  // === FRAME STATIS (10) ===
  {
    id: "classic_steel",
    name: "Baja Klasik",
    tier: "Statis",
    animated: false,
    effect: "static",
    ringBackground: "linear-gradient(135deg, #94A3B8, #475569, #CBD5E1)",
    innerBorder: "#E2E8F0",
    accentColor: "#64748B",
    glowColor: "rgba(100, 116, 139, 0.2)",
    badgeCorner: "hex",
  },
  {
    id: "bronze_rookie",
    name: "Perunggu Pejuang",
    tier: "Statis",
    animated: false,
    effect: "static",
    ringBackground: "linear-gradient(135deg, #F59E0B, #92400E, #D97706)",
    innerBorder: "#FDE68A",
    accentColor: "#B45309",
    glowColor: "rgba(180, 83, 9, 0.25)",
    badgeCorner: "wing",
  },
  {
    id: "silver_vanguard",
    name: "Perak Sentinel",
    tier: "Statis",
    animated: false,
    effect: "static",
    ringBackground: "linear-gradient(135deg, #F8FAFC, #94A3B8, #E2E8F0)",
    innerBorder: "#FFFFFF",
    accentColor: "#64748B",
    glowColor: "rgba(148, 163, 184, 0.3)",
    badgeCorner: "gem",
  },
  {
    id: "gold_commander",
    name: "Emas Komandan",
    tier: "Statis",
    animated: false,
    effect: "static",
    ringBackground: "linear-gradient(135deg, #FEF08A, #CA8A04, #FACC15)",
    innerBorder: "#FEF9C3",
    accentColor: "#EAB308",
    glowColor: "rgba(234, 179, 8, 0.3)",
    badgeCorner: "crown",
  },
  {
    id: "emerald_builder",
    name: "Zamrud Arsitek",
    tier: "Statis",
    animated: false,
    effect: "static",
    ringBackground: "linear-gradient(135deg, #6EE7B7, #047857, #10B981)",
    innerBorder: "#A7F3D0",
    accentColor: "#059669",
    glowColor: "rgba(16, 185, 129, 0.25)",
    badgeCorner: "gem",
  },
  {
    id: "cobalt_blueprint",
    name: "Kobalt DPIB",
    tier: "Statis",
    animated: false,
    effect: "static",
    ringBackground: "linear-gradient(135deg, #7DD3FC, #1D4ED8, #0284C7)",
    innerBorder: "#BAE6FD",
    accentColor: "#0284C7",
    glowColor: "rgba(2, 132, 199, 0.28)",
    badgeCorner: "hex",
  },
  {
    id: "crimson_valor",
    name: "Ksatria Crimson",
    tier: "Statis",
    animated: false,
    effect: "static",
    ringBackground: "linear-gradient(135deg, #FDA4AF, #BE123C, #EF4444)",
    innerBorder: "#FECDD3",
    accentColor: "#E11D48",
    glowColor: "rgba(225, 29, 72, 0.25)",
    badgeCorner: "wing",
  },
  {
    id: "amethyst_arcane",
    name: "Kecubung Mistis",
    tier: "Statis",
    animated: false,
    effect: "static",
    ringBackground: "linear-gradient(135deg, #D8B4FE, #6D28D9, #9333EA)",
    innerBorder: "#E9D5FF",
    accentColor: "#7C3AED",
    glowColor: "rgba(124, 58, 237, 0.25)",
    badgeCorner: "gem",
  },
  {
    id: "obsidian_shadow",
    name: "Obsidian Gelap",
    tier: "Statis",
    animated: false,
    effect: "static",
    ringBackground: "linear-gradient(135deg, #334155, #020617, #475569)",
    innerBorder: "#64748B",
    accentColor: "#0F172A",
    glowColor: "rgba(15, 23, 42, 0.35)",
    badgeCorner: "hex",
  },
  {
    id: "ivory_paladin",
    name: "Gading Paladin",
    tier: "Statis",
    animated: false,
    effect: "static",
    ringBackground: "linear-gradient(135deg, #FFFFFF, #FDE68A, #E2E8F0)",
    innerBorder: "#FEF3C7",
    accentColor: "#D97706",
    glowColor: "rgba(217, 119, 6, 0.22)",
    badgeCorner: "crown",
  },

  // === FRAME BERANIMASI & BERKILAU (14) ===
  {
    id: "mythic_aurora",
    name: "Mythic Aurora",
    tier: "Animasi Kilau",
    animated: true,
    effect: "spin_shimmer",
    ringBackground:
      "conic-gradient(from 0deg, #10B981, #06B6D4, #8B5CF6, #34D399, #10B981)",
    innerBorder: "#A7F3D0",
    accentColor: "#10B981",
    glowColor: "rgba(16, 185, 129, 0.48)",
    badgeCorner: "crown",
  },
  {
    id: "legend_solar",
    name: "Legend Surya",
    tier: "Animasi Kilau",
    animated: true,
    effect: "spin_shimmer",
    ringBackground:
      "conic-gradient(from 0deg, #FDE047, #F59E0B, #FFFBEB, #EA580C, #FDE047)",
    innerBorder: "#FEF08A",
    accentColor: "#F59E0B",
    glowColor: "rgba(245, 158, 11, 0.5)",
    badgeCorner: "crown",
  },
  {
    id: "cyber_neon_rgb",
    name: "Cyber Neon RGB",
    tier: "Animasi Kilau",
    animated: true,
    effect: "neon_rgb",
    ringBackground:
      "conic-gradient(from 0deg, #F43F5E, #F59E0B, #22C55E, #06B6D4, #8B5CF6, #F43F5E)",
    innerBorder: "#E0F2FE",
    accentColor: "#06B6D4",
    glowColor: "rgba(6, 182, 212, 0.52)",
    badgeCorner: "hex",
  },
  {
    id: "immortal_phoenix",
    name: "Immortal Phoenix",
    tier: "Animasi Kilau",
    animated: true,
    effect: "pulse_glint",
    ringBackground:
      "conic-gradient(from 45deg, #EF4444, #F59E0B, #FDE047, #B91C1C, #EF4444)",
    innerBorder: "#FED7AA",
    accentColor: "#EF4444",
    glowColor: "rgba(239, 68, 68, 0.52)",
    badgeCorner: "wing",
  },
  {
    id: "celestial_starlight",
    name: "Celestial Bintang",
    tier: "Animasi Kilau",
    animated: true,
    effect: "star_sparkle",
    ringBackground:
      "conic-gradient(from 0deg, #1D4ED8, #38BDF8, #E0F2FE, #6366F1, #1D4ED8)",
    innerBorder: "#BAE6FD",
    accentColor: "#38BDF8",
    glowColor: "rgba(56, 189, 248, 0.52)",
    badgeCorner: "star",
  },
  {
    id: "dragon_jade",
    name: "Naga Giok",
    tier: "Animasi Kilau",
    animated: true,
    effect: "pulse_glint",
    ringBackground:
      "conic-gradient(from 0deg, #059669, #34D399, #FDE047, #047857, #059669)",
    innerBorder: "#A7F3D0",
    accentColor: "#10B981",
    glowColor: "rgba(16, 185, 129, 0.48)",
    badgeCorner: "wing",
  },
  {
    id: "frost_valkyrie",
    name: "Frost Valkyrie",
    tier: "Animasi Kilau",
    animated: true,
    effect: "star_sparkle",
    ringBackground:
      "conic-gradient(from 0deg, #0284C7, #67E8F9, #FFFFFF, #38BDF8, #0284C7)",
    innerBorder: "#ECFEFF",
    accentColor: "#06B6D4",
    glowColor: "rgba(103, 232, 249, 0.55)",
    badgeCorner: "gem",
  },
  {
    id: "thunder_monarch",
    name: "Raja Petir",
    tier: "Animasi Kilau",
    animated: true,
    effect: "neon_rgb",
    ringBackground:
      "conic-gradient(from 0deg, #FACC15, #38BDF8, #FEF08A, #2563EB, #FACC15)",
    innerBorder: "#FEF9C3",
    accentColor: "#EAB308",
    glowColor: "rgba(234, 179, 8, 0.52)",
    badgeCorner: "star",
  },
  {
    id: "sakura_blossom",
    name: "Mekar Sakura",
    tier: "Animasi Kilau",
    animated: true,
    effect: "spin_shimmer",
    ringBackground:
      "conic-gradient(from 0deg, #F472B6, #FBCFE8, #C084FC, #FB7185, #F472B6)",
    innerBorder: "#FCE7F3",
    accentColor: "#EC4899",
    glowColor: "rgba(236, 72, 153, 0.45)",
    badgeCorner: "gem",
  },
  {
    id: "void_eclipse",
    name: "Gerhana Void",
    tier: "Animasi Kilau",
    animated: true,
    effect: "spin_shimmer",
    ringBackground:
      "conic-gradient(from 0deg, #4C1D95, #A855F7, #F472B6, #1E1B4B, #4C1D95)",
    innerBorder: "#DDD6FE",
    accentColor: "#8B5CF6",
    glowColor: "rgba(139, 92, 246, 0.52)",
    badgeCorner: "hex",
  },
  {
    id: "royal_imperial",
    name: "Imperial Agung",
    tier: "Animasi Kilau",
    animated: true,
    effect: "pulse_glint",
    ringBackground:
      "conic-gradient(from 0deg, #BE123C, #FACC15, #FFFBEB, #9F1239, #BE123C)",
    innerBorder: "#FEF08A",
    accentColor: "#E11D48",
    glowColor: "rgba(225, 29, 72, 0.48)",
    badgeCorner: "crown",
  },
  {
    id: "blueprint_hologram",
    name: "Hologram DPIB",
    tier: "Animasi Kilau",
    animated: true,
    effect: "pulse_glint",
    ringBackground:
      "conic-gradient(from 0deg, #0284C7, #38BDF8, #BAE6FD, #0369A1, #0284C7)",
    innerBorder: "#E0F2FE",
    accentColor: "#0EA5E9",
    glowColor: "rgba(14, 165, 233, 0.52)",
    badgeCorner: "hex",
  },
  {
    id: "prism_radiant",
    name: "Prisma Radian",
    tier: "Animasi Kilau",
    animated: true,
    effect: "neon_rgb",
    ringBackground:
      "conic-gradient(from 90deg, #38BDF8, #34D399, #FDE047, #FB7185, #A78BFA, #38BDF8)",
    innerBorder: "#FFFFFF",
    accentColor: "#8B5CF6",
    glowColor: "rgba(167, 139, 250, 0.52)",
    badgeCorner: "gem",
  },
  {
    id: "supreme_diamond",
    name: "Supreme Berlian",
    tier: "Animasi Kilau",
    animated: true,
    effect: "star_sparkle",
    ringBackground:
      "conic-gradient(from 0deg, #E2E8F0, #38BDF8, #FDE047, #FFFFFF, #94A3B8, #E2E8F0)",
    innerBorder: "#FFFFFF",
    accentColor: "#38BDF8",
    glowColor: "rgba(56, 189, 248, 0.55)",
    badgeCorner: "crown",
  },
];

export const DEFAULT_AVATAR_ID = "cat_hetero";
export const DEFAULT_FRAME_ID = "cobalt_blueprint";

export function getAvatarById(id?: string | null): AvatarOption {
  if (id) {
    const found = AVATAR_CATALOG.find((item) => item.id === id);
    if (found) return found;
  }
  return AVATAR_CATALOG[0];
}

export function getMobaFrameById(id?: string | null): MobaFrameOption {
  if (id) {
    const found = MOBA_FRAME_CATALOG.find((item) => item.id === id);
    if (found) return found;
  }
  return (
    MOBA_FRAME_CATALOG.find((item) => item.id === DEFAULT_FRAME_ID) ??
    MOBA_FRAME_CATALOG[0]
  );
}
