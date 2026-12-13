"use client";

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === "suspended") {
    void sharedCtx.resume();
  }
  return sharedCtx;
}

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

export function playLampSwitchSound(toNight: boolean, muted: boolean) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Bunyi klik saklar mekanis
  const clickOsc = ctx.createOscillator();
  const clickGain = ctx.createGain();
  clickOsc.type = "triangle";
  clickOsc.frequency.setValueAtTime(toNight ? 620 : 880, now);
  clickOsc.frequency.exponentialRampToValueAtTime(180, now + 0.045);
  clickGain.gain.setValueAtTime(0.16, now);
  clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
  clickOsc.connect(clickGain).connect(ctx.destination);
  clickOsc.start(now);
  clickOsc.stop(now + 0.055);

  // Nada suasana halus
  const toneOsc = ctx.createOscillator();
  const toneGain = ctx.createGain();
  toneOsc.type = "sine";
  toneOsc.frequency.setValueAtTime(toNight ? 392 : 523.25, now + 0.03);
  toneOsc.frequency.exponentialRampToValueAtTime(
    toNight ? 293.66 : 659.25,
    now + 0.24
  );
  toneGain.gain.setValueAtTime(0.06, now + 0.03);
  toneGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
  toneOsc.connect(toneGain).connect(ctx.destination);
  toneOsc.start(now + 0.03);
  toneOsc.stop(now + 0.27);
}

export function playCatSound(
  action: "purr" | "meow" | "lick",
  muted: boolean
) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  if (action === "purr") {
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const mainGain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(56, now);

    lfo.type = "sine";
    lfo.frequency.setValueAtTime(24, now);
    lfoGain.gain.setValueAtTime(0.045, now);

    mainGain.gain.setValueAtTime(0.001, now);
    mainGain.gain.linearRampToValueAtTime(0.09, now + 0.12);
    mainGain.gain.linearRampToValueAtTime(0.075, now + 0.65);
    mainGain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);

    lfo.connect(lfoGain).connect(mainGain.gain);
    osc.connect(mainGain).connect(ctx.destination);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.96);
    lfo.stop(now + 0.96);
    return;
  }

  if (action === "meow") {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.linearRampToValueAtTime(790, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(430, now + 0.42);

    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1100, now);
    filter.Q.setValueAtTime(2.2, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

    osc.connect(filter).connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.45);
    return;
  }

  // "lick" -> dua kali suara slurp-slurp lembut
  for (let i = 0; i < 2; i++) {
    const start = now + i * 0.22;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(340, start);
    osc.frequency.exponentialRampToValueAtTime(860, start + 0.11);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.08, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.13);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.14);
  }
}

export function playWaterSplashSound(isHarvest: boolean, muted: boolean) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Aliran air menuang dari gayung yang halus dan bertahap
  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, 0.72);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1050, now);
  filter.frequency.linearRampToValueAtTime(1850, now + 0.22);
  filter.frequency.exponentialRampToValueAtTime(880, now + 0.68);
  filter.Q.setValueAtTime(1.6, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.085, now + 0.12);
  gain.gain.setValueAtTime(0.08, now + 0.42);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
  noise.connect(filter).connect(gain).connect(ctx.destination);
  noise.start(now);

  // Tetesan gelembung kecil berturut-turut saat air mengenai tanah pot
  const dropTimes = [0.14, 0.28, 0.42, 0.56];
  dropTimes.forEach((offset, idx) => {
    const start = now + offset;
    const drop = ctx.createOscillator();
    const dropGain = ctx.createGain();
    drop.type = "sine";
    drop.frequency.setValueAtTime(480 + idx * 55, start);
    drop.frequency.exponentialRampToValueAtTime(980 + idx * 70, start + 0.09);
    dropGain.gain.setValueAtTime(0.001, start);
    dropGain.gain.linearRampToValueAtTime(0.045, start + 0.02);
    dropGain.gain.exponentialRampToValueAtTime(0.001, start + 0.11);
    drop.connect(dropGain).connect(ctx.destination);
    drop.start(start);
    drop.stop(start + 0.12);
  });

  if (isHarvest) {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const start = now + 0.2 + idx * 0.08;
      const osc = ctx.createOscillator();
      const nGain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      nGain.gain.setValueAtTime(0.065, start);
      nGain.gain.exponentialRampToValueAtTime(0.001, start + 0.26);
      osc.connect(nGain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.27);
    });
  }
}

export function playGundamJetSound(muted: boolean) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, 0.9);
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(400, now);
  filter.frequency.exponentialRampToValueAtTime(2200, now + 0.35);
  filter.frequency.exponentialRampToValueAtTime(320, now + 0.88);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.14, now + 0.12);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.89);
  noise.connect(filter).connect(gain).connect(ctx.destination);
  noise.start(now);

  const sweep = ctx.createOscillator();
  const sGain = ctx.createGain();
  sweep.type = "sawtooth";
  sweep.frequency.setValueAtTime(180, now);
  sweep.frequency.exponentialRampToValueAtTime(720, now + 0.45);
  sGain.gain.setValueAtTime(0.035, now);
  sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
  sweep.connect(sGain).connect(ctx.destination);
  sweep.start(now);
  sweep.stop(now + 0.48);
}

export function playHotWheelsDriftSound(muted: boolean) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 1. Deru mesin mini Hot Wheels keluar rak & masuk kembali
  const engineOsc = ctx.createOscillator();
  const engineFilter = ctx.createBiquadFilter();
  const engineGain = ctx.createGain();

  engineOsc.type = "sawtooth";
  engineOsc.frequency.setValueAtTime(105, now);
  engineOsc.frequency.exponentialRampToValueAtTime(245, now + 0.35);
  engineOsc.frequency.linearRampToValueAtTime(195, now + 0.85);
  engineOsc.frequency.linearRampToValueAtTime(230, now + 1.25);
  engineOsc.frequency.exponentialRampToValueAtTime(92, now + 1.85);

  engineFilter.type = "lowpass";
  engineFilter.frequency.setValueAtTime(820, now);

  engineGain.gain.setValueAtTime(0.001, now);
  engineGain.gain.linearRampToValueAtTime(0.065, now + 0.1);
  engineGain.gain.setValueAtTime(0.06, now + 1.35);
  engineGain.gain.exponentialRampToValueAtTime(0.001, now + 1.88);

  engineOsc.connect(engineFilter).connect(engineGain).connect(ctx.destination);
  engineOsc.start(now);
  engineOsc.stop(now + 1.9);

  // 2. Gesekan ban / tire screech sintetis yang halus saat mobil melakukan drift
  const screechNoise = ctx.createBufferSource();
  screechNoise.buffer = createNoiseBuffer(ctx, 1.25);

  const bpMain = ctx.createBiquadFilter();
  bpMain.type = "bandpass";
  bpMain.frequency.setValueAtTime(1050, now + 0.32);
  bpMain.frequency.linearRampToValueAtTime(1520, now + 0.65);
  bpMain.frequency.linearRampToValueAtTime(1220, now + 0.98);
  bpMain.frequency.linearRampToValueAtTime(1440, now + 1.22);
  bpMain.frequency.exponentialRampToValueAtTime(960, now + 1.5);
  bpMain.Q.setValueAtTime(6.0, now);

  const screechGain = ctx.createGain();
  screechGain.gain.setValueAtTime(0.001, now + 0.3);
  screechGain.gain.linearRampToValueAtTime(0.06, now + 0.45);
  screechGain.gain.linearRampToValueAtTime(0.042, now + 0.85);
  screechGain.gain.linearRampToValueAtTime(0.055, now + 1.12);
  screechGain.gain.exponentialRampToValueAtTime(0.001, now + 1.52);

  screechNoise.connect(bpMain).connect(screechGain).connect(ctx.destination);
  screechNoise.start(now + 0.3);
  screechNoise.stop(now + 1.54);
}

export function playClockAlarmSound(muted: boolean) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  for (let i = 0; i < 4; i++) {
    const start = now + i * 0.085;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(i % 2 === 0 ? 1320 : 1680, start);
    gain.gain.setValueAtTime(0.075, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.075);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.08);
  }
}

export function playLaptopPowerSound(turningOn: boolean, muted: boolean) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Klik tombol daya lembut
  const clickOsc = ctx.createOscillator();
  const clickGain = ctx.createGain();
  clickOsc.type = "triangle";
  clickOsc.frequency.setValueAtTime(turningOn ? 720 : 540, now);
  clickOsc.frequency.exponentialRampToValueAtTime(220, now + 0.04);
  clickGain.gain.setValueAtTime(0.11, now);
  clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
  clickOsc.connect(clickGain).connect(ctx.destination);
  clickOsc.start(now);
  clickOsc.stop(now + 0.05);

  const notes = turningOn ? [523.25, 659.25, 783.99] : [523.25, 349.23];
  notes.forEach((f, idx) => {
    const start = now + 0.04 + idx * 0.055;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(f, start);
    gain.gain.setValueAtTime(0.055, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.15);
  });
}

export function playChairSwivelSound(muted: boolean) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, 0.25);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(480, now);
  filter.frequency.linearRampToValueAtTime(720, now + 0.22);
  filter.Q.setValueAtTime(3.2, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.065, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
  noise.connect(filter).connect(gain).connect(ctx.destination);
  noise.start(now);
}

export function playPaperCrinkleSound(muted: boolean) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Ledakan pendek noise berfilter tinggi untuk tekstur suara "kresek-kresek" kertas
  const bursts = [
    { offset: 0, dur: 0.075, freq: 2600, peak: 0.11 },
    { offset: 0.055, dur: 0.08, freq: 3400, peak: 0.13 },
    { offset: 0.125, dur: 0.07, freq: 2900, peak: 0.1 },
    { offset: 0.185, dur: 0.095, freq: 3800, peak: 0.12 },
    { offset: 0.26, dur: 0.07, freq: 2500, peak: 0.08 },
  ];

  bursts.forEach(({ offset, dur, freq, peak }) => {
    const start = now + offset;
    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, dur);

    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(1400, start);

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(freq, start);
    bp.frequency.linearRampToValueAtTime(freq * 1.25, start + dur * 0.6);
    bp.Q.setValueAtTime(2.6, start);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

    noise.connect(hp).connect(bp).connect(gain).connect(ctx.destination);
    noise.start(start);
  });
}

export function playBooksFallSound(muted: boolean) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 1. Getaran rak kayu ringan sebelum buku jatuh
  for (let i = 0; i < 4; i++) {
    const start = now + i * 0.12;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(160 + (i % 2) * 35, start);
    osc.frequency.exponentialRampToValueAtTime(85, start + 0.07);
    gain.gain.setValueAtTime(0.055, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.075);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.08);
  }

  // 2. Suara buku berjatuhan berturut-turut ke lantai
  const thuds = [0.64, 0.74, 0.84, 0.96, 1.08];
  thuds.forEach((offset, idx) => {
    const start = now + offset;
    const thump = ctx.createOscillator();
    const tGain = ctx.createGain();
    thump.type = "sine";
    thump.frequency.setValueAtTime(145 - idx * 8, start);
    thump.frequency.exponentialRampToValueAtTime(52, start + 0.11);
    tGain.gain.setValueAtTime(0.11, start);
    tGain.gain.exponentialRampToValueAtTime(0.001, start + 0.12);
    thump.connect(tGain).connect(ctx.destination);
    thump.start(start);
    thump.stop(start + 0.13);

    const slap = ctx.createBufferSource();
    slap.buffer = createNoiseBuffer(ctx, 0.07);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(920, start);
    const sGain = ctx.createGain();
    sGain.gain.setValueAtTime(0.065, start);
    sGain.gain.exponentialRampToValueAtTime(0.001, start + 0.065);
    slap.connect(lp).connect(sGain).connect(ctx.destination);
    slap.start(start);
  });
}

export function playDrawerSlideSound(opening: boolean, muted: boolean) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, 0.22);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(opening ? 380 : 540, now);
  filter.frequency.linearRampToValueAtTime(opening ? 640 : 320, now + 0.2);
  filter.Q.setValueAtTime(2.4, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.08, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
  noise.connect(filter).connect(gain).connect(ctx.destination);
  noise.start(now);

  // Klik halus di akhir tarikan/tutup laci
  const clickStart = now + (opening ? 0.16 : 0.17);
  const osc = ctx.createOscillator();
  const cGain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(opening ? 440 : 260, clickStart);
  osc.frequency.exponentialRampToValueAtTime(110, clickStart + 0.045);
  cGain.gain.setValueAtTime(0.07, clickStart);
  cGain.gain.exponentialRampToValueAtTime(0.001, clickStart + 0.05);
  osc.connect(cGain).connect(ctx.destination);
  osc.start(clickStart);
  osc.stop(clickStart + 0.055);
}
