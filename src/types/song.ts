export interface Song {
  id: string;
  title: string;
  channelTitle: string;
  thumbnail: string;
  duration?: string;
}

export interface LyricLine {
  time: number;
  text: string;
}

export interface PitchPreset {
  label: string;
  semitones: number;
}

export const PITCH_PRESETS: PitchPreset[] = [
  {label: "MALE (-4)", semitones: -4},
  {label: "ORIGINAL", semitones: 0},
  {label: "FEMALE (+4)", semitones: 4},
]