"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as Tone from "tone";
import { PITCH_PRESETS } from "@/types/song";

const MIN_SEMITONES = -8;
const MAX_SEMITONES = 8;

export function usePitchControl(initialSemitones = 0){
  const [semitones, setSemitones] = useState<number>(initialSemitones);
  const [isAudioReady, setIsAudioReady] = useState(false);

  const pitchShiftRef = useRef<Tone.PitchShift | null>(null);
  const playerRef = useRef<Tone.Player | null>(null);

  useEffect(() => {
    const pitchShift = new Tone.PitchShift({
      pitch: initialSemitones,
      windowSize: 0.05,
      delayTime: 0,
      feedback: 0,
    }).toDestination();

    pitchShiftRef.current = pitchShift;

    return () => {
      playerRef.current?.dispose();
      pitchShift.dispose();
      pitchShiftRef.current = null;
      playerRef.current = null;
    };
  }, [initialSemitones]);

  const setPitch = useCallback((value: number) => {
    const clamped = Math.max(MIN_SEMITONES, Math.min(MAX_SEMITONES, Math.round(value)));
    setSemitones(clamped);

    if (pitchShiftRef.current) {
      pitchShiftRef.current.pitch = clamped;
    }
  }, []);

  const stepPitch = useCallback(
    (delta: number) => {
      setPitch(semitones + delta);
    },
    [semitones, setPitch]
  );

  const resetPitch = useCallback(() => {
    setPitch(0);
  }, [setPitch]);

  const loadBackingTrack = useCallback(async (audioUrl: string) => {
    await Tone.start();
    playerRef.current?.dispose();

    const player = new Tone.Player({
      url: audioUrl,
      onload: () => setIsAudioReady(true),
    });

    if (pitchShiftRef.current) {
      player.connect(pitchShiftRef.current);
    }

    playerRef.current = player;
  }, []);

  const toggleBackingTrack = useCallback(async () => {
    const player = playerRef.current;
    if (!player || !player.loaded) return;

    await Tone.start();
    if (player.state === "started") {
      player.stop();
    } else {
      player.start();
    }
  }, []);

  return {
    semitones,
    presets: PITCH_PRESETS,
    isAudioReady,
    setPitch,
    stepPitch,
    resetPitch,
    loadBackingTrack,
    toggleBackingTrack,
  };

}