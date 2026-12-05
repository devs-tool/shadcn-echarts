type WebkitWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

let audioContext: AudioContext | null = null;
let audioUnlocked = false;
let lastDetentTime = -1;
const detentBufferCache = new WeakMap<AudioContext, AudioBuffer>();
const bufferCache = new Map<string, AudioBuffer>();
const pendingDecodes = new Map<string, Promise<AudioBuffer | null>>();

const MIN_DETENT_SPACING_S = 0.075;

export type FallbackSynthKind = "click" | "tick" | "toggle" | "pop";

export function isAudioContextRunning(): boolean {
  return audioContext !== null && audioContext.state === "running";
}

export function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") {
    return null;
  }
  if (!audioContext) {
    const AudioCtx =
      window.AudioContext ?? (window as WebkitWindow).webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }
    audioContext = new AudioCtx();
  }
  return audioContext;
}

export function unlockAudioContext(): void {
  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }

  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => {});
  }

  if (audioUnlocked) {
    return;
  }
  audioUnlocked = true;

  try {
    const silent = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = silent;
    source.connect(ctx.destination);
    source.start(0);
  } catch {
    audioUnlocked = false;
  }
}

function hasAudibleSignal(buffer: AudioBuffer): boolean {
  if (buffer.length === 0 || buffer.duration <= 0) {
    return false;
  }
  const channel = buffer.getChannelData(0);
  let peak = 0;
  for (let i = 0; i < channel.length; i += 1) {
    const abs = Math.abs(channel[i] ?? 0);
    if (abs > peak) {
      peak = abs;
    }
    if (peak > 0.002) {
      return true;
    }
  }
  return false;
}

function decodeBufferCompat(
  ctx: AudioContext,
  arrayBuffer: ArrayBuffer,
): Promise<AudioBuffer> {
  return new Promise((resolve, reject) => {
    let settled = false;
    const onSuccess = (decoded: AudioBuffer) => {
      if (settled) {
        return;
      }
      settled = true;
      resolve(decoded);
    };
    const onError = (err: unknown) => {
      if (settled) {
        return;
      }
      settled = true;
      reject(err);
    };

    try {
      const maybePromise = ctx.decodeAudioData(arrayBuffer, onSuccess, onError);
      if (maybePromise && typeof maybePromise.then === "function") {
        maybePromise.then(onSuccess, onError);
      }
    } catch (err) {
      onError(err);
    }
  });
}

export async function decodeAudioData(
  dataUri: string,
): Promise<AudioBuffer | null> {
  const cached = bufferCache.get(dataUri);
  if (cached) {
    return cached;
  }

  const existing = pendingDecodes.get(dataUri);
  if (existing) {
    return existing;
  }

  const ctx = getAudioContext();
  if (!ctx) {
    return null;
  }

  const promise = (async () => {
    try {
      const base64 = dataUri.split(",")[1];
      if (!base64) {
        return null;
      }

      const binaryString = atob(base64);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i += 1) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const audioBuffer = await decodeBufferCompat(ctx, bytes.buffer.slice(0));
      if (!hasAudibleSignal(audioBuffer)) {
        return null;
      }

      bufferCache.set(dataUri, audioBuffer);
      return audioBuffer;
    } catch {
      return null;
    } finally {
      pendingDecodes.delete(dataUri);
    }
  })();

  pendingDecodes.set(dataUri, promise);
  return promise;
}

export function preloadSounds(dataUris: readonly string[]): void {
  for (const uri of dataUris) {
    void decodeAudioData(uri);
  }
}

function playSynthFallback(
  ctx: AudioContext,
  kind: FallbackSynthKind,
  volume: number,
  playbackRate: number,
): void {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const safeVol = Math.min(0.35, Math.max(0.02, volume * 0.55));

  if (kind === "pop") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(520 * playbackRate, now);
    osc.frequency.exponentialRampToValueAtTime(860 * playbackRate, now + 0.055);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(safeVol, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);
    return;
  }

  if (kind === "toggle") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(340 * playbackRate, now);
    osc.frequency.exponentialRampToValueAtTime(190 * playbackRate, now + 0.035);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(safeVol, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
    return;
  }

  const startFreq = (kind === "tick" ? 1350 : 950) * playbackRate;
  const endFreq = (kind === "tick" ? 420 : 280) * playbackRate;
  const dur = kind === "tick" ? 0.016 : 0.024;

  osc.type = "triangle";
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(safeVol, now + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur + 0.005);
}

export interface PlaySoundOptions {
  volume?: number;
  playbackRate?: number;
  fallback?: FallbackSynthKind;
  onEnd?: () => void;
}

export interface SoundPlayback {
  stop: () => void;
}

function startBufferSource(
  ctx: AudioContext,
  buffer: AudioBuffer,
  volume: number,
  playbackRate: number,
  onEnd?: () => void,
): SoundPlayback {
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();

  source.buffer = buffer;
  source.playbackRate.value = playbackRate;
  gain.gain.value = volume;

  source.connect(gain);
  gain.connect(ctx.destination);
  source.onended = () => {
    onEnd?.();
  };
  source.start(0);

  return {
    stop: () => {
      try {
        source.stop();
      } catch {
        // Ignore already-stopped source errors.
      }
    },
  };
}

export function playSoundSync(
  dataUri: string,
  options: PlaySoundOptions = {},
): SoundPlayback {
  const { volume = 1, playbackRate = 1, fallback = "click", onEnd } = options;
  const ctx = getAudioContext();
  if (!ctx) {
    return { stop: () => {} };
  }

  unlockAudioContext();

  const cached = bufferCache.get(dataUri);
  if (cached) {
    try {
      return startBufferSource(ctx, cached, volume, playbackRate, onEnd);
    } catch {
      // Fall through to synth fallback.
    }
  }

  void decodeAudioData(dataUri);

  try {
    playSynthFallback(ctx, fallback, volume, playbackRate);
  } catch {
    // Ignore audio errors in restricted environments.
  }

  return { stop: () => {} };
}

function getDetentNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const cached = detentBufferCache.get(ctx);
  if (cached) {
    return cached;
  }

  const { sampleRate } = ctx;
  const length = Math.max(1, Math.round(sampleRate * 0.003));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  const decay = sampleRate * 0.00065;

  let seed = 13;
  for (let i = 0; i < length; i += 1) {
    seed = (seed * 16807) % 2147483647;
    const noise = (seed / 2147483647) * 2 - 1;
    data[i] = noise * 0.78 * Math.exp(-i / decay);
  }

  detentBufferCache.set(ctx, buffer);
  return buffer;
}

export interface PlayDetentOptions {
  volume?: number;
  pitch?: number;
  requireRunning?: boolean;
}

export function playDetentSound(options: PlayDetentOptions = {}): void {
  const { volume = 0.22, pitch = 1, requireRunning = true } = options;

  const ctx = requireRunning ? audioContext : getAudioContext();
  if (!ctx) {
    return;
  }

  if (requireRunning) {
    if (ctx.state !== "running") {
      return;
    }
  } else {
    unlockAudioContext();
  }

  const now = ctx.currentTime;
  if (lastDetentTime >= 0 && now - lastDetentTime < MIN_DETENT_SPACING_S) {
    return;
  }
  lastDetentTime = now;

  try {
    const safePitch = Math.min(1.25, Math.max(0.8, pitch));
    const safeVol = Math.min(0.4, Math.max(0.02, volume));

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = getDetentNoiseBuffer(ctx);
    noiseSource.playbackRate.value = safePitch;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(2400 * safePitch, now);
    filter.Q.setValueAtTime(1.6, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(safeVol * 0.85, now);

    noiseSource.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noiseSource.start(now);

    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1120 * safePitch, now);
    osc.frequency.exponentialRampToValueAtTime(420 * safePitch, now + 0.011);

    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.linearRampToValueAtTime(safeVol * 0.42, now + 0.0015);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.013);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.016);
  } catch {
    // Ignore audio errors in restricted environments.
  }
}
