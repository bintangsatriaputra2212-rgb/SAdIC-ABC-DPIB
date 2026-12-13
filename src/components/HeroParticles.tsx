"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseVx: number;
  baseVy: number;
  radius: number;
  alpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  isStarFlare: boolean;
  colorDay: string;
  colorNight: string;
  shape: "dot" | "plus" | "square" | "diamond";
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  decay: number;
  color: string;
}

const DAY_PALETTE = [
  "14, 165, 233", // Sky blue arsitektural
  "37, 99, 235", // Cobalt blue
  "6, 182, 212", // Cyan blueprint
  "100, 116, 139", // Slate
  "217, 119, 6", // Amber hangat
];

const NIGHT_STAR_PALETTE = [
  "255, 255, 255", // Putih bintang terang
  "186, 230, 253", // Biru es terang
  "167, 243, 208", // Mint aurora lembut
  "253, 230, 138", // Emas bintang hangat
  "224, 231, 255", // Indigo pucat bercahaya
];

export const PARTICLE_RIPPLE_EVENT = "abc:particle-ripple";

export function triggerParticleRipple(x: number, y: number, strong = false) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(PARTICLE_RIPPLE_EVENT, {
      detail: { x, y, strong },
    })
  );
}

interface HeroParticlesProps {
  isNight: boolean;
}

export default function HeroParticles({ isNight }: HeroParticlesProps) {
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isNightRef = useRef(isNight);

  useEffect(() => {
    isNightRef.current = isNight;
  }, [isNight]);

  useEffect(() => {
    const bgCanvas = bgCanvasRef.current;
    const fxCanvas = fxCanvasRef.current;
    if (!bgCanvas || !fxCanvas) return;

    const bgCtx = bgCanvas.getContext("2d");
    const fxCtx = fxCanvas.getContext("2d");
    if (!bgCtx || !fxCtx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let bgAnimationId = 0;
    let fxAnimationId = 0;
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    const ripples: Ripple[] = [];
    const sparks: Spark[] = [];

    const targetPointer = {
      x: -9999,
      y: -9999,
      active: false,
    };

    const smoothPointer = {
      x: -9999,
      y: -9999,
      prevX: -9999,
      prevY: -9999,
      speed: 0,
      intensity: 0,
    };

    const createParticles = (w: number, h: number): Particle[] => {
      const areaFactor = Math.min(1.35, Math.max(0.75, (w * h) / (1280 * 800)));
      // Lebih ramai di kedua mode (siang ramai partikel, malam ramai bintang)
      const baseCount = w < 640 ? 95 : w < 1024 ? 165 : 245;
      const count = Math.round(baseCount * areaFactor);
      const shapes: Particle["shape"][] = [
        "dot",
        "dot",
        "dot",
        "dot",
        "plus",
        "square",
        "diamond",
      ];

      return Array.from({ length: count }, (_, idx) => {
        const isMedium = idx % 4 === 0;
        const baseVx = (Math.random() - 0.5) * 0.38;
        const baseVy = (Math.random() - 0.5) * 0.3 - 0.05;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: baseVx,
          vy: baseVy,
          baseVx,
          baseVy,
          radius: isMedium
            ? 2.1 + Math.random() * 1.7
            : 1.0 + Math.random() * 1.2,
          alpha: isMedium
            ? 0.2 + Math.random() * 0.28
            : 0.28 + Math.random() * 0.42,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.025 + Math.random() * 0.045,
          isStarFlare: idx % 7 === 0,
          colorDay: DAY_PALETTE[Math.floor(Math.random() * DAY_PALETTE.length)],
          colorNight:
            NIGHT_STAR_PALETTE[
              Math.floor(Math.random() * NIGHT_STAR_PALETTE.length)
            ],
          shape: shapes[Math.floor(Math.random() * shapes.length)],
        };
      });
    };

    const resizeCanvases = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;

      for (const [canvas, ctx] of [
        [bgCanvas, bgCtx],
        [fxCanvas, fxCtx],
      ] as const) {
        canvas.width = Math.max(1, Math.floor(width * dpr));
        canvas.height = Math.max(1, Math.floor(height * dpr));
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      particles = createParticles(width, height);
    };

    /**
     * Jaga agar partikel/bintang tetap ramai di latar atas & tepi,
     * namun lembut di belakang teks form dan daftar tiket.
     */
    const getZoneOpacityMultiplier = (x: number, y: number): number => {
      const scrollY = window.scrollY;
      const heroBottomInViewport = Math.max(0, 380 - scrollY);

      if (y <= heroBottomInViewport) {
        return 1;
      }

      const centerHalfWidth = Math.min(width * 0.43, 390);
      const distFromCenterX = Math.abs(x - width / 2);

      if (distFromCenterX < centerHalfWidth) {
        const edgeRatio = distFromCenterX / centerHalfWidth;
        return 0.24 + Math.pow(edgeRatio, 2) * 0.56;
      }

      return 0.95;
    };

    const drawDayParticle = (
      p: Particle,
      highlightFactor: number,
      zoneMultiplier: number
    ) => {
      const alpha = Math.min(
        0.88,
        (p.alpha + highlightFactor * 0.4) * zoneMultiplier
      );
      if (alpha < 0.02) return;

      bgCtx.fillStyle = `rgba(${p.colorDay}, ${alpha})`;
      bgCtx.strokeStyle = `rgba(${p.colorDay}, ${alpha})`;

      if (p.shape === "dot") {
        bgCtx.beginPath();
        bgCtx.arc(p.x, p.y, p.radius + highlightFactor * 0.85, 0, Math.PI * 2);
        bgCtx.fill();
      } else if (p.shape === "square") {
        const size = (p.radius + 0.5) * 1.5;
        bgCtx.lineWidth = 1;
        bgCtx.strokeRect(p.x - size / 2, p.y - size / 2, size, size);
      } else if (p.shape === "diamond") {
        const r = p.radius + 1.05;
        bgCtx.lineWidth = 1;
        bgCtx.beginPath();
        bgCtx.moveTo(p.x, p.y - r);
        bgCtx.lineTo(p.x + r, p.y);
        bgCtx.lineTo(p.x, p.y + r);
        bgCtx.lineTo(p.x - r, p.y);
        bgCtx.closePath();
        bgCtx.stroke();
      } else {
        const arm = p.radius + 1.5;
        bgCtx.lineWidth = 1.1;
        bgCtx.beginPath();
        bgCtx.moveTo(p.x - arm, p.y);
        bgCtx.lineTo(p.x + arm, p.y);
        bgCtx.moveTo(p.x, p.y - arm);
        bgCtx.lineTo(p.x, p.y + arm);
        bgCtx.stroke();
      }
    };

    const drawNightStar = (
      p: Particle,
      highlightFactor: number,
      zoneMultiplier: number
    ) => {
      const twinkle = 0.62 + 0.38 * Math.sin(p.twinklePhase);
      const alpha = Math.min(
        0.98,
        (p.alpha * 1.35 * twinkle + highlightFactor * 0.45) * zoneMultiplier
      );
      if (alpha < 0.025) return;

      const starRadius = p.radius * (0.9 + twinkle * 0.25) + highlightFactor * 0.8;

      // Halo cahaya lembut di sekitar bintang
      if (p.isStarFlare || highlightFactor > 0.2) {
        const glowRadius = starRadius * (p.isStarFlare ? 4.4 : 3.2);
        const halo = bgCtx.createRadialGradient(
          p.x,
          p.y,
          0,
          p.x,
          p.y,
          glowRadius
        );
        halo.addColorStop(0, `rgba(${p.colorNight}, ${alpha * 0.55})`);
        halo.addColorStop(1, `rgba(${p.colorNight}, 0)`);
        bgCtx.fillStyle = halo;
        bgCtx.beginPath();
        bgCtx.arc(p.x, p.y, glowRadius, 0, Math.PI * 2);
        bgCtx.fill();
      }

      // Inti bintang terang
      bgCtx.fillStyle = `rgba(${p.colorNight}, ${alpha})`;
      bgCtx.beginPath();
      bgCtx.arc(p.x, p.y, starRadius, 0, Math.PI * 2);
      bgCtx.fill();

      // Kilau silang 4 titik untuk bintang paling terang
      if (p.isStarFlare && twinkle > 0.72) {
        const arm = starRadius * 2.6;
        bgCtx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.85})`;
        bgCtx.lineWidth = 0.9;
        bgCtx.beginPath();
        bgCtx.moveTo(p.x - arm, p.y);
        bgCtx.lineTo(p.x + arm, p.y);
        bgCtx.moveTo(p.x, p.y - arm);
        bgCtx.lineTo(p.x, p.y + arm);
        bgCtx.stroke();
      }
    };

    const renderFxFrame = () => {
      fxCtx.clearRect(0, 0, width, height);

      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += (r.maxRadius - r.radius) * 0.11 + 1.6;
        r.alpha *= 0.91;

        if (r.alpha <= 0.015 || r.radius >= r.maxRadius) {
          ripples.splice(i, 1);
          continue;
        }

        fxCtx.strokeStyle = `rgba(${r.color}, ${r.alpha})`;
        fxCtx.lineWidth = 1.6;
        fxCtx.beginPath();
        fxCtx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        fxCtx.stroke();
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.94;
        s.vy = s.vy * 0.94 + 0.03;
        s.alpha -= s.decay;

        if (s.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }

        fxCtx.fillStyle = `rgba(${s.color}, ${s.alpha})`;
        fxCtx.beginPath();
        fxCtx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        fxCtx.fill();
      }

      if (ripples.length > 0 || sparks.length > 0) {
        fxAnimationId = window.requestAnimationFrame(renderFxFrame);
      } else {
        fxAnimationId = 0;
      }
    };

    const spawnRippleAndSparks = (x: number, y: number, strong = false) => {
      if (prefersReducedMotion) return;

      const night = isNightRef.current;
      const activePalette = night ? NIGHT_STAR_PALETTE : DAY_PALETTE;

      ripples.push({
        x,
        y,
        radius: 8,
        maxRadius: strong ? 155 : 92,
        alpha: strong ? 0.56 : 0.36,
        color: night ? "56, 189, 248" : strong ? "14, 165, 233" : "56, 189, 248",
      });

      if (strong) {
        ripples.push({
          x,
          y,
          radius: 2,
          maxRadius: 112,
          alpha: 0.44,
          color: night ? "167, 243, 208" : "217, 119, 6",
        });
      }

      const sparkCount = strong ? 18 : 9;
      for (let i = 0; i < sparkCount; i++) {
        const angle =
          (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.4;
        const velocity =
          (strong ? 2.6 : 1.6) + Math.random() * (strong ? 2.8 : 1.7);
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * velocity,
          vy: Math.sin(angle) * velocity - (strong ? 0.6 : 0.2),
          radius: (strong ? 1.7 : 1.3) + Math.random() * 1.5,
          alpha: strong ? 0.9 : 0.7,
          decay:
            (strong ? 0.022 : 0.028) + Math.random() * 0.012,
          color:
            activePalette[Math.floor(Math.random() * activePalette.length)],
        });
      }

      const pushRadius = strong ? 220 : 145;
      for (const p of particles) {
        const dx = p.x - x;
        const dy = p.y - y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < pushRadius) {
          const strength =
            ((pushRadius - dist) / pushRadius) * (strong ? 3.8 : 2.1);
          p.vx += (dx / dist) * strength;
          p.vy += (dy / dist) * strength;
        }
      }

      if (!fxAnimationId) {
        fxAnimationId = window.requestAnimationFrame(renderFxFrame);
      }
    };

    const renderBgFrame = () => {
      bgCtx.clearRect(0, 0, width, height);
      const night = isNightRef.current;

      if (targetPointer.active) {
        if (smoothPointer.x < -1000) {
          smoothPointer.x = targetPointer.x;
          smoothPointer.y = targetPointer.y;
          smoothPointer.prevX = targetPointer.x;
          smoothPointer.prevY = targetPointer.y;
        } else {
          smoothPointer.prevX = smoothPointer.x;
          smoothPointer.prevY = smoothPointer.y;
          smoothPointer.x += (targetPointer.x - smoothPointer.x) * 0.16;
          smoothPointer.y += (targetPointer.y - smoothPointer.y) * 0.16;
        }
        const moveDist = Math.hypot(
          smoothPointer.x - smoothPointer.prevX,
          smoothPointer.y - smoothPointer.prevY
        );
        smoothPointer.speed = Math.min(20, moveDist);
        smoothPointer.intensity += (1 - smoothPointer.intensity) * 0.14;
      } else {
        smoothPointer.speed *= 0.9;
        smoothPointer.intensity += (0 - smoothPointer.intensity) * 0.08;
      }

      // Spotlight / aura halus mengikuti pointer
      if (smoothPointer.intensity > 0.015) {
        const cursorZone = getZoneOpacityMultiplier(
          smoothPointer.x,
          smoothPointer.y
        );
        const auraAlpha =
          (night ? 0.16 : 0.115) *
          smoothPointer.intensity *
          (0.45 + cursorZone * 0.55);
        const glow = bgCtx.createRadialGradient(
          smoothPointer.x,
          smoothPointer.y,
          0,
          smoothPointer.x,
          smoothPointer.y,
          240
        );
        if (night) {
          glow.addColorStop(0, `rgba(56, 189, 248, ${auraAlpha})`);
          glow.addColorStop(0.48, `rgba(16, 185, 129, ${auraAlpha * 0.55})`);
          glow.addColorStop(0.78, `rgba(139, 92, 246, ${auraAlpha * 0.35})`);
        } else {
          glow.addColorStop(0, `rgba(14, 165, 233, ${auraAlpha})`);
          glow.addColorStop(0.48, `rgba(56, 189, 248, ${auraAlpha * 0.5})`);
          glow.addColorStop(0.75, `rgba(217, 119, 6, ${auraAlpha * 0.35})`);
        }
        glow.addColorStop(1, "rgba(255, 255, 255, 0)");
        bgCtx.fillStyle = glow;
        bgCtx.fillRect(0, 0, width, height);
      }

      const interactionRadius = 185;
      const speedBoost = 1 + Math.min(0.85, smoothPointer.speed * 0.05);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        let highlight = 0;

        if (!prefersReducedMotion) {
          p.twinklePhase += p.twinkleSpeed;

          if (smoothPointer.intensity > 0.04) {
            const dx = p.x - smoothPointer.x;
            const dy = p.y - smoothPointer.y;
            const dist = Math.hypot(dx, dy);

            if (dist > 0 && dist < interactionRadius) {
              const force =
                ((interactionRadius - dist) / interactionRadius) *
                smoothPointer.intensity;
              highlight = force;
              const angle = Math.atan2(dy, dx);
              p.vx +=
                (Math.cos(angle) * force * 0.36 -
                  Math.sin(angle) * force * 0.13) *
                speedBoost;
              p.vy +=
                (Math.sin(angle) * force * 0.36 +
                  Math.cos(angle) * force * 0.13) *
                speedBoost;
            }
          }

          p.vx += (p.baseVx - p.vx) * 0.042;
          p.vy += (p.baseVy - p.vy) * 0.042;
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < -16) p.x = width + 16;
          if (p.x > width + 16) p.x = -16;
          if (p.y < -16) p.y = height + 16;
          if (p.y > height + 16) p.y = -16;
        }

        const zoneMultiplier = getZoneOpacityMultiplier(p.x, p.y);

        // Garis konstelasi di sekitar pointer
        if (smoothPointer.intensity > 0.08 && zoneMultiplier > 0.28) {
          const distToCursor = Math.hypot(
            p.x - smoothPointer.x,
            p.y - smoothPointer.y
          );
          if (distToCursor < 175) {
            for (let j = i + 1; j < particles.length; j++) {
              const q = particles[j];
              const pairDist = Math.hypot(p.x - q.x, p.y - q.y);
              if (pairDist < 90) {
                const lineAlpha =
                  (1 - pairDist / 90) *
                  (1 - distToCursor / 175) *
                  (night ? 0.28 : 0.2) *
                  smoothPointer.intensity *
                  zoneMultiplier;
                if (lineAlpha > 0.014) {
                  bgCtx.strokeStyle = night
                    ? `rgba(125, 211, 252, ${lineAlpha})`
                    : `rgba(14, 165, 233, ${lineAlpha})`;
                  bgCtx.lineWidth = 0.85;
                  bgCtx.beginPath();
                  bgCtx.moveTo(p.x, p.y);
                  bgCtx.lineTo(q.x, q.y);
                  bgCtx.stroke();
                }
              }
            }
          }
        }

        if (night) {
          drawNightStar(p, highlight, zoneMultiplier);
        } else {
          drawDayParticle(p, highlight, zoneMultiplier);
        }
      }

      if (!prefersReducedMotion) {
        bgAnimationId = window.requestAnimationFrame(renderBgFrame);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      targetPointer.x = e.clientX;
      targetPointer.y = e.clientY;
      targetPointer.active = true;
    };

    const handlePointerLeave = () => {
      targetPointer.active = false;
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const actionEl = target.closest("button, a");
      if (actionEl) {
        const isSubmit =
          actionEl instanceof HTMLButtonElement && actionEl.type === "submit";
        if (!isSubmit) {
          spawnRippleAndSparks(e.clientX, e.clientY, false);
        }
      } else {
        spawnRippleAndSparks(e.clientX, e.clientY, false);
      }
    };

    const handleCustomRipple = (e: Event) => {
      const custom = e as CustomEvent<{
        x?: number;
        y?: number;
        strong?: boolean;
      }>;
      if (
        typeof custom.detail?.x === "number" &&
        typeof custom.detail?.y === "number"
      ) {
        spawnRippleAndSparks(
          custom.detail.x,
          custom.detail.y,
          Boolean(custom.detail.strong)
        );
      }
    };

    resizeCanvases();
    renderBgFrame();

    window.addEventListener("resize", resizeCanvases);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener(PARTICLE_RIPPLE_EVENT, handleCustomRipple);
    document.addEventListener("mouseleave", handlePointerLeave);

    return () => {
      if (bgAnimationId) window.cancelAnimationFrame(bgAnimationId);
      if (fxAnimationId) window.cancelAnimationFrame(fxAnimationId);
      window.removeEventListener("resize", resizeCanvases);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener(PARTICLE_RIPPLE_EVENT, handleCustomRipple);
      document.removeEventListener("mouseleave", handlePointerLeave);
    };
  }, []);

  return (
    <>
      <canvas
        ref={bgCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[2] h-full w-full"
      />
      <canvas
        ref={fxCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[25] h-full w-full"
      />
    </>
  );
}
