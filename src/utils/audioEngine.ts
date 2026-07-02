// Web Audio API high-fidelity ambient synth engine
// Generates beautiful soundscapes matching each song's vibe!

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let playbackInterval: any = null;
let currentSongId: string | null = null;
let noteIndex = 0;

// Simple scales and chord progressions for our songs
const SOUND_TEMPLATES: Record<string, {
  bpm: number;
  chords: number[][]; // MIDI-style or frequencies
  melody: number[]; // Index into chord notes or scale
  oscillatorType: OscillatorType;
}> = {
  'good-feelings': {
    bpm: 116,
    // C major, G major, A minor, F major (uplifting pop feel)
    chords: [
      [261.63, 329.63, 392.00, 523.25], // C4
      [196.00, 246.94, 293.66, 392.00], // G3
      [220.00, 261.63, 329.63, 440.00], // Am3
      [174.61, 220.00, 261.63, 349.23], // F3
    ],
    melody: [2, 3, 2, 0, 1, 2, 3, 1],
    oscillatorType: 'sine',
  },
  'kill-bill': {
    bpm: 89,
    // D minor, G minor, A major, D minor (moody/melancholic R&B)
    chords: [
      [146.83, 220.00, 261.63, 293.66], // Dm
      [196.00, 233.08, 293.66, 392.00], // Gm
      [220.00, 277.18, 329.63, 440.00], // A maj
      [146.83, 220.00, 261.63, 293.66], // Dm
    ],
    melody: [3, 2, 1, 0, 3, 2, 3, 0],
    oscillatorType: 'triangle',
  },
  'drivers-license': {
    bpm: 72,
    // G major, E minor, C major, D major (emotional ballad feel)
    chords: [
      [196.00, 246.94, 293.66, 392.00], // G
      [164.81, 196.00, 246.94, 329.63], // Em
      [261.63, 329.63, 392.00, 523.25], // C
      [293.66, 369.99, 440.00, 587.33], // D
    ],
    melody: [0, 1, 2, 1, 0, 1, 2, 3],
    oscillatorType: 'triangle',
  }
};

function initAudio() {
  if (!audioCtx) {
    // Create AudioContext with fallback
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    audioCtx = new AudioContextClass();
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.3, audioCtx.currentTime);
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

// Play a single soft synth pluck
function playPluck(frequency: number, type: OscillatorType, duration = 0.6) {
  if (!audioCtx || !masterGain) return;

  const osc = audioCtx.createOscillator();
  const pluckGain = audioCtx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);

  // Soft envelope for a premium retro feel
  pluckGain.gain.setValueAtTime(0, audioCtx.currentTime);
  pluckGain.gain.linearRampToValueAtTime(0.18, audioCtx.currentTime + 0.04);
  pluckGain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

  osc.connect(pluckGain);
  pluckGain.connect(masterGain);

  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

// Play a low, warm bass note
function playBass(frequency: number, duration = 1.2) {
  if (!audioCtx || !masterGain) return;

  const osc = audioCtx.createOscillator();
  const bassGain = audioCtx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(frequency / 2, audioCtx.currentTime); // one octave down

  bassGain.gain.setValueAtTime(0, audioCtx.currentTime);
  bassGain.gain.linearRampToValueAtTime(0.25, audioCtx.currentTime + 0.1);
  bassGain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

  // Add low pass filter to make it warmer
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(180, audioCtx.currentTime);

  osc.connect(filter);
  filter.connect(bassGain);
  bassGain.connect(masterGain);

  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

export const startAudioEngine = (songId: string, speed = 1.0) => {
  try {
    initAudio();
  } catch (e) {
    console.error('Failed to initialize AudioContext:', e);
    return;
  }

  if (!audioCtx || !masterGain) return;

  // Stop previous engine run if playing
  stopAudioEngine();

  currentSongId = songId;
  const template = SOUND_TEMPLATES[songId] || SOUND_TEMPLATES['good-feelings'];
  const beatDuration = (60 / template.bpm) / speed; // scaled by speed!

  noteIndex = 0;

  // Schedule loop
  playbackInterval = setInterval(() => {
    if (!audioCtx || audioCtx.state === 'suspended') return;

    const chordIndex = Math.floor(noteIndex / 4) % template.chords.length;
    const currentChord = template.chords[chordIndex];
    const subBeat = noteIndex % 4;

    // Play bass on first beat of chord
    if (subBeat === 0) {
      playBass(currentChord[0], beatDuration * 3.5);
    }

    // Play chord voices as nice arpeggios
    if (subBeat === 0) {
      // Strum whole chord
      currentChord.forEach((freq, idx) => {
        setTimeout(() => {
          playPluck(freq, template.oscillatorType, beatDuration * 1.5);
        }, idx * 45); // slight strum delay
      });
    } else if (subBeat === 2) {
      // Mid pluck
      const midFreq = currentChord[1] * 2; // Octave up
      playPluck(midFreq, template.oscillatorType, beatDuration * 0.8);
    } else {
      // Melody pluck
      const melNoteIndex = template.melody[(noteIndex) % template.melody.length];
      const melFreq = currentChord[melNoteIndex % currentChord.length] * 2;
      playPluck(melFreq, template.oscillatorType, beatDuration * 0.5);
    }

    noteIndex++;
  }, beatDuration * 1000);
};

export const stopAudioEngine = () => {
  if (playbackInterval) {
    clearInterval(playbackInterval);
    playbackInterval = null;
  }
};

export const updateAudioVolume = (vol: number) => {
  if (masterGain && audioCtx) {
    // Keep it gentle, max 0.4 scale
    masterGain.gain.setValueAtTime(vol * 0.4, audioCtx.currentTime);
  }
};
