"use client";

import * as React from "react";

import {
  clickSoftSound,
  impactGlassLightSound,
  impactSoftMediumSound,
  notificationPopSound,
} from "@/lib/sound-assets";
import {
  type FallbackSynthKind,
  isAudioContextRunning,
  playDetentSound,
  playSoundSync,
  preloadSounds,
  unlockAudioContext,
} from "@/lib/sound-engine";

export type AppSoundName =
  | "click"
  | "tick"
  | "detent"
  | "key"
  | "toggle"
  | "open"
  | "copy"
  | "pop";

type SampleSoundName = Exclude<AppSoundName, "detent">;

const SOUND_PRESETS: Record<
  SampleSoundName,
  {
    dataUri: string;
    volume: number;
    rate?: number;
    jitter?: number;
    fallback: FallbackSynthKind;
  }
> = {
  click: {
    dataUri: clickSoftSound.dataUri,
    volume: 0.34,
    rate: 1.0,
    fallback: "click",
  },
  tick: {
    dataUri: clickSoftSound.dataUri,
    volume: 0.14,
    rate: 1.35,
    jitter: 0.05,
    fallback: "tick",
  },
  key: {
    dataUri: clickSoftSound.dataUri,
    volume: 0.16,
    rate: 1.18,
    jitter: 0.07,
    fallback: "tick",
  },
  toggle: {
    dataUri: impactSoftMediumSound.dataUri,
    volume: 0.24,
    rate: 1.1,
    fallback: "toggle",
  },
  open: {
    dataUri: impactSoftMediumSound.dataUri,
    volume: 0.18,
    rate: 0.92,
    fallback: "toggle",
  },
  copy: {
    dataUri: impactGlassLightSound.dataUri,
    volume: 0.22,
    rate: 1.12,
    fallback: "pop",
  },
  pop: {
    dataUri: notificationPopSound.dataUri,
    volume: 0.2,
    rate: 1.0,
    fallback: "pop",
  },
};

const UNIQUE_SOUND_URIS = [
  clickSoftSound.dataUri,
  impactSoftMediumSound.dataUri,
  impactGlassLightSound.dataUri,
  notificationPopSound.dataUri,
] as const;

const STORAGE_KEY = "shadcn-echarts:sound-enabled";
const SOUND_STORE_EVENT = "shadcn-echarts:sound-change";

function subscribeSoundPreference(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(SOUND_STORE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SOUND_STORE_EVENT, callback);
  };
}

function getSoundSnapshot() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === null ? true : stored === "true";
  } catch {
    return true;
  }
}

function getServerSoundSnapshot() {
  return true;
}

interface SoundContextValue {
  enabled: boolean;
  setEnabled: (enabled: boolean) => void;
  toggleEnabled: () => void;
  play: (name: AppSoundName, options?: { force?: boolean }) => void;
}

const SoundContext = React.createContext<SoundContextValue | null>(null);

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const enabled = React.useSyncExternalStore(
    subscribeSoundPreference,
    getSoundSnapshot,
    getServerSoundSnapshot,
  );

  React.useEffect(() => {
    preloadSounds(UNIQUE_SOUND_URIS);

    const cleanupGestures = () => {
      window.removeEventListener("pointerdown", onGesture, { capture: true });
      window.removeEventListener("touchstart", onGesture, { capture: true });
      window.removeEventListener("keydown", onGesture, { capture: true });
    };

    const onGesture = () => {
      unlockAudioContext();
      preloadSounds(UNIQUE_SOUND_URIS);
      if (isAudioContextRunning()) {
        cleanupGestures();
      }
    };

    window.addEventListener("pointerdown", onGesture, {
      capture: true,
      passive: true,
    });
    window.addEventListener("touchstart", onGesture, {
      capture: true,
      passive: true,
    });
    window.addEventListener("keydown", onGesture, {
      capture: true,
      passive: true,
    });

    return cleanupGestures;
  }, []);

  const setEnabled = React.useCallback((next: boolean) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      // Ignore storage errors in restricted contexts.
    }
    window.dispatchEvent(new Event(SOUND_STORE_EVENT));
  }, []);

  const play = React.useCallback(
    (name: AppSoundName, options?: { force?: boolean }) => {
      if (!enabled && !options?.force) {
        return;
      }

      if (name === "detent") {
        playDetentSound({
          volume: 0.22,
          pitch: 1 + (Math.random() * 2 - 1) * 0.04,
          requireRunning: true,
        });
        return;
      }

      const preset = SOUND_PRESETS[name];
      const baseRate = preset.rate ?? 1;
      const playbackRate = preset.jitter
        ? baseRate + (Math.random() * 2 - 1) * preset.jitter
        : baseRate;

      playSoundSync(preset.dataUri, {
        volume: preset.volume,
        playbackRate,
        fallback: preset.fallback,
      });
    },
    [enabled],
  );

  React.useEffect(() => {
    function onDocumentClick(event: MouseEvent) {
      if (!enabled) {
        return;
      }
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }

      const interactive = target.closest(
        'a[href], button:not(:disabled), [role="button"]:not([aria-disabled="true"]), [role="tab"]',
      );
      if (!interactive) {
        return;
      }

      const soundAttr = interactive.getAttribute("data-sound");
      if (soundAttr === "none" || soundAttr === "custom") {
        return;
      }

      play("click");
    }

    document.addEventListener("click", onDocumentClick, { capture: true });
    return () => {
      document.removeEventListener("click", onDocumentClick, { capture: true });
    };
  }, [enabled, play]);

  const toggleEnabled = React.useCallback(() => {
    const next = !enabled;
    setEnabled(next);
    if (next) {
      play("toggle", { force: true });
    }
  }, [enabled, play, setEnabled]);

  const value = React.useMemo(
    () => ({ enabled, setEnabled, toggleEnabled, play }),
    [enabled, setEnabled, toggleEnabled, play],
  );

  return (
    <SoundContext.Provider value={value}>{children}</SoundContext.Provider>
  );
}

export function useAppSound(): SoundContextValue {
  const context = React.useContext(SoundContext);
  if (!context) {
    throw new Error("useAppSound must be used within a SoundProvider");
  }
  return context;
}
