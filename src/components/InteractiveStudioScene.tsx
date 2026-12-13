"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  playBooksFallSound,
  playCatSound,
  playChairSwivelSound,
  playClockAlarmSound,
  playDrawerSlideSound,
  playGundamJetSound,
  playHotWheelsDriftSound,
  playLampSwitchSound,
  playLaptopPowerSound,
  playPaperCrinkleSound,
  playWaterSplashSound,
} from "@/lib/studio-audio";

interface InteractiveStudioSceneProps {
  isNight: boolean;
  onToggleNight: () => void;
}

type CatAction = "purr" | "meow" | "lick";

interface CarDriftState {
  x: number;
  y: number;
  yawDeg: number;
  skidding: boolean;
  smokeOpacity: number;
  skidPoints: Array<[number, number]>;
  skidOpacity: number;
}

interface ShelfBookSpec {
  id: string;
  u1: number;
  u2: number;
  v1: number;
  v2: number;
  z1: number;
  z2: number;
  topFill: string;
  leftFill: string;
  rightFill: string;
  fallDu: number;
  fallDv: number;
  fallRot: number;
}

const SHELF_BOOKS: ShelfBookSpec[] = [
  // Rak tengah
  {
    id: "m1",
    u1: -171,
    u2: -164,
    v1: 24,
    v2: 47,
    z1: 52,
    z2: 73,
    topFill: "#818CF8",
    leftFill: "#6366F1",
    rightFill: "#4F46E5",
    fallDu: -8,
    fallDv: 38,
    fallRot: -18,
  },
  {
    id: "m2",
    u1: -163,
    u2: -157,
    v1: 25,
    v2: 47,
    z1: 52,
    z2: 70,
    topFill: "#2DD4BF",
    leftFill: "#14B8A6",
    rightFill: "#0D9488",
    fallDu: -2,
    fallDv: 46,
    fallRot: 14,
  },
  {
    id: "m3",
    u1: -156,
    u2: -149,
    v1: 24,
    v2: 47,
    z1: 52,
    z2: 74,
    topFill: "#FDA4AF",
    leftFill: "#FB7185",
    rightFill: "#E11D48",
    fallDu: 5,
    fallDv: 41,
    fallRot: -12,
  },
  {
    id: "m4",
    u1: -148,
    u2: -141,
    v1: 26,
    v2: 46,
    z1: 52,
    z2: 68,
    topFill: "#E2E8F0",
    leftFill: "#CBD5E1",
    rightFill: "#94A3B8",
    fallDu: 11,
    fallDv: 44,
    fallRot: 16,
  },
  // Rak atas
  {
    id: "t1",
    u1: -171,
    u2: -164,
    v1: 24,
    v2: 47,
    z1: 88,
    z2: 107,
    topFill: "#38BDF8",
    leftFill: "#0284C7",
    rightFill: "#0369A1",
    fallDu: -12,
    fallDv: 56,
    fallRot: 22,
  },
  {
    id: "t2",
    u1: -163,
    u2: -157,
    v1: 25,
    v2: 47,
    z1: 88,
    z2: 104,
    topFill: "#FBBF24",
    leftFill: "#F59E0B",
    rightFill: "#D97706",
    fallDu: -4,
    fallDv: 64,
    fallRot: -20,
  },
  {
    id: "t3",
    u1: -156,
    u2: -149,
    v1: 24,
    v2: 47,
    z1: 88,
    z2: 108,
    topFill: "#34D399",
    leftFill: "#10B981",
    rightFill: "#059669",
    fallDu: 6,
    fallDv: 59,
    fallRot: 16,
  },
  {
    id: "t4",
    u1: -148,
    u2: -141,
    v1: 25,
    v2: 47,
    z1: 88,
    z2: 105,
    topFill: "#A78BFA",
    leftFill: "#8B5CF6",
    rightFill: "#7C3AED",
    fallDu: 14,
    fallDv: 53,
    fallRot: -24,
  },
  {
    id: "t5",
    u1: -140,
    u2: -134,
    v1: 26,
    v2: 47,
    z1: 88,
    z2: 102,
    topFill: "#FB923C",
    leftFill: "#F97316",
    rightFill: "#EA580C",
    fallDu: 20,
    fallDv: 66,
    fallRot: 19,
  },
  {
    id: "t6",
    u1: -132,
    u2: -118,
    v1: 26,
    v2: 46,
    z1: 88,
    z2: 94,
    topFill: "#93C5FD",
    leftFill: "#60A5FA",
    rightFill: "#3B82F6",
    fallDu: 26,
    fallDv: 51,
    fallRot: -10,
  },
  {
    id: "t7",
    u1: -131,
    u2: -119,
    v1: 27,
    v2: 45,
    z1: 94,
    z2: 99,
    topFill: "#FDE68A",
    leftFill: "#FBBF24",
    rightFill: "#D97706",
    fallDu: 28,
    fallDv: 59,
    fallRot: 15,
  },
];

// Urutan gambar bawah ke atas agar Painter's Order saat laci terbuka tetap rapi
const DRAWER_SLOTS = [
  { index: 2, label: "Laci Bawah", z1: 4, z2: 19.5 },
  { index: 1, label: "Laci Tengah", z1: 22.5, z2: 38.5 },
  { index: 0, label: "Laci Atas", z1: 41.5, z2: 58 },
] as const;

const KEYBOARD_COLUMNS: Array<[number, number]> = [
  [14, 20],
  [20, 26],
  [26, 32],
  [32, 38],
  [38, 44],
  [44, 50],
];

// Proyeksi 3D Isometri 2:1 Tampak Burung (konsisten pada satu bidang studio)
const OX = 505;
const OY = 248;
const SVG_VIEWBOX_MIN_Y = -14;
const SVG_VIEWBOX_WIDTH = 860;
const SVG_VIEWBOX_HEIGHT = 474;

function iso(u: number, v: number, z = 0): [number, number] {
  return [OX + (u - v), OY + (u + v) * 0.5 - z];
}

function pts(points: Array<[number, number]>): string {
  return points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/**
 * Menggambar prisma kotak 3D isometrik rapi (sisi kiri/+v, sisi kanan/+u, sisi atas).
 */
function IsoBox({
  u1,
  u2,
  v1,
  v2,
  z1,
  z2,
  topFill,
  leftFill,
  rightFill,
  stroke = "#1E293B",
  strokeWidth = 1.5,
}: {
  u1: number;
  u2: number;
  v1: number;
  v2: number;
  z1: number;
  z2: number;
  topFill: string;
  leftFill: string;
  rightFill: string;
  stroke?: string;
  strokeWidth?: number;
}) {
  const top = pts([
    iso(u1, v1, z2),
    iso(u2, v1, z2),
    iso(u2, v2, z2),
    iso(u1, v2, z2),
  ]);
  const left = pts([
    iso(u1, v2, z2),
    iso(u2, v2, z2),
    iso(u2, v2, z1),
    iso(u1, v2, z1),
  ]);
  const right = pts([
    iso(u2, v1, z2),
    iso(u2, v2, z2),
    iso(u2, v2, z1),
    iso(u2, v1, z1),
  ]);

  return (
    <g stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round">
      <polygon points={left} fill={leftFill} />
      <polygon points={right} fill={rightFill} />
      <polygon points={top} fill={topFill} />
    </g>
  );
}

function GundamArtwork({
  isNight,
  flying = false,
}: {
  isNight: boolean;
  flying?: boolean;
}) {
  return (
    <g>
      {flying && (
        <g className="animate-thruster">
          <path d="M26 66 L30 81 L34 66 Z" fill="#38BDF8" />
          <path d="M40 66 L44 81 L48 66 Z" fill="#38BDF8" />
          <path d="M28 66 L30 75 L32 66 Z" fill="#FEF08A" />
          <path d="M42 66 L44 75 L46 66 Z" fill="#FEF08A" />
        </g>
      )}
      <path
        d="M20 28 L8 20 L14 42 L23 40 Z"
        fill="#1D4ED8"
        stroke="#0F172A"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M54 28 L66 20 L60 42 L51 40 Z"
        fill="#1D4ED8"
        stroke="#0F172A"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <rect
        x="26"
        y="50"
        width="8.5"
        height="15"
        rx="2"
        fill="#F8FAFC"
        stroke="#0F172A"
        strokeWidth="1.5"
      />
      <rect
        x="39.5"
        y="50"
        width="8.5"
        height="15"
        rx="2"
        fill="#F8FAFC"
        stroke="#0F172A"
        strokeWidth="1.5"
      />
      <path
        d="M24 63 H36 V68 H23 Z"
        fill="#DC2626"
        stroke="#0F172A"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M38 63 H51 V68 H38 Z"
        fill="#DC2626"
        stroke="#0F172A"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <rect
        x="25"
        y="43"
        width="24"
        height="8"
        rx="2"
        fill="#E2E8F0"
        stroke="#0F172A"
        strokeWidth="1.5"
      />
      <rect x="34" y="44" width="6" height="6" rx="1" fill="#F59E0B" />
      <rect
        x="23"
        y="26"
        width="28"
        height="18"
        rx="3"
        fill="#2563EB"
        stroke="#0F172A"
        strokeWidth="1.6"
      />
      <path
        d="M28 32 H34 M40 32 H46"
        stroke="#FBBF24"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <rect x="33" y="36" width="8" height="5" rx="1" fill="#DC2626" />
      <rect
        x="16"
        y="26"
        width="7"
        height="11"
        rx="2"
        fill="#F8FAFC"
        stroke="#0F172A"
        strokeWidth="1.5"
      />
      <rect
        x="51"
        y="26"
        width="7"
        height="11"
        rx="2"
        fill="#F8FAFC"
        stroke="#0F172A"
        strokeWidth="1.5"
      />
      <rect
        x="28"
        y="11"
        width="18"
        height="14"
        rx="3.5"
        fill="#FFFFFF"
        stroke="#0F172A"
        strokeWidth="1.6"
      />
      <rect
        x="31"
        y="16.5"
        width="12"
        height="3.8"
        rx="1.5"
        fill={isNight || flying ? "#38BDF8" : "#0284C7"}
      />
      <path
        d="M37 13 L22 3 L28 13 L37 11 L46 13 L52 3 Z"
        fill="#FBBF24"
        stroke="#0F172A"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <rect x="35" y="8" width="4" height="5" rx="1" fill="#DC2626" />
    </g>
  );
}

function HotWheelsArtwork({ isNight }: { isNight: boolean }) {
  return (
    <g>
      {/* Bayangan kolong mobil */}
      <ellipse cx="44" cy="34" rx="34" ry="5" fill="#0F172A" opacity="0.28" />
      {isNight && (
        <path d="M80 21 L92 15 L92 27 Z" fill="#FEF08A" opacity="0.82" />
      )}
      <path d="M7 17 L13 10 H21 L18 17 Z" fill="#1E293B" />
      <path
        d="M9 25 L12 17 H26 L36 10 H57 L68 17 L79 19 C82 20 84 23 83 26 L81 28 H9 Z"
        fill="#EF4444"
        stroke="#0F172A"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M33 17 L39 12 H54 L62 17 Z"
        fill="#BAE6FD"
        stroke="#0F172A"
        strokeWidth="1.2"
      />
      <path d="M22 22 H56 L49 25 H18 Z" fill="#FBBF24" />
      <rect x="78" y="20" width="4" height="3" rx="1" fill="#FEF08A" />
      <circle
        cx="23"
        cy="29"
        r="6.5"
        fill="#0F172A"
        stroke="#334155"
        strokeWidth="1.4"
      />
      <circle cx="23" cy="29" r="2.8" fill="#CBD5E1" />
      <circle
        cx="65"
        cy="29"
        r="6.5"
        fill="#0F172A"
        stroke="#334155"
        strokeWidth="1.4"
      />
      <circle cx="65" cy="29" r="2.8" fill="#CBD5E1" />
    </g>
  );
}

/**
 * Mengonversi koordinat layar laptop ternormalisasi su [0..1], sz [0..1]
 * ke proyeksi 3D isometrik bidang layar yang miring.
 */
function screenPt(su: number, sz: number): [number, number] {
  const u = 11.5 + su * 43;
  const v = 43.1 - sz * 8.1;
  const z = 71.2 + sz * 28.2;
  return iso(u, v, z);
}

function screenPts(coords: Array<[number, number]>): string {
  return pts(coords.map(([su, sz]) => screenPt(su, sz)));
}

/**
 * Mengonversi koordinat ternormalisasi poster sv [0..1], sz [0..1]
 * ke proyeksi 3D isometrik pada dinding kiri studio yang kosong.
 */
function posterPt(
  sv: number,
  sz: number,
  dv = 0,
  dz = 0
): [number, number] {
  const u = -199.2;
  const v = 82 + sv * 64 + dv;
  const z = 40 + sz * 66 + dz;
  return iso(u, v, z);
}

function posterPts(
  coords: Array<[number, number]>,
  dv = 0,
  dz = 0
): string {
  return pts(coords.map(([sv, sz]) => posterPt(sv, sz, dv, dz)));
}

export default function InteractiveStudioScene({
  isNight,
  onToggleNight,
}: InteractiveStudioSceneProps) {
  const [muted, setMuted] = useState(false);

  // State Kucing Putih Heterochromia
  const [catAction, setCatAction] = useState<CatAction | null>(null);
  const [catBubble, setCatBubble] = useState<string | null>(null);
  const catTimerRef = useRef<number | null>(null);
  const lastCatActionRef = useRef<CatAction | null>(null);

  // State Pot Tanaman 4 Tahap (0 = Tunas, 1 = Daun Muda, 2 = Rimbun/Kuncup, 3 = Bunga Panen)
  const [plantStage, setPlantStage] = useState<number>(0);
  const [watering, setWatering] = useState(false);
  const [flowerFalling, setFlowerFalling] = useState(false);
  const [plantLabel, setPlantLabel] = useState<string | null>(null);
  const plantTimerRef = useRef<number | null>(null);
  const waterTimerRef = useRef<number | null>(null);

  // State Laptop (Toggle Nyala / Mati layar rumah doodle & lampu keyboard)
  const [laptopOn, setLaptopOn] = useState(true);

  // State Kursi Gaming
  const [chairSpinning, setChairSpinning] = useState(false);
  const chairTimerRef = useRef<number | null>(null);

  // State Jam Weker Real-time
  const [showClockPanel, setShowClockPanel] = useState(false);
  const [clockRinging, setClockRinging] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const clockTimerRef = useRef<number | null>(null);

  // State Robot Gundam terbang
  const gundamSlotRef = useRef<SVGGElement | null>(null);
  const [flyingGundam, setFlyingGundam] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
    opacity: number;
  } | null>(null);
  const gundamRafRef = useRef<number>(0);

  // State Mobil Hot Wheels drift di dalam area studio
  const [carDrift, setCarDrift] = useState<CarDriftState | null>(null);
  const carRafRef = useRef<number>(0);

  // State Poster Kertas Doodle Drafter di dinding kiri
  const [posterWiggle, setPosterWiggle] = useState(false);
  const [posterFall, setPosterFall] = useState<{
    dv: number;
    dz: number;
    rotDeg: number;
  } | null>(null);
  const posterStreakRef = useRef<{ count: number; lastTime: number }>({
    count: 0,
    lastTime: 0,
  });
  const posterWiggleTimerRef = useRef<number | null>(null);
  const posterRafRef = useRef<number>(0);

  // State Deretan Buku di Rak Buku (bergetar -> jatuh semua -> kembali rapi)
  const [booksAnimProgress, setBooksAnimProgress] = useState<number | null>(
    null
  );
  const booksRafRef = useRef<number>(0);

  // State 3 Laci di Bawah Meja (keluar/masuk satu per satu sesuai klik)
  const [drawerOpen, setDrawerOpen] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);
  const [drawerOffsets, setDrawerOffsets] = useState<[number, number, number]>([
    0, 0, 0,
  ]);
  const drawerTargetsRef = useRef<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);
  const drawerOffsetsRef = useRef<[number, number, number]>([0, 0, 0]);
  const drawerRafRef = useRef<number>(0);

  useEffect(() => {
    if (!showClockPanel) return;
    setNow(new Date());
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(interval);
  }, [showClockPanel]);

  useEffect(() => {
    return () => {
      if (catTimerRef.current) window.clearTimeout(catTimerRef.current);
      if (plantTimerRef.current) window.clearTimeout(plantTimerRef.current);
      if (waterTimerRef.current) window.clearTimeout(waterTimerRef.current);
      if (chairTimerRef.current) window.clearTimeout(chairTimerRef.current);
      if (clockTimerRef.current) window.clearTimeout(clockTimerRef.current);
      if (posterWiggleTimerRef.current)
        window.clearTimeout(posterWiggleTimerRef.current);
      if (gundamRafRef.current) window.cancelAnimationFrame(gundamRafRef.current);
      if (carRafRef.current) window.cancelAnimationFrame(carRafRef.current);
      if (posterRafRef.current) window.cancelAnimationFrame(posterRafRef.current);
      if (booksRafRef.current) window.cancelAnimationFrame(booksRafRef.current);
      if (drawerRafRef.current) window.cancelAnimationFrame(drawerRafRef.current);
    };
  }, []);

  function onEnterKey(e: KeyboardEvent, handler: () => void) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handler();
    }
  }

  function handleLampClick() {
    playLampSwitchSound(!isNight, muted);
    onToggleNight();
  }

  function handleCatClick() {
    const actions: CatAction[] = ["purr", "meow", "lick"];
    const pool = actions.filter((a) => a !== lastCatActionRef.current);
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    lastCatActionRef.current = chosen;

    setCatAction(chosen);
    setCatBubble(
      chosen === "purr"
        ? "prrr..."
        : chosen === "meow"
        ? "Meow~"
        : "slurp slurp"
    );
    playCatSound(chosen, muted);

    if (catTimerRef.current) window.clearTimeout(catTimerRef.current);
    catTimerRef.current = window.setTimeout(() => {
      setCatAction(null);
      setCatBubble(null);
    }, 2400);
  }

  function handlePlantClick() {
    if (flowerFalling) return;

    setWatering(true);
    if (waterTimerRef.current) window.clearTimeout(waterTimerRef.current);
    waterTimerRef.current = window.setTimeout(() => setWatering(false), 950);

    if (plantStage < 2) {
      const next = plantStage + 1;
      setPlantStage(next);
      setPlantLabel(
        next === 1
          ? "Tahap 2: Batang & daun muda"
          : "Tahap 3: Rimbun siap berbunga"
      );
      playWaterSplashSound(false, muted);
      if (plantTimerRef.current) window.clearTimeout(plantTimerRef.current);
      plantTimerRef.current = window.setTimeout(() => setPlantLabel(null), 2100);
      return;
    }

    if (plantStage === 2) {
      // Tahap 4 (Panen): Bunga mekar indah, lalu jatuh lembut ke samping pot, lalu kembali ke Tahap 1
      setPlantStage(3);
      setPlantLabel("Tahap 4: Bunga mekar! Panen...");
      playWaterSplashSound(true, muted);

      if (plantTimerRef.current) window.clearTimeout(plantTimerRef.current);
      plantTimerRef.current = window.setTimeout(() => {
        setFlowerFalling(true);
        setPlantLabel("Bunga jatuh & mulai tanam lagi!");
        plantTimerRef.current = window.setTimeout(() => {
          setFlowerFalling(false);
          setPlantStage(0);
          plantTimerRef.current = window.setTimeout(
            () => setPlantLabel(null),
            1600
          );
        }, 1250);
      }, 1300);
      return;
    }

    // Jika diklik saat bunga sedang mekar sebelum jatuh
    playWaterSplashSound(false, muted);
  }

  function handleLaptopToggle() {
    const nextOn = !laptopOn;
    setLaptopOn(nextOn);
    playLaptopPowerSound(nextOn, muted);
  }

  function handleChairClick() {
    setChairSpinning(true);
    playChairSwivelSound(muted);
    if (chairTimerRef.current) window.clearTimeout(chairTimerRef.current);
    chairTimerRef.current = window.setTimeout(
      () => setChairSpinning(false),
      600
    );
  }

  function handleClockClick() {
    setNow(new Date());
    setShowClockPanel((prev) => !prev);
    setClockRinging(true);
    playClockAlarmSound(muted);
    if (clockTimerRef.current) window.clearTimeout(clockTimerRef.current);
    clockTimerRef.current = window.setTimeout(() => setClockRinging(false), 1200);
  }

  function handleGundamClick() {
    if (flyingGundam || !gundamSlotRef.current) return;
    playGundamJetSound(muted);

    const startRect = gundamSlotRef.current.getBoundingClientRect();
    const startTime = performance.now();
    const duration = 2700;

    const easeIn = (t: number) => t * t * t;
    const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

    const step = (timestamp: number) => {
      const p = Math.min(1, (timestamp - startTime) / duration);
      const currentTarget =
        gundamSlotRef.current?.getBoundingClientRect() ?? startRect;

      if (p < 0.42) {
        const t = easeIn(p / 0.42);
        const top = startRect.top + (-130 - startRect.top) * t;
        const opacity =
          p / 0.42 > 0.7 ? Math.max(0, 1 - (p / 0.42 - 0.7) / 0.3) : 1;
        setFlyingGundam({
          left: currentTarget.left,
          top,
          width: currentTarget.width,
          height: currentTarget.height,
          opacity,
        });
      } else if (p < 0.56) {
        setFlyingGundam({
          left: currentTarget.left,
          top: -140,
          width: currentTarget.width,
          height: currentTarget.height,
          opacity: 0,
        });
      } else {
        const t = easeOut((p - 0.56) / 0.44);
        const top = -130 + (currentTarget.top - -130) * t;
        const opacity = Math.min(1, ((p - 0.56) / 0.44) * 2.5);
        setFlyingGundam({
          left: currentTarget.left,
          top,
          width: currentTarget.width,
          height: currentTarget.height,
          opacity,
        });
      }

      if (p < 1) {
        gundamRafRef.current = window.requestAnimationFrame(step);
      } else {
        setFlyingGundam(null);
      }
    };

    gundamRafRef.current = window.requestAnimationFrame(step);
  }

  function handleCarClick() {
    if (carDrift || booksAnimProgress !== null) return;
    playHotWheelsDriftSound(muted);

    const startTime = performance.now();
    const duration = 2250;
    const skidTrail: Array<[number, number]> = [];

    const step = (timestamp: number) => {
      const p = Math.min(1, (timestamp - startTime) / duration);

      let u = -144;
      let v = 42;
      let z = 12;
      let yawDeg = 12;
      let skidding = false;
      let smokeOpacity = 0;

      if (p < 0.2) {
        // Fase 1: Keluar dari rak bawah ke lantai depan rak
        const t = smoothstep(p / 0.2);
        u = lerp(-144, -132, t);
        v = lerp(42, 82, t);
        z = lerp(12, 0, Math.min(1, t * 1.4));
        yawDeg = lerp(12, 34, t);
      } else if (p < 0.42) {
        // Fase 2: Drift kanan-depan dengan sudut oversteer
        const t = smoothstep((p - 0.2) / 0.22);
        u = lerp(-132, -104, t);
        v = lerp(82, 114, t);
        z = 0;
        yawDeg = lerp(34, -26, t);
        skidding = true;
        smokeOpacity = 0.78;
      } else if (p < 0.68) {
        // Fase 3: Counter-steer S-drift ke kiri area lantai studio
        const t = smoothstep((p - 0.42) / 0.26);
        u = lerp(-104, -158, t);
        v = lerp(114, 132, Math.sin(t * Math.PI) * 0.5 + t * 0.5);
        z = 0;
        yawDeg = lerp(-26, 28, t);
        skidding = true;
        smokeOpacity = 0.85;
      } else if (p < 0.86) {
        // Fase 4: Meluruskan haluan & kembali menuju depan rak
        const t = smoothstep((p - 0.68) / 0.18);
        u = lerp(-158, -146, t);
        v = lerp(123, 66, t);
        z = lerp(0, 8, t);
        yawDeg = lerp(28, -8, t);
        skidding = t < 0.45;
        smokeOpacity = t < 0.45 ? 0.45 : 0;
      } else {
        // Fase 5: Masuk & parkir rapi kembali ke posisi awal di dalam rak
        const t = smoothstep((p - 0.86) / 0.14);
        u = lerp(-146, -144, t);
        v = lerp(66, 42, t);
        z = lerp(8, 12, t);
        yawDeg = lerp(-8, 12, t);
      }

      const [x, y] = iso(u, v, z);
      if (skidding) {
        const last = skidTrail[skidTrail.length - 1];
        if (!last || Math.hypot(x - last[0], y - last[1]) > 3) {
          skidTrail.push([x, y]);
        }
      }

      const skidOpacity =
        p > 0.78 ? Math.max(0, 1 - (p - 0.78) / 0.22) * 0.55 : 0.55;

      setCarDrift({
        x,
        y,
        yawDeg,
        skidding,
        smokeOpacity,
        skidPoints: [...skidTrail],
        skidOpacity,
      });

      if (p < 1) {
        carRafRef.current = window.requestAnimationFrame(step);
      } else {
        setCarDrift(null);
      }
    };

    carRafRef.current = window.requestAnimationFrame(step);
  }

  function handlePosterClick() {
    playPaperCrinkleSound(muted);
    if (posterFall) return;

    const nowMs = performance.now();
    const prev = posterStreakRef.current;
    const nextCount = nowMs - prev.lastTime < 1800 ? prev.count + 1 : 1;
    posterStreakRef.current = { count: nextCount, lastTime: nowMs };

    if (nextCount < 3) {
      setPosterWiggle(false);
      window.requestAnimationFrame(() => setPosterWiggle(true));
      if (posterWiggleTimerRef.current) {
        window.clearTimeout(posterWiggleTimerRef.current);
      }
      posterWiggleTimerRef.current = window.setTimeout(
        () => setPosterWiggle(false),
        340
      );
      return;
    }

    posterStreakRef.current = { count: 0, lastTime: 0 };
    setPosterWiggle(false);

    const startTime = performance.now();
    const duration = 2100;

    const step = (timestamp: number) => {
      const p = Math.min(1, (timestamp - startTime) / duration);
      let dv = 0;
      let dz = 0;
      let rotDeg = 0;

      if (p < 0.36) {
        const t = smoothstep(p / 0.36);
        dv = lerp(0, 14, t);
        dz = lerp(0, -40, t * t);
        rotDeg = Math.sin(t * Math.PI * 2.5) * 9 - t * 8;
      } else if (p < 0.62) {
        dv = 14;
        dz = -40;
        rotDeg = -8;
      } else {
        const t = smoothstep((p - 0.62) / 0.38);
        dv = lerp(14, 0, t);
        dz = lerp(-40, 0, t);
        rotDeg = lerp(-8, 0, t);
      }

      setPosterFall({ dv, dz, rotDeg });

      if (p < 1) {
        posterRafRef.current = window.requestAnimationFrame(step);
      } else {
        setPosterFall(null);
      }
    };

    posterRafRef.current = window.requestAnimationFrame(step);
  }

  function handleBooksClick() {
    if (booksAnimProgress !== null || carDrift) return;
    playBooksFallSound(muted);

    const startTime = performance.now();
    const duration = 2450;

    const step = (timestamp: number) => {
      const p = Math.min(1, (timestamp - startTime) / duration);
      setBooksAnimProgress(p);

      if (p < 1) {
        booksRafRef.current = window.requestAnimationFrame(step);
      } else {
        setBooksAnimProgress(null);
      }
    };

    booksRafRef.current = window.requestAnimationFrame(step);
  }

  function handleDrawerToggle(index: number) {
    const nextTargets: [boolean, boolean, boolean] = [
      ...drawerTargetsRef.current,
    ] as [boolean, boolean, boolean];
    nextTargets[index] = !nextTargets[index];
    drawerTargetsRef.current = nextTargets;
    setDrawerOpen(nextTargets);
    playDrawerSlideSound(nextTargets[index], muted);

    if (drawerRafRef.current) {
      window.cancelAnimationFrame(drawerRafRef.current);
    }

    const animateDrawers = () => {
      const current = [...drawerOffsetsRef.current] as [number, number, number];
      let moving = false;

      for (let i = 0; i < 3; i++) {
        const target = drawerTargetsRef.current[i] ? 23 : 0;
        const diff = target - current[i];
        if (Math.abs(diff) > 0.15) {
          current[i] += diff * 0.22;
          moving = true;
        } else {
          current[i] = target;
        }
      }

      drawerOffsetsRef.current = current;
      setDrawerOffsets(current);

      if (moving) {
        drawerRafRef.current = window.requestAnimationFrame(animateDrawers);
      } else {
        drawerRafRef.current = 0;
      }
    };

    drawerRafRef.current = window.requestAnimationFrame(animateDrawers);
  }

  function renderShelfBook(book: ShelfBookSpec, idx: number) {
    const p = booksAnimProgress;
    let du = 0;
    let dv = 0;
    let dz = 0;
    let rot = 0;

    if (p !== null) {
      if (p < 0.28) {
        // Fase getar sebelum jatuh
        du = Math.sin(p * 74 + idx * 1.35) * 1.9;
        dz = Math.abs(Math.cos(p * 58 + idx * 0.9)) * 1.3;
        rot = Math.sin(p * 64 + idx) * 4.2;
      } else if (p < 0.58) {
        // Fase jatuh ke lantai dengan jeda mikro per buku
        const delay = (idx % 4) * 0.04;
        const rawT = Math.max(0, Math.min(1, (p - 0.28 - delay) / (0.3 - delay)));
        const t = smoothstep(rawT);
        du = lerp(0, book.fallDu, t);
        dv = lerp(0, book.fallDv, t);
        dz = lerp(0, -book.z1, rawT * rawT);
        rot = lerp(0, book.fallRot, t);
      } else if (p < 0.74) {
        // Diam sejenak di lantai
        du = book.fallDu;
        dv = book.fallDv;
        dz = -book.z1;
        rot = book.fallRot;
      } else {
        // Kembali tersusun rapi ke rak buku
        const t = smoothstep((p - 0.74) / 0.26);
        du = lerp(book.fallDu, 0, t);
        dv = lerp(book.fallDv, 0, t);
        dz = lerp(-book.z1, 0, t);
        rot = lerp(book.fallRot, 0, t);
      }
    }

    const [bx, by] = iso(
      (book.u1 + book.u2) / 2 + du,
      (book.v1 + book.v2) / 2 + dv,
      book.z1 + dz
    );

    return (
      <g
        key={book.id}
        transform={
          rot !== 0
            ? `rotate(${rot.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)})`
            : undefined
        }
      >
        <IsoBox
          u1={book.u1 + du}
          u2={book.u2 + du}
          v1={book.v1 + dv}
          v2={book.v2 + dv}
          z1={book.z1 + dz}
          z2={book.z2 + dz}
          topFill={book.topFill}
          leftFill={book.leftFill}
          rightFill={book.rightFill}
          strokeWidth={1.1}
        />
      </g>
    );
  }

  // Koordinat Poligon Isometrik Kunci untuk Clipping & Penempatan Presisi
  const floorPoly = pts([
    iso(-200, -10, 0),
    iso(205, -10, 0),
    iso(205, 175, 0),
    iso(-200, 175, 0),
  ]);
  const studioClipPoly = pts([
    iso(-200, -10, 145),
    iso(205, -10, 145),
    iso(205, 175, 0),
    iso(-200, 175, 0),
  ]);
  const deskSurfacePoly = pts([
    iso(-78, 12, 66),
    iso(138, 12, 66),
    iso(138, 92, 66),
    iso(-78, 92, 66),
  ]);
  const shelfTopBayPoly = pts([
    iso(-174, 52, 88),
    iso(-114, 52, 88),
    iso(-114, 52, 118),
    iso(-174, 52, 118),
  ]);
  const keyboardAreaPoly = pts([
    iso(14, 51, 68.5),
    iso(50, 51, 68.5),
    iso(50, 66, 68.5),
    iso(14, 66, 68.5),
  ]);
  const [kbGradStartX, kbGradStartY] = iso(14, 58.5, 68.5);
  const [kbGradEndX, kbGradEndY] = iso(50, 58.5, 68.5);

  const booksFallingForeground =
    booksAnimProgress !== null &&
    booksAnimProgress >= 0.28 &&
    booksAnimProgress <= 0.94;
  const carLocked = booksAnimProgress !== null;

  // Posisi layar untuk komponen SVG tersemat
  const [gundamAnchorX, gundamAnchorY] = iso(-144, 30, 124);
  const [carAnchorX, carAnchorY] = iso(-144, 42, 12);
  const [catX, catY] = iso(-48, 56, 66);

  // Jam weker di depan-kanan meja & Lampu belajar di belakang-kanan meja (terpisah jelas)
  const [clockX, clockY] = iso(94, 72, 66);
  const [lampBaseX, lampBaseY] = iso(122, 24, 66);
  const [lampJointX, lampJointY] = iso(130, 22, 102);
  const [lampHeadX, lampHeadY] = iso(108, 28, 120);

  const [plantX, plantY] = iso(172, 62, 0);

  // Koordinat 5 kaki bintang kursi gaming isometrik
  const chairCenterBase = iso(34, 127, 8);
  const chairWheelEnds = [
    iso(34, 105, 3),
    iso(56, 122, 3),
    iso(47, 147, 3),
    iso(21, 147, 3),
    iso(12, 122, 3),
  ];

  // Persentase posisi gelembung kucing agar menempel tepat di atas kucing putih
  const catBubbleLeftPct = (catX / SVG_VIEWBOX_WIDTH) * 100;
  const catBubbleTopPct =
    ((catY - 46 - SVG_VIEWBOX_MIN_Y) / SVG_VIEWBOX_HEIGHT) * 100;

  const formattedDay = now
    ? new Intl.DateTimeFormat("id-ID", { weekday: "long" }).format(now)
    : "";
  const formattedDate = now
    ? new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(now)
    : "";
  const formattedTime = now
    ? new Intl.DateTimeFormat("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(now)
    : "";

  return (
    <>
      <section
        aria-label="Studio Kerja 3D Isometrik DPIB"
        className={`relative z-10 mx-auto max-w-4xl px-4 pt-2 pb-1 sm:px-6 ${
          isNight ? "text-slate-100" : "text-slate-900"
        }`}
      >
        <div className="relative bg-transparent">
          {/* Kontrol suara ringkas di pojok kanan atas tanpa panel kotak */}
          <div className="mb-1 flex items-center justify-end">
            <button
              type="button"
              onClick={() => setMuted((prev) => !prev)}
              aria-label={muted ? "Aktifkan efek suara" : "Bisukan efek suara"}
              className={`studio-interactive-obj inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold backdrop-blur-xs transition ${
                isNight
                  ? "border-slate-700/80 bg-slate-900/60 text-slate-200 hover:bg-slate-800/80"
                  : "border-slate-200/90 bg-white/75 text-slate-700 hover:bg-white"
              }`}
            >
              {muted ? (
                <>
                  <svg
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="h-3.5 w-3.5 text-rose-500"
                  >
                    <path d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z" />
                  </svg>
                  Suara: Bisu
                </>
              ) : (
                <>
                  <svg
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="h-3.5 w-3.5 text-sky-500"
                  >
                    <path d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z" />
                  </svg>
                  Suara: Aktif
                </>
              )}
            </button>
          </div>

          {plantLabel && (
            <div className="animate-fade-up pointer-events-none absolute top-10 right-2 z-20 rounded-2xl border border-emerald-200 bg-white/95 px-3 py-1.5 text-xs font-semibold text-emerald-800 shadow-md">
              {plantLabel}
            </div>
          )}

          {/* Panel waktu lokal diposisikan di kiri-bawah agar tidak menutupi lampu meja */}
          {showClockPanel && now && (
            <div
              className={`animate-fade-up absolute bottom-4 left-2 z-20 rounded-2xl border px-3.5 py-2.5 shadow-lg backdrop-blur-md ${
                isNight
                  ? "border-sky-500/40 bg-slate-950/92 text-slate-100"
                  : "border-slate-200 bg-white/95 text-slate-900"
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <span className="text-[10px] font-semibold tracking-wider text-sky-500 uppercase">
                  Waktu Lokal Real-Time
                </span>
                <button
                  type="button"
                  onClick={() => setShowClockPanel(false)}
                  aria-label="Tutup detail waktu"
                  className="studio-interactive-obj text-xs font-bold opacity-60 hover:opacity-100"
                >
                  &times;
                </button>
              </div>
              <p className="mt-0.5 text-xs font-medium opacity-80">
                {formattedDay}, {formattedDate}
              </p>
              <p className="mt-0.5 font-mono text-lg font-bold tracking-tight text-sky-500">
                {formattedTime}
              </p>
            </div>
          )}

          {/* ================= KANVAS 3D ISOMETRI TAMPAK BURUNG ================= */}
          <div className="relative mx-auto w-full max-w-[820px] select-none">
            {/* Bubble teks kucing menempel tepat di atas kucing putih */}
            {catBubble && (
              <div
                style={{
                  left: `${catBubbleLeftPct}%`,
                  top: `${catBubbleTopPct}%`,
                }}
                className="animate-fade-up pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full"
              >
                <div className="relative rounded-2xl border border-sky-200 bg-white px-3 py-1 text-xs font-semibold whitespace-nowrap text-slate-800 shadow-md">
                  {catBubble}
                  <span className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-r border-b border-sky-200 bg-white" />
                </div>
              </div>
            )}

            <svg
              viewBox={`0 ${SVG_VIEWBOX_MIN_Y} ${SVG_VIEWBOX_WIDTH} ${SVG_VIEWBOX_HEIGHT}`}
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-auto w-full select-none outline-none"
            >
              <defs>
                <clipPath id="deskSurfaceClip">
                  <polygon points={deskSurfacePoly} />
                </clipPath>
                <clipPath id="studioRoomClip">
                  <polygon points={studioClipPoly} />
                </clipPath>
                <clipPath id="shelfLightClip">
                  <polygon points={shelfTopBayPoly} />
                </clipPath>
                <clipPath id="keyboardClip">
                  <polygon points={keyboardAreaPoly} />
                </clipPath>

                <radialGradient
                  id="deskLampConeGrad"
                  cx="0.5"
                  cy="0.5"
                  r="0.5"
                >
                  <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.62" />
                  <stop offset="55%" stopColor="#FDE68A" stopOpacity="0.26" />
                  <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
                </radialGradient>

                <linearGradient
                  id="shelfGlowGrad"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#FDE047" stopOpacity="0.52" />
                  <stop offset="100%" stopColor="#FDE047" stopOpacity="0" />
                </linearGradient>

                <linearGradient
                  id="keyboardRgbWaveGrad"
                  gradientUnits="userSpaceOnUse"
                  x1={kbGradStartX}
                  y1={kbGradStartY}
                  x2={kbGradEndX}
                  y2={kbGradEndY}
                  spreadMethod="repeat"
                >
                  <stop offset="0%" stopColor="#F43F5E" />
                  <stop offset="17%" stopColor="#F59E0B" />
                  <stop offset="34%" stopColor="#22C55E" />
                  <stop offset="50%" stopColor="#06B6D4" />
                  <stop offset="67%" stopColor="#3B82F6" />
                  <stop offset="84%" stopColor="#A855F7" />
                  <stop offset="100%" stopColor="#F43F5E" />
                  <animateTransform
                    attributeName="gradientTransform"
                    type="translate"
                    values="0 0; 36 18; 0 0"
                    dur="3.6s"
                    repeatCount="indefinite"
                  />
                </linearGradient>
              </defs>

              {/* 1. PLATFORM LANTAI & DINDING STUDIO 3D ISOMETRI */}
              <g>
                {/* Tebal tepi platform lantai */}
                <polygon
                  points={pts([
                    iso(-200, 175, 0),
                    iso(205, 175, 0),
                    iso(205, 175, -12),
                    iso(-200, 175, -12),
                  ])}
                  fill={isNight ? "#1E293B" : "#CBD5E1"}
                  stroke="#334155"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <polygon
                  points={pts([
                    iso(205, -10, 0),
                    iso(205, 175, 0),
                    iso(205, 175, -12),
                    iso(205, -10, -12),
                  ])}
                  fill={isNight ? "#0F172A" : "#94A3B8"}
                  stroke="#334155"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                {/* Permukaan lantai utama */}
                <polygon
                  points={floorPoly}
                  fill={isNight ? "#0F172A" : "#F1F5F9"}
                  stroke={isNight ? "#334155" : "#94A3B8"}
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />

                {/* Grid lantai arsitektur halus */}
                {[-150, -100, -50, 0, 50, 100, 150].map((u) => (
                  <line
                    key={`grid-u-${u}`}
                    x1={iso(u, -10, 0)[0]}
                    y1={iso(u, -10, 0)[1]}
                    x2={iso(u, 175, 0)[0]}
                    y2={iso(u, 175, 0)[1]}
                    stroke={isNight ? "#1E293B" : "#E2E8F0"}
                    strokeWidth="1"
                  />
                ))}
                {[30, 70, 110, 150].map((v) => (
                  <line
                    key={`grid-v-${v}`}
                    x1={iso(-200, v, 0)[0]}
                    y1={iso(-200, v, 0)[1]}
                    x2={iso(205, v, 0)[0]}
                    y2={iso(205, v, 0)[1]}
                    stroke={isNight ? "#1E293B" : "#E2E8F0"}
                    strokeWidth="1"
                  />
                ))}

                {/* Dinding sudut belakang & kiri dengan ketebalan penuh (tertutup solid kiri & kanan) */}
                <polygon
                  points={pts([
                    iso(-200, -10, 0),
                    iso(205, -10, 0),
                    iso(205, -10, 128),
                    iso(-200, -10, 128),
                  ])}
                  fill={isNight ? "#1E293B" : "#E2E8F0"}
                  stroke={isNight ? "#334155" : "#94A3B8"}
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <polygon
                  points={pts([
                    iso(-200, -10, 0),
                    iso(-200, 175, 0),
                    iso(-200, 175, 128),
                    iso(-200, -10, 128),
                  ])}
                  fill={isNight ? "#162032" : "#CBD5E1"}
                  stroke={isNight ? "#334155" : "#94A3B8"}
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                {/* Penutup sisi kanan dinding belakang (u=205, v=-16..-10, z=-12..128) */}
                <polygon
                  points={pts([
                    iso(205, -16, 128),
                    iso(205, -10, 128),
                    iso(205, -10, -12),
                    iso(205, -16, -12),
                  ])}
                  fill={isNight ? "#0F172A" : "#94A3B8"}
                  stroke={isNight ? "#334155" : "#64748B"}
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                {/* Penutup sisi kiri dinding kiri (v=175, u=-206..-200, z=-12..128) */}
                <polygon
                  points={pts([
                    iso(-206, 175, 128),
                    iso(-200, 175, 128),
                    iso(-200, 175, -12),
                    iso(-206, 175, -12),
                  ])}
                  fill={isNight ? "#1E293B" : "#CBD5E1"}
                  stroke={isNight ? "#334155" : "#64748B"}
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                {/* Top wall trim (potongan atas dinding isometrik) */}
                <polygon
                  points={pts([
                    iso(-206, -16, 128),
                    iso(205, -16, 128),
                    iso(205, -10, 128),
                    iso(-200, -10, 128),
                  ])}
                  fill={isNight ? "#334155" : "#F8FAFC"}
                  stroke={isNight ? "#475569" : "#94A3B8"}
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                <polygon
                  points={pts([
                    iso(-206, -16, 128),
                    iso(-200, -10, 128),
                    iso(-200, 175, 128),
                    iso(-206, 175, 128),
                  ])}
                  fill={isNight ? "#334155" : "#F8FAFC"}
                  stroke={isNight ? "#475569" : "#94A3B8"}
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />

                {/* POSTER KERTAS DOODLE DRAFTER DI DINDING KOSONG KIRI */}
                <g
                  role="button"
                  tabIndex={0}
                  onClick={handlePosterClick}
                  onKeyDown={(e) => onEnterKey(e, handlePosterClick)}
                  aria-label="Poster kertas doodle drafter di dinding kiri — klik untuk bunyi kresek-kresek, klik terus-menerus agar jatuh"
                  className="studio-interactive-obj cursor-pointer"
                >
                  <title>
                    Klik Poster Doodle Drafter! (Klik terus-menerus untuk menjatuhkannya)
                  </title>

                  {/* Selotip di dinding (tetap menempel di dinding saat poster jatuh) */}
                  {posterFall && (
                    <g className="pointer-events-none" opacity="0.65">
                      <polygon
                        points={posterPts([
                          [0.08, 0.94],
                          [0.24, 0.94],
                          [0.24, 1.05],
                          [0.08, 1.05],
                        ])}
                        fill="#FDE68A"
                        stroke="#D97706"
                        strokeWidth="0.7"
                      />
                      <polygon
                        points={posterPts([
                          [0.76, 0.94],
                          [0.92, 0.94],
                          [0.92, 1.05],
                          [0.76, 1.05],
                        ])}
                        fill="#FDE68A"
                        stroke="#D97706"
                        strokeWidth="0.7"
                      />
                    </g>
                  )}

                  {/* Bayangan poster di dinding */}
                  <polygon
                    points={posterPts(
                      [
                        [0.03, -0.02],
                        [1.03, -0.02],
                        [1.03, 0.98],
                        [0.03, 0.98],
                      ],
                      posterFall ? posterFall.dv * 0.45 : 0,
                      posterFall ? posterFall.dz * 0.45 : 0
                    )}
                    fill="#0F172A"
                    opacity={posterFall ? 0.1 : 0.18}
                  />

                  {(() => {
                    const dv = posterFall?.dv ?? 0;
                    const dz = posterFall?.dz ?? 0;
                    const rot = posterFall?.rotDeg ?? 0;
                    const [pivotX, pivotY] = posterPt(0.5, 0.5, dv, dz);
                    return (
                      <g
                        className={
                          !posterFall && posterWiggle
                            ? "animate-poster-wiggle"
                            : undefined
                        }
                        transform={
                          rot !== 0
                            ? `rotate(${rot.toFixed(1)} ${pivotX.toFixed(
                                1
                              )} ${pivotY.toFixed(1)})`
                            : undefined
                        }
                      >
                        {/* Lembar kertas poster */}
                        <polygon
                          points={posterPts(
                            [
                              [0, 0],
                              [1, 0],
                              [1, 1],
                              [0, 1],
                            ],
                            dv,
                            dz
                          )}
                          fill={isNight ? "#E2E8F0" : "#FFFBEB"}
                          stroke="#334155"
                          strokeWidth="1.3"
                          strokeLinejoin="round"
                        />
                        {/* Bingkai garis tipis teknik drafter */}
                        <polygon
                          points={posterPts(
                            [
                              [0.07, 0.07],
                              [0.93, 0.07],
                              [0.93, 0.93],
                              [0.07, 0.93],
                            ],
                            dv,
                            dz
                          )}
                          fill="none"
                          stroke={isNight ? "#64748B" : "#94A3B8"}
                          strokeWidth="0.75"
                          strokeDasharray="2 1.5"
                        />

                        {/* Doodle matahari & penggaris segitiga drafter */}
                        <circle
                          cx={posterPt(0.22, 0.8, dv, dz)[0]}
                          cy={posterPt(0.22, 0.8, dv, dz)[1]}
                          r="2.4"
                          fill="#FBBF24"
                          stroke="#B45309"
                          strokeWidth="0.8"
                        />
                        <polygon
                          points={posterPts(
                            [
                              [0.72, 0.72],
                              [0.88, 0.72],
                              [0.88, 0.88],
                            ],
                            dv,
                            dz
                          )}
                          fill="#BAE6FD"
                          stroke="#0284C7"
                          strokeWidth="0.9"
                          strokeLinejoin="round"
                        />

                        {/* Garis tanah & dimensi arsitektur */}
                        <polyline
                          points={posterPts(
                            [
                              [0.14, 0.24],
                              [0.86, 0.24],
                            ],
                            dv,
                            dz
                          )}
                          stroke="#0284C7"
                          strokeWidth="1.2"
                          strokeLinecap="round"
                        />
                        <polyline
                          points={posterPts(
                            [
                              [0.24, 0.14],
                              [0.74, 0.14],
                            ],
                            dv,
                            dz
                          )}
                          stroke="#64748B"
                          strokeWidth="0.85"
                        />
                        <polyline
                          points={posterPts(
                            [
                              [0.24, 0.11],
                              [0.24, 0.17],
                            ],
                            dv,
                            dz
                          )}
                          stroke="#64748B"
                          strokeWidth="0.85"
                        />
                        <polyline
                          points={posterPts(
                            [
                              [0.74, 0.11],
                              [0.74, 0.17],
                            ],
                            dv,
                            dz
                          )}
                          stroke="#64748B"
                          strokeWidth="0.85"
                        />

                        {/* Doodle bangunan rumah drafter */}
                        <polygon
                          points={posterPts(
                            [
                              [0.26, 0.24],
                              [0.7, 0.24],
                              [0.7, 0.56],
                              [0.48, 0.77],
                              [0.26, 0.56],
                            ],
                            dv,
                            dz
                          )}
                          fill="#FEF3C7"
                          stroke="#1E293B"
                          strokeWidth="1.2"
                          strokeLinejoin="round"
                        />
                        <polyline
                          points={posterPts(
                            [
                              [0.2, 0.53],
                              [0.48, 0.8],
                              [0.76, 0.53],
                            ],
                            dv,
                            dz
                          )}
                          fill="none"
                          stroke="#EF4444"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <polygon
                          points={posterPts(
                            [
                              [0.37, 0.24],
                              [0.47, 0.24],
                              [0.47, 0.44],
                              [0.37, 0.44],
                            ],
                            dv,
                            dz
                          )}
                          fill="#38BDF8"
                          stroke="#1E293B"
                          strokeWidth="0.95"
                        />
                        <polygon
                          points={posterPts(
                            [
                              [0.54, 0.35],
                              [0.64, 0.35],
                              [0.64, 0.47],
                              [0.54, 0.47],
                            ],
                            dv,
                            dz
                          )}
                          fill="#BAE6FD"
                          stroke="#1E293B"
                          strokeWidth="0.9"
                        />

                        {/* Selotip menempel di sudut atas saat poster di dinding */}
                        {!posterFall && (
                          <g>
                            <polygon
                              points={posterPts([
                                [0.08, 0.94],
                                [0.24, 0.94],
                                [0.24, 1.04],
                                [0.08, 1.04],
                              ])}
                              fill="#FDE68A"
                              stroke="#D97706"
                              strokeWidth="0.7"
                            />
                            <polygon
                              points={posterPts([
                                [0.76, 0.94],
                                [0.92, 0.94],
                                [0.92, 1.04],
                                [0.76, 1.04],
                              ])}
                              fill="#FDE68A"
                              stroke="#D97706"
                              strokeWidth="0.7"
                            />
                          </g>
                        )}
                      </g>
                    );
                  })()}
                </g>

                {/* Karpet Studio Isometrik di bawah area meja & kursi */}
                <polygon
                  points={pts([
                    iso(-85, 36, 0.5),
                    iso(142, 36, 0.5),
                    iso(142, 162, 0.5),
                    iso(-85, 162, 0.5),
                  ])}
                  fill={isNight ? "#172554" : "#E0F2FE"}
                  stroke={isNight ? "#1D4ED8" : "#7DD3FC"}
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />

                {/* Jejak ban drift Hot Wheels di lantai studio */}
                {carDrift && carDrift.skidPoints.length > 1 && (
                  <g
                    opacity={carDrift.skidOpacity}
                    className="pointer-events-none"
                  >
                    <polyline
                      points={pts(
                        carDrift.skidPoints.map(([sx, sy]) => [sx - 4, sy + 2])
                      )}
                      fill="none"
                      stroke={isNight ? "#475569" : "#334155"}
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <polyline
                      points={pts(
                        carDrift.skidPoints.map(([sx, sy]) => [sx + 4, sy - 1])
                      )}
                      fill="none"
                      stroke={isNight ? "#475569" : "#334155"}
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                )}
              </g>

              {/* 2. LEMARI BUKU ISOMETRIK DI SEBELAH KIRI (Painter's Order Presisi) */}
              <g>
                {/* 2A. Panel belakang & dinding samping kiri */}
                <IsoBox
                  u1={-182}
                  u2={-106}
                  v1={4}
                  v2={14}
                  z1={0}
                  z2={124}
                  topFill={isNight ? "#334155" : "#CBD5E1"}
                  leftFill={isNight ? "#1E293B" : "#94A3B8"}
                  rightFill={isNight ? "#0F172A" : "#64748B"}
                />
                <IsoBox
                  u1={-182}
                  u2={-174}
                  v1={14}
                  v2={54}
                  z1={0}
                  z2={124}
                  topFill={isNight ? "#475569" : "#E2E8F0"}
                  leftFill={isNight ? "#334155" : "#CBD5E1"}
                  rightFill={isNight ? "#1E293B" : "#94A3B8"}
                />

                {/* 2B. Papan rak bawah */}
                <IsoBox
                  u1={-174}
                  u2={-114}
                  v1={14}
                  v2={54}
                  z1={4}
                  z2={10}
                  topFill={isNight ? "#334155" : "#F8FAFC"}
                  leftFill={isNight ? "#1E293B" : "#CBD5E1"}
                  rightFill={isNight ? "#0F172A" : "#94A3B8"}
                />

                {/* Mobil Hot Wheels saat terparkir rapi di rak bawah (terkunci saat buku bergetar/jatuh) */}
                {!carDrift && (
                  <g
                    role="button"
                    tabIndex={carLocked ? -1 : 0}
                    aria-disabled={carLocked}
                    onClick={carLocked ? undefined : handleCarClick}
                    onKeyDown={
                      carLocked
                        ? undefined
                        : (e) => onEnterKey(e, handleCarClick)
                    }
                    aria-label={
                      carLocked
                        ? "Mobil Hot Wheels terkunci sementara selama buku jatuh"
                        : "Mobil Hot Wheels di bawah rak buku — klik untuk drift keluar rak"
                    }
                    style={{ pointerEvents: carLocked ? "none" : "auto" }}
                    className={`studio-interactive-obj ${
                      carLocked ? "cursor-not-allowed" : "cursor-pointer"
                    }`}
                  >
                    <title>
                      {carLocked
                        ? "Tunggu buku selesai tersusun rapi!"
                        : "Klik Mobil Hot Wheels untuk aksi drift!"}
                    </title>
                    <g
                      transform={`translate(${(carAnchorX - 30).toFixed(
                        1
                      )}, ${(carAnchorY - 19).toFixed(
                        1
                      )}) rotate(12 27 12) scale(0.62)`}
                    >
                      <HotWheelsArtwork isNight={isNight} />
                    </g>
                  </g>
                )}

                {/* 2C. Papan rak tengah & mini maket arsitektur di atas z=52 */}
                <IsoBox
                  u1={-174}
                  u2={-114}
                  v1={14}
                  v2={54}
                  z1={46}
                  z2={52}
                  topFill={isNight ? "#334155" : "#F8FAFC"}
                  leftFill={isNight ? "#1E293B" : "#CBD5E1"}
                  rightFill={isNight ? "#0F172A" : "#94A3B8"}
                />
                {/* Mini maket arsitektur duduk rapi di sisi kanan rak tengah */}
                <IsoBox
                  u1={-136}
                  u2={-120}
                  v1={24}
                  v2={42}
                  z1={52}
                  z2={65}
                  topFill="#F8FAFC"
                  leftFill="#E2E8F0"
                  rightFill="#CBD5E1"
                  strokeWidth={1.1}
                />

                {/* Deretan buku di rak tengah (saat di dalam rak) */}
                {!booksFallingForeground && (
                  <g
                    role="button"
                    tabIndex={0}
                    onClick={handleBooksClick}
                    onKeyDown={(e) => onEnterKey(e, handleBooksClick)}
                    aria-label="Deretan buku di rak tengah — klik untuk menggetarkan dan menjatuhkan semua buku"
                    className="studio-interactive-obj cursor-pointer"
                  >
                    <title>Klik deretan buku!</title>
                    {SHELF_BOOKS.slice(0, 4).map((book, idx) =>
                      renderShelfBook(book, idx)
                    )}
                  </g>
                )}

                {/* 2D. Papan rak atas & deretan buku rapi di rak atas */}
                <IsoBox
                  u1={-174}
                  u2={-114}
                  v1={14}
                  v2={54}
                  z1={82}
                  z2={88}
                  topFill={isNight ? "#334155" : "#F8FAFC"}
                  leftFill={isNight ? "#1E293B" : "#CBD5E1"}
                  rightFill={isNight ? "#0F172A" : "#94A3B8"}
                />
                {!booksFallingForeground && (
                  <g
                    role="button"
                    tabIndex={0}
                    onClick={handleBooksClick}
                    onKeyDown={(e) => onEnterKey(e, handleBooksClick)}
                    aria-label="Deretan buku di rak atas — klik untuk menggetarkan dan menjatuhkan semua buku"
                    className="studio-interactive-obj cursor-pointer"
                  >
                    <title>Klik deretan buku!</title>
                    {SHELF_BOOKS.slice(4).map((book, idx) =>
                      renderShelfBook(book, idx + 4)
                    )}
                  </g>
                )}

                {/* Lampu Rak Buku (Sinkron menyala saat Mode Malam & padam saat Mode Siang) */}
                {isNight && (
                  <g clipPath="url(#shelfLightClip)">
                    <polygon
                      points={shelfTopBayPoly}
                      fill="url(#shelfGlowGrad)"
                    />
                  </g>
                )}
                <line
                  x1={iso(-168, 46, 116.5)[0]}
                  y1={iso(-168, 46, 116.5)[1]}
                  x2={iso(-118, 46, 116.5)[0]}
                  y2={iso(-118, 46, 116.5)[1]}
                  stroke={isNight ? "#FDE047" : "#94A3B8"}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />

                {/* 2E. Dinding samping kanan & tutup atas lemari (digambar TERAKHIR agar membingkai buku rapi) */}
                <IsoBox
                  u1={-114}
                  u2={-106}
                  v1={14}
                  v2={54}
                  z1={0}
                  z2={124}
                  topFill={isNight ? "#475569" : "#E2E8F0"}
                  leftFill={isNight ? "#334155" : "#CBD5E1"}
                  rightFill={isNight ? "#1E293B" : "#94A3B8"}
                />
                <IsoBox
                  u1={-182}
                  u2={-106}
                  v1={4}
                  v2={54}
                  z1={118}
                  z2={124}
                  topFill={isNight ? "#475569" : "#F8FAFC"}
                  leftFill={isNight ? "#334155" : "#CBD5E1"}
                  rightFill={isNight ? "#1E293B" : "#94A3B8"}
                />

                {/* ROBOT GUNDAM DI ATAS RAK BUKU */}
                <g
                  ref={gundamSlotRef}
                  role="button"
                  tabIndex={0}
                  onClick={handleGundamClick}
                  onKeyDown={(e) => onEnterKey(e, handleGundamClick)}
                  aria-label="Robot Gundam di atas rak buku — klik untuk terbang"
                  className={`studio-interactive-obj cursor-pointer transition-opacity duration-150 ${
                    flyingGundam ? "opacity-0" : "opacity-100"
                  }`}
                >
                  <title>Klik Robot Gundam!</title>
                  <g
                    transform={`translate(${(gundamAnchorX - 27).toFixed(
                      1
                    )}, ${(gundamAnchorY - 51).toFixed(1)}) scale(0.74)`}
                  >
                    <GundamArtwork isNight={isNight} />
                  </g>
                </g>
              </g>

              {/* BUKU-BUKU YANG SEDANG JATUH KE LANTAI DI DEPAN RAK */}
              {booksFallingForeground && (
                <g className="pointer-events-none">
                  {SHELF_BOOKS.map((book, idx) => renderShelfBook(book, idx))}
                </g>
              )}

              {/* MOBIL HOT WHEELS SEDANG DRIFT DI AREA LANTAI STUDIO */}
              {carDrift && (
                <g
                  clipPath="url(#studioRoomClip)"
                  className="pointer-events-none"
                >
                  {carDrift.skidding && carDrift.smokeOpacity > 0 && (
                    <g opacity={carDrift.smokeOpacity}>
                      <circle
                        cx={carDrift.x - 16}
                        cy={carDrift.y + 4}
                        r="6"
                        fill={isNight ? "#94A3B8" : "#E2E8F0"}
                      />
                      <circle
                        cx={carDrift.x - 24}
                        cy={carDrift.y}
                        r="4.5"
                        fill={isNight ? "#64748B" : "#CBD5E1"}
                      />
                    </g>
                  )}
                  <g
                    transform={`translate(${carDrift.x.toFixed(1)}, ${carDrift.y.toFixed(
                      1
                    )}) rotate(${carDrift.yawDeg.toFixed(1)}) scale(0.62) translate(-44, -22)`}
                  >
                    <HotWheelsArtwork isNight={isNight} />
                  </g>
                </g>
              )}

              {/* 3. MEJA BELAJAR DATAR 3D ISOMETRIK */}
              <g>
                {/* Kaki meja kiri */}
                <IsoBox
                  u1={-74}
                  u2={-66}
                  v1={18}
                  v2={26}
                  z1={0}
                  z2={60}
                  topFill="#475569"
                  leftFill="#334155"
                  rightFill="#1E293B"
                />
                <IsoBox
                  u1={-74}
                  u2={-66}
                  v1={80}
                  v2={88}
                  z1={0}
                  z2={60}
                  topFill="#475569"
                  leftFill="#334155"
                  rightFill="#1E293B"
                />
                {/* Unit laci kanan meja (bodi + rongga + 3 laci interaktif independen) */}
                <IsoBox
                  u1={90}
                  u2={132}
                  v1={18}
                  v2={84}
                  z1={2}
                  z2={60}
                  topFill={isNight ? "#334155" : "#CBD5E1"}
                  leftFill={isNight ? "#1E293B" : "#E2E8F0"}
                  rightFill={isNight ? "#0F172A" : "#94A3B8"}
                />
                {/* Rongga dalam lemari laci */}
                <polygon
                  points={pts([
                    iso(92, 84.1, 4),
                    iso(130, 84.1, 4),
                    iso(130, 84.1, 58),
                    iso(92, 84.1, 58),
                  ])}
                  fill={isNight ? "#020617" : "#475569"}
                />
                {[21, 40].map((divZ) => (
                  <line
                    key={`drawer-divider-${divZ}`}
                    x1={iso(92, 84.2, divZ)[0]}
                    y1={iso(92, 84.2, divZ)[1]}
                    x2={iso(130, 84.2, divZ)[0]}
                    y2={iso(130, 84.2, divZ)[1]}
                    stroke={isNight ? "#334155" : "#CBD5E1"}
                    strokeWidth="2"
                  />
                ))}

                {/* 3 Laci terpisah (keluar/masuk satu per satu saat diklik) */}
                {DRAWER_SLOTS.map((slot) => {
                  const offset = drawerOffsets[slot.index];
                  const isOpen = drawerOpen[slot.index];
                  const handleZ = (slot.z1 + slot.z2) / 2;

                  return (
                    <g
                      key={slot.label}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleDrawerToggle(slot.index)}
                      onKeyDown={(e) =>
                        onEnterKey(e, () => handleDrawerToggle(slot.index))
                      }
                      aria-label={`${slot.label} di bawah meja (${
                        isOpen ? "terbuka" : "tertutup"
                      }) — klik untuk membuka atau menutup`}
                      className="studio-interactive-obj cursor-pointer"
                    >
                      <title>
                        {slot.label}: klik untuk{" "}
                        {isOpen ? "menutup" : "membuka"}
                      </title>

                      {offset > 0.4 && (
                        <g>
                          {/* Baki laci yang ditarik keluar */}
                          <IsoBox
                            u1={93}
                            u2={129}
                            v1={55 + offset}
                            v2={84 + offset}
                            z1={slot.z1 + 0.8}
                            z2={slot.z2 - 2.2}
                            topFill={isNight ? "#475569" : "#F1F5F9"}
                            leftFill={isNight ? "#334155" : "#E2E8F0"}
                            rightFill={isNight ? "#1E293B" : "#CBD5E1"}
                            strokeWidth={1.1}
                          />
                          {/* Ruang dalam baki laci */}
                          <polygon
                            points={pts([
                              iso(95, 57 + offset, slot.z2 - 2.1),
                              iso(127, 57 + offset, slot.z2 - 2.1),
                              iso(127, 83 + offset, slot.z2 - 2.1),
                              iso(95, 83 + offset, slot.z2 - 2.1),
                            ])}
                            fill={isNight ? "#0F172A" : "#94A3B8"}
                          />
                          {/* Isi mini di dalam tiap laci */}
                          {slot.index === 0 && (
                            <>
                              <polygon
                                points={pts([
                                  iso(97, 65 + offset, slot.z2 - 2),
                                  iso(114, 65 + offset, slot.z2 - 2),
                                  iso(114, 79 + offset, slot.z2 - 2),
                                  iso(97, 79 + offset, slot.z2 - 2),
                                ])}
                                fill="#E0F2FE"
                                stroke="#0284C7"
                                strokeWidth="0.9"
                              />
                              <line
                                x1={iso(118, 64 + offset, slot.z2 - 1.9)[0]}
                                y1={iso(118, 64 + offset, slot.z2 - 1.9)[1]}
                                x2={iso(124, 80 + offset, slot.z2 - 1.9)[0]}
                                y2={iso(124, 80 + offset, slot.z2 - 1.9)[1]}
                                stroke="#FBBF24"
                                strokeWidth="2.4"
                                strokeLinecap="round"
                              />
                            </>
                          )}
                          {slot.index === 1 && (
                            <>
                              <polygon
                                points={pts([
                                  iso(98, 64 + offset, slot.z2 - 2),
                                  iso(122, 64 + offset, slot.z2 - 2),
                                  iso(122, 78 + offset, slot.z2 - 2),
                                  iso(98, 78 + offset, slot.z2 - 2),
                                ])}
                                fill="#FEF3C7"
                                stroke="#D97706"
                                strokeWidth="0.9"
                              />
                              <line
                                x1={iso(100, 80 + offset, slot.z2 - 1.9)[0]}
                                y1={iso(100, 80 + offset, slot.z2 - 1.9)[1]}
                                x2={iso(124, 80 + offset, slot.z2 - 1.9)[0]}
                                y2={iso(124, 80 + offset, slot.z2 - 1.9)[1]}
                                stroke="#38BDF8"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                              />
                            </>
                          )}
                          {slot.index === 2 && (
                            <polygon
                              points={pts([
                                iso(97, 63 + offset, slot.z2 - 2),
                                iso(124, 63 + offset, slot.z2 - 2),
                                iso(124, 80 + offset, slot.z2 - 2),
                                iso(97, 80 + offset, slot.z2 - 2),
                              ])}
                              fill="#F8FAFC"
                              stroke="#64748B"
                              strokeWidth="0.9"
                            />
                          )}
                        </g>
                      )}

                      {/* Panel depan laci */}
                      <IsoBox
                        u1={91.5}
                        u2={130.5}
                        v1={84 + offset}
                        v2={86.6 + offset}
                        z1={slot.z1}
                        z2={slot.z2}
                        topFill={isNight ? "#475569" : "#F8FAFC"}
                        leftFill={isNight ? "#1E293B" : "#E2E8F0"}
                        rightFill={isNight ? "#0F172A" : "#94A3B8"}
                        strokeWidth={1.2}
                      />
                      {/* Pegangan laci */}
                      <line
                        x1={iso(106, 86.8 + offset, handleZ)[0]}
                        y1={iso(106, 86.8 + offset, handleZ)[1]}
                        x2={iso(116, 86.8 + offset, handleZ)[0]}
                        y2={iso(116, 86.8 + offset, handleZ)[1]}
                        stroke={isNight ? "#94A3B8" : "#475569"}
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                    </g>
                  );
                })}

                {/* Papan Meja Belajar Datar */}
                <IsoBox
                  u1={-78}
                  u2={138}
                  v1={12}
                  v2={92}
                  z1={60}
                  z2={66}
                  topFill={isNight ? "#1E293B" : "#FFFFFF"}
                  leftFill={isNight ? "#334155" : "#CBD5E1"}
                  rightFill={isNight ? "#0F172A" : "#94A3B8"}
                />

                {/* Cahaya Lampu Meja (terklip presisi di permukaan meja & studio) */}
                {isNight && (
                  <g
                    clipPath="url(#studioRoomClip)"
                    className="pointer-events-none"
                  >
                    <g clipPath="url(#deskSurfaceClip)">
                      <ellipse
                        cx={iso(84, 46, 66)[0]}
                        cy={iso(84, 46, 66)[1]}
                        rx="130"
                        ry="64"
                        fill="url(#deskLampConeGrad)"
                      />
                    </g>
                  </g>
                )}

                {/* Mat Alas Meja Arsitektur */}
                <polygon
                  points={pts([
                    iso(-6, 32, 66.2),
                    iso(74, 32, 66.2),
                    iso(74, 82, 66.2),
                    iso(-6, 82, 66.2),
                  ])}
                  fill={isNight ? "#0F172A" : "#F8FAFC"}
                  stroke={isNight ? "#334155" : "#CBD5E1"}
                  strokeWidth="1.2"
                />

                {/* Mouse nirkabel kecil di samping kanan laptop */}
                <IsoBox
                  u1={58}
                  u2={66}
                  v1={56}
                  v2={66}
                  z1={66.2}
                  z2={68.4}
                  topFill={isNight ? "#334155" : "#E2E8F0"}
                  leftFill={isNight ? "#1E293B" : "#CBD5E1"}
                  rightFill={isNight ? "#0F172A" : "#94A3B8"}
                  strokeWidth={1}
                />
              </g>

              {/* 4. OBJEK DI ATAS MEJA (Urutan Back-to-Front Isometrik) */}

              {/* 4A. KUCING PUTIH HETEROCHROMIA (Mata Kiri Biru, Mata Kanan Kuning) */}
              <g
                role="button"
                tabIndex={0}
                onClick={handleCatClick}
                onKeyDown={(e) => onEnterKey(e, handleCatClick)}
                aria-label="Kucing putih mata biru dan kuning di atas meja — klik untuk berinteraksi"
                className={`studio-interactive-obj cursor-pointer ${
                  catAction === "purr" ? "animate-cat-purr" : ""
                }`}
              >
                <title>Klik Kucing Putih!</title>
                <g
                  transform={`translate(${(catX - 24).toFixed(1)}, ${(
                    catY - 34
                  ).toFixed(1)})`}
                >
                  {/* Bayangan kucing di meja */}
                  <ellipse
                    cx="26"
                    cy="34"
                    rx="18"
                    ry="7"
                    fill={isNight ? "#020617" : "#CBD5E1"}
                    opacity="0.65"
                  />
                  {/* Ekor melengkung */}
                  <path
                    d="M10 30 C2 28 3 17 11 19"
                    stroke="#FFFFFF"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M10 30 C2 28 3 17 11 19"
                    stroke="#475569"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    fill="none"
                  />
                  {/* Badan kucing putih duduk */}
                  <ellipse
                    cx="23"
                    cy="27"
                    rx="13"
                    ry="9.5"
                    fill="#FFFFFF"
                    stroke="#334155"
                    strokeWidth="1.6"
                  />
                  {/* Telinga kiri & kanan */}
                  <polygon
                    points="20,11 23,2 28,9"
                    fill="#FFFFFF"
                    stroke="#334155"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  <polygon
                    points="31,9 36,2 39,11"
                    fill="#FFFFFF"
                    stroke="#334155"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  <polygon points="22,9 23.5,4.5 26.5,8.5" fill="#FDA4AF" />
                  <polygon points="32.5,8.5 35.5,4.5 37,9" fill="#FDA4AF" />
                  {/* Kepala */}
                  <ellipse
                    cx="30"
                    cy="15.5"
                    rx="11"
                    ry="8.8"
                    fill="#FFFFFF"
                    stroke="#334155"
                    strokeWidth="1.6"
                  />
                  {/* Mata Kanan Kucing = KUNING */}
                  <circle cx="25.5" cy="15" r="2.6" fill="#EAB308" />
                  <circle cx="25.5" cy="15" r="1.1" fill="#0F172A" />
                  <circle cx="24.8" cy="14.2" r="0.6" fill="#FFFFFF" />
                  {/* Mata Kiri Kucing = BIRU */}
                  <circle cx="34.5" cy="15" r="2.6" fill="#2563EB" />
                  <circle cx="34.5" cy="15" r="1.1" fill="#0F172A" />
                  <circle cx="33.8" cy="14.2" r="0.6" fill="#FFFFFF" />

                  {/* Hidung & Mulut (terbuka saat Mengeong) */}
                  <polygon points="29,17.5 31,17.5 30,18.8" fill="#FB7185" />
                  {catAction === "meow" ? (
                    <ellipse
                      cx="30"
                      cy="20.6"
                      rx="2"
                      ry="2.2"
                      fill="#FB7185"
                      stroke="#334155"
                      strokeWidth="0.9"
                    />
                  ) : (
                    <path
                      d="M27.8 19.6 Q30 21 32.2 19.6"
                      stroke="#334155"
                      strokeWidth="1.1"
                      strokeLinecap="round"
                      fill="none"
                    />
                  )}

                  {/* Kaki depan (terangkat menjilat saat action === 'lick') */}
                  <g
                    className={
                      catAction === "lick" ? "animate-cat-lick-paw" : ""
                    }
                  >
                    <rect
                      x="29"
                      y="27"
                      width="5"
                      height="8"
                      rx="2.5"
                      fill="#FFFFFF"
                      stroke="#334155"
                      strokeWidth="1.4"
                    />
                  </g>
                  <rect
                    x="22"
                    y="28"
                    width="5"
                    height="7.5"
                    rx="2.5"
                    fill="#FFFFFF"
                    stroke="#334155"
                    strokeWidth="1.4"
                  />
                </g>
              </g>

              {/* 4B. LAMPU BELAJAR DI SUDUT BELAKANG-KANAN MEJA (Toggle Siang / Malam) */}
              <g
                role="button"
                tabIndex={0}
                onClick={handleLampClick}
                onKeyDown={(e) => onEnterKey(e, handleLampClick)}
                aria-label="Lampu belajar di kanan meja — klik untuk ganti mode siang dan malam"
                className="studio-interactive-obj cursor-pointer"
              >
                <title>
                  {isNight
                    ? "Klik Lampu Belajar untuk Mode Siang"
                    : "Klik Lampu Belajar untuk Mode Malam"}
                </title>
                <ellipse
                  cx={lampBaseX}
                  cy={lampBaseY}
                  rx="14"
                  ry="7"
                  fill="#334155"
                  stroke="#0F172A"
                  strokeWidth="1.6"
                />
                <polyline
                  points={`${lampBaseX},${lampBaseY - 2} ${lampJointX},${lampJointY} ${lampHeadX},${lampHeadY}`}
                  stroke={isNight ? "#CBD5E1" : "#475569"}
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
                <circle
                  cx={lampJointX}
                  cy={lampJointY}
                  r="3.8"
                  fill="#F59E0B"
                  stroke="#0F172A"
                  strokeWidth="1.3"
                />
                <polygon
                  points={`${lampHeadX - 14},${lampHeadY + 6} ${lampHeadX + 2},${lampHeadY - 8} ${lampHeadX + 10},${lampHeadY + 2} ${lampHeadX - 4},${lampHeadY + 14}`}
                  fill={isNight ? "#0284C7" : "#334155"}
                  stroke="#0F172A"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <circle
                  cx={lampHeadX - 7}
                  cy={lampHeadY + 10}
                  r="4.5"
                  fill={isNight ? "#FDE047" : "#E2E8F0"}
                  stroke="#0F172A"
                  strokeWidth="1.2"
                />
              </g>

              {/* 4C. LAPTOP ARSITEKTUR (Toggle Nyala/Mati: Layar Rumah Doodle & Keyboard RGB Smooth) */}
              <g
                role="button"
                tabIndex={0}
                onClick={handleLaptopToggle}
                onKeyDown={(e) => onEnterKey(e, handleLaptopToggle)}
                aria-label={`Laptop di meja (${
                  laptopOn ? "nyala" : "mati"
                }) — klik untuk menyalakan atau mematikan laptop`}
                className="studio-interactive-obj cursor-pointer"
              >
                <title>
                  {laptopOn
                    ? "Klik Laptop untuk Mematikan Layar & Keyboard"
                    : "Klik Laptop untuk Menyalakan Layar & Keyboard"}
                </title>
                {/* Bodi dasar laptop */}
                <IsoBox
                  u1={8}
                  u2={54}
                  v1={44}
                  v2={76}
                  z1={66}
                  z2={68.5}
                  topFill="#475569"
                  leftFill="#334155"
                  rightFill="#1E293B"
                  strokeWidth={1.3}
                />

                {/* Keyboard Laptop (RGB mengalir & kedap-kedip smooth kiri-kanan saat laptopOn) */}
                <g clipPath="url(#keyboardClip)">
                  {laptopOn ? (
                    <>
                      <polygon
                        points={keyboardAreaPoly}
                        fill="#0F172A"
                      />
                      <polygon
                        points={keyboardAreaPoly}
                        fill="url(#keyboardRgbWaveGrad)"
                        opacity={isNight ? 0.52 : 0.38}
                      />
                      {KEYBOARD_COLUMNS.map(([ku1, ku2], idx) => (
                        <polygon
                          key={`rgb-col-${ku1}`}
                          points={pts([
                            iso(ku1, 51, 68.5),
                            iso(ku2, 51, 68.5),
                            iso(ku2, 66, 68.5),
                            iso(ku1, 66, 68.5),
                          ])}
                          fill="url(#keyboardRgbWaveGrad)"
                          className="animate-rgb-key"
                          style={{
                            animationDelay: `${(idx * 0.24).toFixed(2)}s`,
                          }}
                        />
                      ))}
                    </>
                  ) : (
                    <polygon points={keyboardAreaPoly} fill="#1E293B" />
                  )}
                  {/* Sekat tombol keyboard isometrik */}
                  {[49, 53, 57, 61, 65].map((kv) => (
                    <line
                      key={`kb-row-${kv}`}
                      x1={iso(14, kv, 68.5)[0]}
                      y1={iso(14, kv, 68.5)[1]}
                      x2={iso(50, kv, 68.5)[0]}
                      y2={iso(50, kv, 68.5)[1]}
                      stroke="#0F172A"
                      strokeWidth="1.35"
                    />
                  ))}
                  {[20, 26, 32, 38, 44].map((ku) => (
                    <line
                      key={`kb-col-${ku}`}
                      x1={iso(ku, 51, 68.5)[0]}
                      y1={iso(ku, 51, 68.5)[1]}
                      x2={iso(ku, 66, 68.5)[0]}
                      y2={iso(ku, 66, 68.5)[1]}
                      stroke="#0F172A"
                      strokeWidth="1.05"
                    />
                  ))}
                </g>

                {/* Trackpad laptop */}
                <polygon
                  points={pts([
                    iso(24, 68.5, 68.6),
                    iso(38, 68.5, 68.6),
                    iso(38, 73.5, 68.6),
                    iso(24, 73.5, 68.6),
                  ])}
                  fill="#334155"
                  stroke="#1E293B"
                  strokeWidth="0.9"
                />

                {/* Layar Laptop terbuka menghadap kursi gaming (+v) */}
                <polygon
                  points={pts([
                    iso(8, 44, 68.5),
                    iso(54, 44, 68.5),
                    iso(54, 34, 102),
                    iso(8, 34, 102),
                  ])}
                  fill="#1E293B"
                  stroke="#0F172A"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />

                {laptopOn ? (
                  <g>
                    {/* Panel layar menyala cerah (dengan tepi pendar halus saat mode malam) */}
                    <polygon
                      points={pts([
                        iso(10.5, 43.3, 70.5),
                        iso(51.5, 43.3, 70.5),
                        iso(51.5, 34.8, 99.8),
                        iso(10.5, 34.8, 99.8),
                      ])}
                      fill={isNight ? "#E0F2FE" : "#F8FAFC"}
                      stroke={isNight ? "#38BDF8" : "#94A3B8"}
                      strokeWidth={isNight ? "1.3" : "0.8"}
                    />

                    {/* TAMPILAN RUMAH DOODLE YANG JELAS */}
                    {/* Garis tanah bergelombang */}
                    <polyline
                      points={screenPts([
                        [0.08, 0.16],
                        [0.9, 0.16],
                      ])}
                      stroke="#0284C7"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                    {/* Matahari doodle kecil di sudut kanan atas */}
                    <circle
                      cx={screenPt(0.8, 0.78)[0]}
                      cy={screenPt(0.8, 0.78)[1]}
                      r="2.4"
                      fill="#FBBF24"
                      stroke="#D97706"
                      strokeWidth="0.8"
                    />
                    {/* Awan doodle kecil di kiri atas */}
                    <polyline
                      points={screenPts([
                        [0.14, 0.79],
                        [0.2, 0.84],
                        [0.27, 0.8],
                        [0.32, 0.82],
                      ])}
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Cerobong asap & kepulan doodle */}
                    <polygon
                      points={screenPts([
                        [0.54, 0.56],
                        [0.61, 0.56],
                        [0.61, 0.74],
                        [0.54, 0.74],
                      ])}
                      fill="#FB923C"
                      stroke="#0F172A"
                      strokeWidth="1"
                      strokeLinejoin="round"
                    />
                    <polyline
                      points={screenPts([
                        [0.57, 0.78],
                        [0.61, 0.84],
                        [0.58, 0.89],
                      ])}
                      fill="none"
                      stroke="#64748B"
                      strokeWidth="1"
                      strokeLinecap="round"
                    />

                    {/* Dinding rumah doodle */}
                    <polygon
                      points={screenPts([
                        [0.24, 0.16],
                        [0.64, 0.16],
                        [0.64, 0.52],
                        [0.44, 0.72],
                        [0.24, 0.52],
                      ])}
                      fill="#FEF3C7"
                      stroke="#0F172A"
                      strokeWidth="1.25"
                      strokeLinejoin="round"
                    />

                    {/* Atap pelana rumah doodle */}
                    <polyline
                      points={screenPts([
                        [0.18, 0.49],
                        [0.44, 0.76],
                        [0.7, 0.49],
                      ])}
                      fill="none"
                      stroke="#EF4444"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Pintu depan rumah */}
                    <polygon
                      points={screenPts([
                        [0.39, 0.16],
                        [0.49, 0.16],
                        [0.49, 0.38],
                        [0.39, 0.38],
                      ])}
                      fill="#38BDF8"
                      stroke="#0F172A"
                      strokeWidth="1"
                      strokeLinejoin="round"
                    />

                    {/* Jendela kiri & kanan dengan palang + */}
                    <polygon
                      points={screenPts([
                        [0.28, 0.31],
                        [0.35, 0.31],
                        [0.35, 0.44],
                        [0.28, 0.44],
                      ])}
                      fill="#BAE6FD"
                      stroke="#0F172A"
                      strokeWidth="0.9"
                    />
                    <polygon
                      points={screenPts([
                        [0.53, 0.31],
                        [0.6, 0.31],
                        [0.6, 0.44],
                        [0.53, 0.44],
                      ])}
                      fill="#BAE6FD"
                      stroke="#0F172A"
                      strokeWidth="0.9"
                    />

                    {/* Pohon doodle mungil di samping kanan rumah */}
                    <line
                      x1={screenPt(0.79, 0.16)[0]}
                      y1={screenPt(0.79, 0.16)[1]}
                      x2={screenPt(0.79, 0.32)[0]}
                      y2={screenPt(0.79, 0.32)[1]}
                      stroke="#78350F"
                      strokeWidth="1.4"
                    />
                    <circle
                      cx={screenPt(0.79, 0.4)[0]}
                      cy={screenPt(0.79, 0.4)[1]}
                      r="3.2"
                      fill="#4ADE80"
                      stroke="#166534"
                      strokeWidth="0.9"
                    />
                  </g>
                ) : (
                  <g>
                    {/* Layar mati gelap dengan kilau kaca redup */}
                    <polygon
                      points={pts([
                        iso(10.5, 43.3, 70.5),
                        iso(51.5, 43.3, 70.5),
                        iso(51.5, 34.8, 99.8),
                        iso(10.5, 34.8, 99.8),
                      ])}
                      fill="#0F172A"
                    />
                    <line
                      x1={screenPt(0.18, 0.25)[0]}
                      y1={screenPt(0.18, 0.25)[1]}
                      x2={screenPt(0.45, 0.82)[0]}
                      y2={screenPt(0.45, 0.82)[1]}
                      stroke="#1E293B"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </g>
                )}
              </g>

              {/* 4D. JAM WEKER DI DEPAN-KANAN MEJA (Terpisah Jelas dari Lampu & Laptop) */}
              <g
                role="button"
                tabIndex={0}
                onClick={handleClockClick}
                onKeyDown={(e) => onEnterKey(e, handleClockClick)}
                aria-label="Jam weker di meja — klik untuk melihat waktu detail"
                className={`studio-interactive-obj cursor-pointer ${
                  clockRinging ? "animate-clock-ring" : ""
                }`}
              >
                <title>Klik Jam Weker untuk melihat waktu saat ini!</title>
                <g
                  transform={`translate(${(clockX - 16).toFixed(1)}, ${(
                    clockY - 28
                  ).toFixed(1)}) scale(0.9)`}
                >
                  <ellipse
                    cx="18"
                    cy="31.5"
                    rx="12"
                    ry="4.5"
                    fill={isNight ? "#020617" : "#CBD5E1"}
                    opacity="0.55"
                  />
                  <circle
                    cx="10"
                    cy="9"
                    r="4.5"
                    fill="#F59E0B"
                    stroke="#0F172A"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx="26"
                    cy="9"
                    r="4.5"
                    fill="#F59E0B"
                    stroke="#0F172A"
                    strokeWidth="1.5"
                  />
                  <line
                    x1="15"
                    y1="5"
                    x2="21"
                    y2="5"
                    stroke="#0F172A"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="18"
                    cy="20"
                    r="12"
                    fill="#0284C7"
                    stroke="#0F172A"
                    strokeWidth="1.7"
                  />
                  <circle
                    cx="18"
                    cy="20"
                    r="8.5"
                    fill="#FFFFFF"
                    stroke="#0F172A"
                    strokeWidth="1.2"
                  />
                  <line
                    x1="18"
                    y1="20"
                    x2="18"
                    y2="14"
                    stroke="#0F172A"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <line
                    x1="18"
                    y1="20"
                    x2="23"
                    y2="21"
                    stroke="#EF4444"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                  <circle cx="18" cy="20" r="1.4" fill="#0F172A" />
                </g>
              </g>

              {/* 5. KURSI GAMING 3D ISOMETRIK DI DEPAN MEJA */}
              <g
                role="button"
                tabIndex={0}
                onClick={handleChairClick}
                onKeyDown={(e) => onEnterKey(e, handleChairClick)}
                aria-label="Kursi gaming di depan meja — klik untuk memutar"
                className={`studio-interactive-obj cursor-pointer ${
                  chairSpinning ? "animate-chair-swivel" : ""
                }`}
              >
                <title>Klik Kursi Gaming!</title>
                {/* Kaki bintang 5 roda kursi isometrik */}
                <g stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round">
                  {chairWheelEnds.map(([wx, wy], idx) => (
                    <line
                      key={`chair-leg-${idx}`}
                      x1={chairCenterBase[0]}
                      y1={chairCenterBase[1]}
                      x2={wx}
                      y2={wy}
                    />
                  ))}
                </g>
                {chairWheelEnds.map(([wx, wy], idx) => (
                  <circle
                    key={`chair-wheel-${idx}`}
                    cx={wx}
                    cy={wy + 1.5}
                    r="2.8"
                    fill="#0F172A"
                  />
                ))}
                {/* Silinder hidrolik tengah kursi */}
                <IsoBox
                  u1={31}
                  u2={37}
                  v1={124}
                  v2={130}
                  z1={7}
                  z2={28}
                  topFill="#334155"
                  leftFill="#1E293B"
                  rightFill="#0F172A"
                  strokeWidth={1.2}
                />

                {/* Sandaran tangan kiri (di sisi -u belakang) */}
                <IsoBox
                  u1={10}
                  u2={15}
                  v1={114}
                  v2={140}
                  z1={36}
                  z2={50}
                  topFill="#334155"
                  leftFill="#1E293B"
                  rightFill="#0F172A"
                  strokeWidth={1.3}
                />
                {/* Dudukan kursi gaming */}
                <IsoBox
                  u1={14}
                  u2={54}
                  v1={108}
                  v2={146}
                  z1={28}
                  z2={36}
                  topFill="#1E293B"
                  leftFill="#0F172A"
                  rightFill="#0284C7"
                  strokeWidth={1.6}
                />
                {/* Sandaran punggung tinggi gaya racing */}
                <IsoBox
                  u1={16}
                  u2={52}
                  v1={140}
                  v2={149}
                  z1={36}
                  z2={98}
                  topFill="#0EA5E9"
                  leftFill="#1E293B"
                  rightFill="#0F172A"
                  strokeWidth={1.6}
                />
                {/* Aksen garis racing biru DPIB & bantal kepala */}
                <polygon
                  points={pts([
                    iso(22, 139.5, 42),
                    iso(46, 139.5, 42),
                    iso(46, 139.5, 92),
                    iso(22, 139.5, 92),
                  ])}
                  fill="#0284C7"
                  opacity="0.85"
                />
                <IsoBox
                  u1={24}
                  u2={44}
                  v1={136}
                  v2={142}
                  z1={84}
                  z2={94}
                  topFill="#38BDF8"
                  leftFill="#0284C7"
                  rightFill="#0369A1"
                  strokeWidth={1.2}
                />
                {/* Sandaran tangan kanan (di sisi +u depan) */}
                <IsoBox
                  u1={53}
                  u2={58}
                  v1={114}
                  v2={140}
                  z1={36}
                  z2={50}
                  topFill="#334155"
                  leftFill="#1E293B"
                  rightFill="#0F172A"
                  strokeWidth={1.3}
                />
              </g>

              {/* 6. POT TANAMAN 4 TAHAP + GAYUNG MENYIRAM DI SAMPING KANAN MEJA */}
              <g
                role="button"
                tabIndex={0}
                onClick={handlePlantClick}
                onKeyDown={(e) => onEnterKey(e, handlePlantClick)}
                aria-label="Pot tanaman 4 tahap di samping kanan meja — klik untuk menyiram dengan gayung"
                className="studio-interactive-obj cursor-pointer"
              >
                <title>
                  Klik Pot Tanaman untuk menyiram dengan gayung dan menumbuhkan
                  bunga!
                </title>
                {/* Bayangan pot di lantai */}
                <ellipse
                  cx={plantX}
                  cy={plantY + 2}
                  rx="22"
                  ry="10"
                  fill={isNight ? "#020617" : "#CBD5E1"}
                  opacity="0.55"
                />

                {/* Pot terakota isometrik */}
                <polygon
                  points={`${plantX - 18},${plantY - 26} ${plantX + 18},${
                    plantY - 26
                  } ${plantX + 13},${plantY} ${plantX - 13},${plantY}`}
                  fill="#C2410C"
                  stroke="#1E293B"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <ellipse
                  cx={plantX}
                  cy={plantY - 26}
                  rx="18"
                  ry="7.5"
                  fill="#EA580C"
                  stroke="#1E293B"
                  strokeWidth="1.6"
                />
                {/* Tanah lembab di dalam pot */}
                <ellipse
                  cx={plantX}
                  cy={plantY - 26}
                  rx="13.5"
                  ry="5"
                  fill={watering || plantStage > 0 ? "#451A03" : "#78350F"}
                />

                {/* TAHAP 1: Tunas kecil */}
                {plantStage === 0 && (
                  <g>
                    <path
                      d={`M${plantX} ${plantY - 27} Q${plantX} ${plantY - 38} ${
                        plantX - 5
                      } ${plantY - 41}`}
                      stroke="#22C55E"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <ellipse
                      cx={plantX - 6}
                      cy={plantY - 41}
                      rx="4.5"
                      ry="2.6"
                      transform={`rotate(-22 ${plantX - 6} ${plantY - 41})`}
                      fill="#4ADE80"
                      stroke="#166534"
                      strokeWidth="1"
                    />
                  </g>
                )}

                {/* TAHAP 2: Batang & daun muda */}
                {plantStage === 1 && (
                  <g>
                    <path
                      d={`M${plantX} ${plantY - 27} Q${plantX + 2} ${
                        plantY - 46
                      } ${plantX} ${plantY - 56}`}
                      stroke="#16A34A"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <ellipse
                      cx={plantX - 9}
                      cy={plantY - 42}
                      rx="7"
                      ry="3.6"
                      transform={`rotate(-28 ${plantX - 9} ${plantY - 42})`}
                      fill="#4ADE80"
                      stroke="#166534"
                      strokeWidth="1.1"
                    />
                    <ellipse
                      cx={plantX + 9}
                      cy={plantY - 48}
                      rx="7"
                      ry="3.6"
                      transform={`rotate(26 ${plantX + 9} ${plantY - 48})`}
                      fill="#22C55E"
                      stroke="#166534"
                      strokeWidth="1.1"
                    />
                    <ellipse
                      cx={plantX}
                      cy={plantY - 59}
                      rx="4.5"
                      ry="5.5"
                      fill="#4ADE80"
                      stroke="#166534"
                      strokeWidth="1.1"
                    />
                  </g>
                )}

                {/* TAHAP 3 & 4: Tanaman rimbun + Kuncup / Bunga Mekar */}
                {plantStage >= 2 && (
                  <g>
                    <path
                      d={`M${plantX} ${plantY - 27} Q${plantX - 2} ${
                        plantY - 52
                      } ${plantX} ${plantY - 72}`}
                      stroke="#15803D"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <ellipse
                      cx={plantX - 11}
                      cy={plantY - 40}
                      rx="9"
                      ry="4.2"
                      transform={`rotate(-28 ${plantX - 11} ${plantY - 40})`}
                      fill="#22C55E"
                      stroke="#166534"
                      strokeWidth="1.1"
                    />
                    <ellipse
                      cx={plantX + 11}
                      cy={plantY - 44}
                      rx="9"
                      ry="4.2"
                      transform={`rotate(25 ${plantX + 11} ${plantY - 44})`}
                      fill="#4ADE80"
                      stroke="#166534"
                      strokeWidth="1.1"
                    />
                    <ellipse
                      cx={plantX - 10}
                      cy={plantY - 56}
                      rx="8.5"
                      ry="4"
                      transform={`rotate(-20 ${plantX - 10} ${plantY - 56})`}
                      fill="#4ADE80"
                      stroke="#166534"
                      strokeWidth="1.1"
                    />
                    <ellipse
                      cx={plantX + 10}
                      cy={plantY - 59}
                      rx="8.5"
                      ry="4"
                      transform={`rotate(20 ${plantX + 10} ${plantY - 59})`}
                      fill="#22C55E"
                      stroke="#166534"
                      strokeWidth="1.1"
                    />

                    {/* Tahap 3: Kuncup siap mekar */}
                    {plantStage === 2 && (
                      <circle
                        cx={plantX}
                        cy={plantY - 74}
                        r="5.5"
                        fill="#FB7185"
                        stroke="#881337"
                        strokeWidth="1.2"
                      />
                    )}

                    {/* Tahap 4 (Panen): Bunga mekar indah, lalu jatuh ke samping pot */}
                    {plantStage === 3 && (
                      <g className={flowerFalling ? "animate-flower-fall" : ""}>
                        <circle
                          cx={plantX}
                          cy={plantY - 82}
                          r="5.5"
                          fill="#F43F5E"
                        />
                        <circle
                          cx={plantX + 7}
                          cy={plantY - 77}
                          r="5.5"
                          fill="#FB7185"
                        />
                        <circle
                          cx={plantX + 4}
                          cy={plantY - 69}
                          r="5.5"
                          fill="#F43F5E"
                        />
                        <circle
                          cx={plantX - 4}
                          cy={plantY - 69}
                          r="5.5"
                          fill="#FB7185"
                        />
                        <circle
                          cx={plantX - 7}
                          cy={plantY - 77}
                          r="5.5"
                          fill="#F43F5E"
                        />
                        <circle
                          cx={plantX}
                          cy={plantY - 75}
                          r="4.5"
                          fill="#FDE047"
                          stroke="#B45309"
                          strokeWidth="1"
                        />
                      </g>
                    )}
                  </g>
                )}

                {/* Animasi Gayung Miring + Aliran Air Menyiram Pot */}
                {watering && (
                  <g className="pointer-events-none">
                    {/* Riak percikan air di atas tanah pot */}
                    <ellipse
                      cx={plantX - 1}
                      cy={plantY - 26}
                      rx="9"
                      ry="3.2"
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="1.6"
                      className="animate-soil-ripple"
                    />

                    {/* Aliran air melengkung dari mulut gayung ke tanah pot */}
                    <path
                      d={`M${plantX + 16} ${plantY - 83} Q${plantX + 2} ${
                        plantY - 68
                      } ${plantX - 1} ${plantY - 27}`}
                      stroke="#38BDF8"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      fill="none"
                      className="animate-water-stream"
                    />
                    <path
                      d={`M${plantX + 18} ${plantY - 80} Q${plantX + 5} ${
                        plantY - 62
                      } ${plantX + 3} ${plantY - 28}`}
                      stroke="#BAE6FD"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      fill="none"
                      className="animate-water-stream"
                    />
                    <circle
                      cx={plantX - 5}
                      cy={plantY - 46}
                      r="2.2"
                      fill="#7DD3FC"
                      className="animate-water-drop"
                    />
                    <circle
                      cx={plantX + 4}
                      cy={plantY - 42}
                      r="2"
                      fill="#38BDF8"
                      className="animate-water-drop"
                    />

                    {/* Gayung miring menuang air */}
                    <g className="animate-gayung-pour">
                      <g
                        transform={`translate(${(plantX + 14).toFixed(1)}, ${(
                          plantY - 104
                        ).toFixed(1)})`}
                      >
                        {/* Gagang gayung */}
                        <rect
                          x="25"
                          y="10"
                          width="24"
                          height="5.5"
                          rx="2.75"
                          fill="#0284C7"
                          stroke="#0F172A"
                          strokeWidth="1.4"
                        />
                        {/* Badan gayung */}
                        <path
                          d="M3 8 H27 L24 26 C24 27.5 22.5 28.5 21 28.5 H9 C7.5 28.5 6 27.5 6 26 Z"
                          fill="#38BDF8"
                          stroke="#0F172A"
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                        />
                        {/* Air di dalam bibir gayung */}
                        <ellipse
                          cx="15"
                          cy="8"
                          rx="12"
                          ry="3.6"
                          fill="#BAE6FD"
                          stroke="#0F172A"
                          strokeWidth="1.3"
                        />
                        <ellipse
                          cx="14"
                          cy="8.5"
                          rx="8.5"
                          ry="2"
                          fill="#0EA5E9"
                          opacity="0.7"
                        />
                      </g>
                    </g>
                  </g>
                )}
              </g>
            </svg>
          </div>
        </div>
      </section>

      {/* Overlay Animasi Terbang Robot Gundam */}
      {flyingGundam && (
        <div
          aria-hidden="true"
          style={{
            left: `${flyingGundam.left}px`,
            top: `${flyingGundam.top}px`,
            width: `${flyingGundam.width}px`,
            height: `${flyingGundam.height}px`,
            opacity: flyingGundam.opacity,
          }}
          className="pointer-events-none fixed z-40"
        >
          <svg viewBox="0 0 74 82" fill="none" className="h-full w-full">
            <GundamArtwork isNight={isNight} flying />
          </svg>
        </div>
      )}
    </>
  );
}
