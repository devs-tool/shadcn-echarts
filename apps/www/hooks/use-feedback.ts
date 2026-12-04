"use client";

import * as React from "react";
import { useWebHaptics } from "web-haptics/react";

import { type AppSoundName, useAppSound } from "@/components/sound-provider";

const HAPTIC_PRESET_MAP: Record<AppSoundName, string> = {
  click: "light",
  tick: "selection",
  detent: "selection",
  key: "light",
  toggle: "medium",
  open: "light",
  copy: "success",
  pop: "medium",
};

export function useFeedback(sound: AppSoundName = "click") {
  const { play } = useAppSound();
  const { trigger } = useWebHaptics();

  return React.useCallback(
    (overrideSound?: AppSoundName) => {
      const targetSound = overrideSound ?? sound;
      play(targetSound);
      try {
        void trigger(HAPTIC_PRESET_MAP[targetSound] ?? "light");
      } catch {
        // Ignore haptics errors on unsupported browsers.
      }
    },
    [play, sound, trigger],
  );
}
