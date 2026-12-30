/* JazzTown 互动爵士乐理速查卡脚本（中英文共用，含 Web Audio 暖色电钢琴合成器） */
(() => {
  const isEn = document.documentElement.lang.toLowerCase().startsWith('en');

  // 1. Web Audio API 音频引擎
  let audioCtx = null;
  function getAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function playPolyChord(midis, duration = 1.3, timeOffset = 0, onPlay = null) {
    const ctx = getAudioContext();
    if (!ctx) return;
    const startTime = ctx.currentTime + timeOffset;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, startTime);
    masterGain.gain.linearRampToValueAtTime(0.28, startTime + 0.03);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(1600, startTime);
    lowpass.frequency.exponentialRampToValueAtTime(600, startTime + duration);

    masterGain.connect(lowpass);
    lowpass.connect(ctx.destination);

    midis.forEach(midi => {
      const freq = midiToFreq(midi);
      const osc1 = ctx.createOscillator();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, startTime);

      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, startTime);

      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.18, startTime);

      osc1.connect(masterGain);
      osc2.connect(g2);
      g2.connect(masterGain);

      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + duration + 0.1);
      osc2.stop(startTime + duration + 0.1);
    });

    if (onPlay && typeof onPlay === 'function') {
      setTimeout(onPlay, Math.max(0, timeOffset * 1000));
    }
  }

  function playScaleArpeggio(midis, interval = 0.24, noteDuration = 0.55, onNoteStep = null) {
    const ctx = getAudioContext();
    if (!ctx) return;
    midis.forEach((midi, idx) => {
      const t = ctx.currentTime + idx * interval;
      const freq = midiToFreq(midi);
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.22, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + noteDuration);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2200, t);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + noteDuration + 0.05);

      if (onNoteStep) {
        setTimeout(() => onNoteStep(idx), idx * interval * 1000);
      }
    });
    if (onNoteStep) {
      setTimeout(() => onNoteStep(-1), midis.length * interval * 1000 + 300);
    }
  }

  // 2. 通用音名与调式键位
  const NOTE_FLAT = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  const NOTE_SHARP = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  const MODE_KEYS = [
    { id: 'C', name: 'C', midiRoot: 60, useSharp: false },
    { id: 'D', name: 'D', midiRoot: 62, useSharp: true },
    { id: 'Eb', name: 'E♭', midiRoot: 63, useSharp: false },
    { id: 'F', name: 'F', midiRoot: 53, useSharp: false },
    { id: 'G', name: 'G', midiRoot: 55, useSharp: false },
    { id: 'A', name: 'A', midiRoot: 57, useSharp: true },
    { id: 'Bb', name: 'B♭', midiRoot: 58, useSharp: false }
  ];
  const keyDisplayMap = { C: 'C', F: 'F', Bb: 'B♭', Eb: 'E♭', Ab: 'A♭', Db: 'D♭', G: 'G', D: 'D', A: 'A', E: 'E' };

  // 3. 中/英文本与乐理数据（Ab7 修正为标准 A♭-C-E♭-G♭-B♭ 把位）
  const DATA_MAJOR_251 = isEn ? {
      "C": {
        keyLabel: "C Major",
        ii: { name: "Dm7", tones: "D · F · A · C", formula: "1 - ♭3 - 5 - ♭7", voicingA: "F · A · C · E (3-5-7-9)", voicingB: "C · E · F · A (7-9-3-5)", midis: [50, 53, 57, 60, 64] },
        V:  { name: "G7", tones: "G · B · D · F", formula: "1 - 3 - 5 - ♭7", voicingA: "B · E · F · A (3-13-7-9)", voicingB: "F · A · B · E (7-9-3-13)", midis: [43, 53, 57, 59, 64] },
        I:  { name: "Cmaj7", tones: "C · E · G · B", formula: "1 - 3 - 5 - 7", voicingA: "E · G · B · D (3-5-7-9)", voicingB: "B · D · E · G (7-9-3-5)", midis: [48, 52, 55, 59, 62] }
      },
      "F": {
        keyLabel: "F Major",
        ii: { name: "Gm7", tones: "G · B♭ · D · F", formula: "1 - ♭3 - 5 - ♭7", voicingA: "B♭ · D · F · A (3-5-7-9)", voicingB: "F · A · B♭ · D (7-9-3-5)", midis: [43, 55, 58, 62, 65] },
        V:  { name: "C7", tones: "C · E · G · B♭", formula: "1 - 3 - 5 - ♭7", voicingA: "E · A · B♭ · D (3-13-7-9)", voicingB: "B♭ · D · E · A (7-9-3-13)", midis: [48, 52, 57, 58, 62] },
        I:  { name: "Fmaj7", tones: "F · A · C · E", formula: "1 - 3 - 5 - 7", voicingA: "A · C · E · G (3-5-7-9)", voicingB: "E · G · A · C (7-9-3-5)", midis: [41, 53, 57, 60, 64] }
      },
      "Bb": {
        keyLabel: "B♭ Major",
        ii: { name: "Cm7", tones: "C · E♭ · G · B♭", formula: "1 - ♭3 - 5 - ♭7", voicingA: "E♭ · G · B♭ · D (3-5-7-9)", voicingB: "B♭ · D · E♭ · G (7-9-3-5)", midis: [48, 51, 55, 58, 62] },
        V:  { name: "F7", tones: "F · A · C · E♭", formula: "1 - 3 - 5 - ♭7", voicingA: "A · D · E♭ · G (3-13-7-9)", voicingB: "E♭ · G · A · D (7-9-3-13)", midis: [41, 53, 57, 62, 63] },
        I:  { name: "B♭maj7", tones: "B♭ · D · F · A", formula: "1 - 3 - 5 - 7", voicingA: "D · F · A · C (3-5-7-9)", voicingB: "A · C · D · F (7-9-3-5)", midis: [46, 50, 53, 57, 60] }
      },
      "Eb": {
        keyLabel: "E♭ Major",
        ii: { name: "Fm7", tones: "F · A♭ · C · E♭", formula: "1 - ♭3 - 5 - ♭7", voicingA: "A♭ · C · E♭ · G (3-5-7-9)", voicingB: "E♭ · G · A♭ · C (7-9-3-5)", midis: [41, 53, 56, 60, 63] },
        V:  { name: "B♭7", tones: "B♭ · D · F · A♭", formula: "1 - 3 - 5 - ♭7", voicingA: "D · G · A♭ · C (3-13-7-9)", voicingB: "A♭ · C · D · G (7-9-3-13)", midis: [46, 50, 55, 56, 60] },
        I:  { name: "E♭maj7", tones: "E♭ · G · B♭ · D", formula: "1 - 3 - 5 - 7", voicingA: "G · B♭ · D · F (3-5-7-9)", voicingB: "D · F · G · B♭ (7-9-3-5)", midis: [51, 55, 58, 62, 65] }
      },
      "Ab": {
        keyLabel: "A♭ Major",
        ii: { name: "B♭m7", tones: "B♭ · D♭ · F · A♭", formula: "1 - ♭3 - 5 - ♭7", voicingA: "D♭ · F · A♭ · C (3-5-7-9)", voicingB: "A♭ · C · D♭ · F (7-9-3-5)", midis: [46, 49, 53, 56, 60] },
        V:  { name: "E♭7", tones: "E♭ · G · B♭ · D♭", formula: "1 - 3 - 5 - ♭7", voicingA: "G · C · D♭ · F (3-13-7-9)", voicingB: "D♭ · F · G · C (7-9-3-13)", midis: [51, 55, 60, 61, 65] },
        I:  { name: "A♭maj7", tones: "A♭ · C · E♭ · G", formula: "1 - 3 - 5 - 7", voicingA: "C · E♭ · G · B♭ (3-5-7-9)", voicingB: "G · B♭ · C · E♭ (7-9-3-5)", midis: [44, 48, 51, 55, 58] }
      },
      "Db": {
        keyLabel: "D♭ Major",
        ii: { name: "E♭m7", tones: "E♭ · G♭ · B♭ · D♭", formula: "1 - ♭3 - 5 - ♭7", voicingA: "G♭ · B♭ · D♭ · F (3-5-7-9)", voicingB: "D♭ · F · G♭ · B♭ (7-9-3-5)", midis: [51, 54, 58, 61, 65] },
        V:  { name: "A♭7", tones: "A♭ · C · E♭ · G♭", formula: "1 - 3 - 5 - ♭7", voicingA: "C · F · G♭ · B♭ (3-13-7-9)", voicingB: "G♭ · B♭ · C · F (7-9-3-13)", midis: [44, 48, 53, 54, 58] },
        I:  { name: "D♭maj7", tones: "D♭ · F · A♭ · C", formula: "1 - 3 - 5 - 7", voicingA: "F · A♭ · C · E♭ (3-5-7-9)", voicingB: "C · E♭ · F · A♭ (7-9-3-5)", midis: [49, 53, 56, 60, 63] }
      },
      "G": {
        keyLabel: "G Major",
        ii: { name: "Am7", tones: "A · C · E · G", formula: "1 - ♭3 - 5 - ♭7", voicingA: "C · E · G · B (3-5-7-9)", voicingB: "G · B · C · E (7-9-3-5)", midis: [45, 48, 52, 55, 59] },
        V:  { name: "D7", tones: "D · F♯ · A · C", formula: "1 - 3 - 5 - ♭7", voicingA: "F♯ · B · C · E (3-13-7-9)", voicingB: "C · E · F♯ · B (7-9-3-13)", midis: [50, 54, 59, 60, 64] },
        I:  { name: "Gmaj7", tones: "G · B · D · F♯", formula: "1 - 3 - 5 - 7", voicingA: "B · D · F♯ · A (3-5-7-9)", voicingB: "F♯ · A · B · D (7-9-3-5)", midis: [43, 55, 59, 62, 66] }
      },
      "D": {
        keyLabel: "D Major",
        ii: { name: "Em7", tones: "E · G · B · D", formula: "1 - ♭3 - 5 - ♭7", voicingA: "G · B · D · F♯ (3-5-7-9)", voicingB: "D · F♯ · G · B (7-9-3-5)", midis: [52, 55, 59, 62, 66] },
        V:  { name: "A7", tones: "A · C♯ · E · G", formula: "1 - 3 - 5 - ♭7", voicingA: "C♯ · F♯ · G · B (3-13-7-9)", voicingB: "G · B · C♯ · F♯ (7-9-3-13)", midis: [45, 49, 54, 55, 59] },
        I:  { name: "Dmaj7", tones: "D · F♯ · A · C♯", formula: "1 - 3 - 5 - 7", voicingA: "F♯ · A · C♯ · E (3-5-7-9)", voicingB: "C♯ · E · F♯ · A (7-9-3-5)", midis: [50, 54, 57, 61, 64] }
      },
      "A": {
        keyLabel: "A Major",
        ii: { name: "Bm7", tones: "B · D · F♯ · A", formula: "1 - ♭3 - 5 - ♭7", voicingA: "D · F♯ · A · C♯ (3-5-7-9)", voicingB: "A · C♯ · D · F♯ (7-9-3-5)", midis: [47, 50, 54, 57, 61] },
        V:  { name: "E7", tones: "E · G♯ · B · D", formula: "1 - 3 - 5 - ♭7", voicingA: "G♯ · C♯ · D · F♯ (3-13-7-9)", voicingB: "D · F♯ · G♯ · C♯ (7-9-3-13)", midis: [52, 56, 61, 62, 66] },
        I:  { name: "Amaj7", tones: "A · C♯ · E · G♯", formula: "1 - 3 - 5 - 7", voicingA: "C♯ · E · G♯ · B (3-5-7-9)", voicingB: "G♯ · B · C♯ · E (7-9-3-5)", midis: [45, 49, 52, 56, 59] }
      },
      "E": {
        keyLabel: "E Major",
        ii: { name: "F♯m7", tones: "F♯ · A · C♯ · E", formula: "1 - ♭3 - 5 - ♭7", voicingA: "A · C♯ · E · G♯ (3-5-7-9)", voicingB: "E · G♯ · A · C♯ (7-9-3-5)", midis: [54, 57, 61, 64, 68] },
        V:  { name: "B7", tones: "B · D♯ · F♯ · A", formula: "1 - 3 - 5 - ♭7", voicingA: "D♯ · G♯ · A · C♯ (3-13-7-9)", voicingB: "A · C♯ · D♯ · G♯ (7-9-3-13)", midis: [47, 51, 56, 57, 61] },
        I:  { name: "Emaj7", tones: "E · G♯ · B · D♯", formula: "1 - 3 - 5 - 7", voicingA: "G♯ · B · D♯ · F♯ (3-5-7-9)", voicingB: "D♯ · F♯ · G♯ · B (7-9-3-5)", midis: [52, 56, 59, 63, 66] }
      }
    } : {
      "C": {
        keyLabel: "C 大调",
        ii: { name: "Dm7", tones: "D · F · A · C", formula: "1 - ♭3 - 5 - ♭7", voicingA: "F · A · C · E (3-5-7-9)", voicingB: "C · E · F · A (7-9-3-5)", midis: [50, 53, 57, 60, 64] },
        V:  { name: "G7", tones: "G · B · D · F", formula: "1 - 3 - 5 - ♭7", voicingA: "B · E · F · A (3-13-7-9)", voicingB: "F · A · B · E (7-9-3-13)", midis: [43, 53, 57, 59, 64] },
        I:  { name: "Cmaj7", tones: "C · E · G · B", formula: "1 - 3 - 5 - 7", voicingA: "E · G · B · D (3-5-7-9)", voicingB: "B · D · E · G (7-9-3-5)", midis: [48, 52, 55, 59, 62] }
      },
      "F": {
        keyLabel: "F 大调",
        ii: { name: "Gm7", tones: "G · B♭ · D · F", formula: "1 - ♭3 - 5 - ♭7", voicingA: "B♭ · D · F · A (3-5-7-9)", voicingB: "F · A · B♭ · D (7-9-3-5)", midis: [43, 55, 58, 62, 65] },
        V:  { name: "C7", tones: "C · E · G · B♭", formula: "1 - 3 - 5 - ♭7", voicingA: "E · A · B♭ · D (3-13-7-9)", voicingB: "B♭ · D · E · A (7-9-3-13)", midis: [48, 52, 57, 58, 62] },
        I:  { name: "Fmaj7", tones: "F · A · C · E", formula: "1 - 3 - 5 - 7", voicingA: "A · C · E · G (3-5-7-9)", voicingB: "E · G · A · C (7-9-3-5)", midis: [41, 53, 57, 60, 64] }
      },
      "Bb": {
        keyLabel: "B♭ 大调",
        ii: { name: "Cm7", tones: "C · E♭ · G · B♭", formula: "1 - ♭3 - 5 - ♭7", voicingA: "E♭ · G · B♭ · D (3-5-7-9)", voicingB: "B♭ · D · E♭ · G (7-9-3-5)", midis: [48, 51, 55, 58, 62] },
        V:  { name: "F7", tones: "F · A · C · E♭", formula: "1 - 3 - 5 - ♭7", voicingA: "A · D · E♭ · G (3-13-7-9)", voicingB: "E♭ · G · A · D (7-9-3-13)", midis: [41, 53, 57, 62, 63] },
        I:  { name: "B♭maj7", tones: "B♭ · D · F · A", formula: "1 - 3 - 5 - 7", voicingA: "D · F · A · C (3-5-7-9)", voicingB: "A · C · D · F (7-9-3-5)", midis: [46, 50, 53, 57, 60] }
      },
      "Eb": {
        keyLabel: "E♭ 大调",
        ii: { name: "Fm7", tones: "F · A♭ · C · E♭", formula: "1 - ♭3 - 5 - ♭7", voicingA: "A♭ · C · E♭ · G (3-5-7-9)", voicingB: "E♭ · G · A♭ · C (7-9-3-5)", midis: [41, 53, 56, 60, 63] },
        V:  { name: "B♭7", tones: "B♭ · D · F · A♭", formula: "1 - 3 - 5 - ♭7", voicingA: "D · G · A♭ · C (3-13-7-9)", voicingB: "A♭ · C · D · G (7-9-3-13)", midis: [46, 50, 55, 56, 60] },
        I:  { name: "E♭maj7", tones: "E♭ · G · B♭ · D", formula: "1 - 3 - 5 - 7", voicingA: "G · B♭ · D · F (3-5-7-9)", voicingB: "D · F · G · B♭ (7-9-3-5)", midis: [51, 55, 58, 62, 65] }
      },
      "Ab": {
        keyLabel: "A♭ 大调",
        ii: { name: "B♭m7", tones: "B♭ · D♭ · F · A♭", formula: "1 - ♭3 - 5 - ♭7", voicingA: "D♭ · F · A♭ · C (3-5-7-9)", voicingB: "A♭ · C · D♭ · F (7-9-3-5)", midis: [46, 49, 53, 56, 60] },
        V:  { name: "E♭7", tones: "E♭ · G · B♭ · D♭", formula: "1 - 3 - 5 - ♭7", voicingA: "G · C · D♭ · F (3-13-7-9)", voicingB: "D♭ · F · G · C (7-9-3-13)", midis: [51, 55, 60, 61, 65] },
        I:  { name: "A♭maj7", tones: "A♭ · C · E♭ · G", formula: "1 - 3 - 5 - 7", voicingA: "C · E♭ · G · B♭ (3-5-7-9)", voicingB: "G · B♭ · C · E♭ (7-9-3-5)", midis: [44, 48, 51, 55, 58] }
      },
      "Db": {
        keyLabel: "D♭ 大调",
        ii: { name: "E♭m7", tones: "E♭ · G♭ · B♭ · D♭", formula: "1 - ♭3 - 5 - ♭7", voicingA: "G♭ · B♭ · D♭ · F (3-5-7-9)", voicingB: "D♭ · F · G♭ · B♭ (7-9-3-5)", midis: [51, 54, 58, 61, 65] },
        V:  { name: "A♭7", tones: "A♭ · C · E♭ · G♭", formula: "1 - 3 - 5 - ♭7", voicingA: "C · F · G♭ · B♭ (3-13-7-9)", voicingB: "G♭ · B♭ · C · F (7-9-3-13)", midis: [44, 48, 53, 54, 58] },
        I:  { name: "D♭maj7", tones: "D♭ · F · A♭ · C", formula: "1 - 3 - 5 - 7", voicingA: "F · A♭ · C · E♭ (3-5-7-9)", voicingB: "C · E♭ · F · A♭ (7-9-3-5)", midis: [49, 53, 56, 60, 63] }
      },
      "G": {
        keyLabel: "G 大调",
        ii: { name: "Am7", tones: "A · C · E · G", formula: "1 - ♭3 - 5 - ♭7", voicingA: "C · E · G · B (3-5-7-9)", voicingB: "G · B · C · E (7-9-3-5)", midis: [45, 48, 52, 55, 59] },
        V:  { name: "D7", tones: "D · F♯ · A · C", formula: "1 - 3 - 5 - ♭7", voicingA: "F♯ · B · C · E (3-13-7-9)", voicingB: "C · E · F♯ · B (7-9-3-13)", midis: [50, 54, 59, 60, 64] },
        I:  { name: "Gmaj7", tones: "G · B · D · F♯", formula: "1 - 3 - 5 - 7", voicingA: "B · D · F♯ · A (3-5-7-9)", voicingB: "F♯ · A · B · D (7-9-3-5)", midis: [43, 55, 59, 62, 66] }
      },
      "D": {
        keyLabel: "D 大调",
        ii: { name: "Em7", tones: "E · G · B · D", formula: "1 - ♭3 - 5 - ♭7", voicingA: "G · B · D · F♯ (3-5-7-9)", voicingB: "D · F♯ · G · B (7-9-3-5)", midis: [52, 55, 59, 62, 66] },
        V:  { name: "A7", tones: "A · C♯ · E · G", formula: "1 - 3 - 5 - ♭7", voicingA: "C♯ · F♯ · G · B (3-13-7-9)", voicingB: "G · B · C♯ · F♯ (7-9-3-13)", midis: [45, 49, 54, 55, 59] },
        I:  { name: "Dmaj7", tones: "D · F♯ · A · C♯", formula: "1 - 3 - 5 - 7", voicingA: "F♯ · A · C♯ · E (3-5-7-9)", voicingB: "C♯ · E · F♯ · A (7-9-3-5)", midis: [50, 54, 57, 61, 64] }
      },
      "A": {
        keyLabel: "A 大调",
        ii: { name: "Bm7", tones: "B · D · F♯ · A", formula: "1 - ♭3 - 5 - ♭7", voicingA: "D · F♯ · A · C♯ (3-5-7-9)", voicingB: "A · C♯ · D · F♯ (7-9-3-5)", midis: [47, 50, 54, 57, 61] },
        V:  { name: "E7", tones: "E · G♯ · B · D", formula: "1 - 3 - 5 - ♭7", voicingA: "G♯ · C♯ · D · F♯ (3-13-7-9)", voicingB: "D · F♯ · G♯ · C♯ (7-9-3-13)", midis: [52, 56, 61, 62, 66] },
        I:  { name: "Amaj7", tones: "A · C♯ · E · G♯", formula: "1 - 3 - 5 - 7", voicingA: "C♯ · E · G♯ · B (3-5-7-9)", voicingB: "G♯ · B · C♯ · E (7-9-3-5)", midis: [45, 49, 52, 56, 59] }
      },
      "E": {
        keyLabel: "E 大调",
        ii: { name: "F♯m7", tones: "F♯ · A · C♯ · E", formula: "1 - ♭3 - 5 - ♭7", voicingA: "A · C♯ · E · G♯ (3-5-7-9)", voicingB: "E · G♯ · A · C♯ (7-9-3-5)", midis: [54, 57, 61, 64, 68] },
        V:  { name: "B7", tones: "B · D♯ · F♯ · A", formula: "1 - 3 - 5 - ♭7", voicingA: "D♯ · G♯ · A · C♯ (3-13-7-9)", voicingB: "A · C♯ · D♯ · G♯ (7-9-3-13)", midis: [47, 51, 56, 57, 61] },
        I:  { name: "Emaj7", tones: "E · G♯ · B · D♯", formula: "1 - 3 - 5 - 7", voicingA: "G♯ · B · D♯ · F♯ (3-5-7-9)", voicingB: "D♯ · F♯ · G♯ · B (7-9-3-5)", midis: [52, 56, 59, 63, 66] }
      }
    };
  const DATA_MINOR_251 = isEn ? {
      "C": {
        keyLabel: "C Minor",
        ii: { name: "Dm7(♭5)", tones: "D · F · A♭ · C", formula: "1 - ♭3 - ♭5 - ♭7", voicingA: "F · A♭ · C · E♭ (3-♭5-7-♭9)", voicingB: "C · E♭ · F · A♭ (7-♭9-3-♭5)", midis: [50, 53, 56, 60, 63] },
        V:  { name: "G7(alt)", tones: "G · B · D♭/E♭ · F", formula: "1 - 3 - (♭5/♯5) - ♭7", voicingA: "B · E♭ · F · A♭ (3-♭13-7-♭9)", voicingB: "F · A♭ · B · E♭ (7-♭9-3-♭13)", midis: [43, 53, 56, 59, 63] },
        I:  { name: "Cm7", tones: "C · E♭ · G · B♭", formula: "1 - ♭3 - 5 - ♭7", voicingA: "E♭ · G · B♭ · D (3-5-7-9)", voicingB: "B♭ · D · E♭ · G (7-9-3-5)", midis: [48, 51, 55, 58, 62] }
      },
      "F": {
        keyLabel: "F Minor",
        ii: { name: "Gm7(♭5)", tones: "G · B♭ · D♭ · F", formula: "1 - ♭3 - ♭5 - ♭7", voicingA: "B♭ · D♭ · F · A♭ (3-♭5-7-♭9)", voicingB: "F · A♭ · B♭ · D♭ (7-♭9-3-♭5)", midis: [43, 55, 58, 61, 65] },
        V:  { name: "C7(alt)", tones: "C · E · G♭/A♭ · B♭", formula: "1 - 3 - (♭5/♯5) - ♭7", voicingA: "E · A♭ · B♭ · D♭ (3-♭13-7-♭9)", voicingB: "B♭ · D♭ · E · A♭ (7-♭9-3-♭13)", midis: [48, 52, 56, 58, 61] },
        I:  { name: "Fm7", tones: "F · A♭ · C · E♭", formula: "1 - ♭3 - 5 - ♭7", voicingA: "A♭ · C · E♭ · G (3-5-7-9)", voicingB: "E♭ · G · A♭ · C (7-9-3-5)", midis: [41, 53, 56, 60, 63] }
      },
      "Bb": {
        keyLabel: "B♭ Minor",
        ii: { name: "Cm7(♭5)", tones: "C · E♭ · G♭ · B♭", formula: "1 - ♭3 - ♭5 - ♭7", voicingA: "E♭ · G♭ · B♭ · D♭ (3-♭5-7-♭9)", voicingB: "B♭ · D♭ · E♭ · G♭ (7-♭9-3-♭5)", midis: [48, 51, 54, 58, 61] },
        V:  { name: "F7(alt)", tones: "F · A · C♭/D♭ · E♭", formula: "1 - 3 - (♭5/♯5) - ♭7", voicingA: "A · D♭ · E♭ · G♭ (3-♭13-7-♭9)", voicingB: "E♭ · G♭ · A · D♭ (7-♭9-3-♭13)", midis: [41, 53, 57, 61, 63] },
        I:  { name: "B♭m7", tones: "B♭ · D♭ · F · A♭", formula: "1 - ♭3 - 5 - ♭7", voicingA: "D♭ · F · A♭ · C (3-5-7-9)", voicingB: "A♭ · C · D♭ · F (7-9-3-5)", midis: [46, 49, 53, 56, 60] }
      },
      "Eb": {
        keyLabel: "E♭ Minor",
        ii: { name: "Fm7(♭5)", tones: "F · A♭ · C♭ · E♭", formula: "1 - ♭3 - ♭5 - ♭7", voicingA: "A♭ · C♭ · E♭ · G♭ (3-♭5-7-♭9)", voicingB: "E♭ · G♭ · A♭ · C♭ (7-♭9-3-♭5)", midis: [41, 53, 56, 59, 63] },
        V:  { name: "B♭7(alt)", tones: "B♭ · D · F♭/G♭ · A♭", formula: "1 - 3 - (♭5/♯5) - ♭7", voicingA: "D · G♭ · A♭ · C♭ (3-♭13-7-♭9)", voicingB: "A♭ · C♭ · D · G♭ (7-♭9-3-♭13)", midis: [46, 50, 54, 56, 59] },
        I:  { name: "E♭m7", tones: "E♭ · G♭ · B♭ · D♭", formula: "1 - ♭3 - 5 - ♭7", voicingA: "G♭ · B♭ · D♭ · F (3-5-7-9)", voicingB: "D♭ · F · G♭ · B♭ (7-9-3-5)", midis: [51, 54, 58, 61, 65] }
      },
      "Ab": {
        keyLabel: "A♭ Minor",
        ii: { name: "B♭m7(♭5)", tones: "B♭ · D♭ · F♭ · A♭", formula: "1 - ♭3 - ♭5 - ♭7", voicingA: "D♭ · F♭ · A♭ · C♭", voicingB: "A♭ · C♭ · D♭ · F♭", midis: [46, 49, 52, 56, 59] },
        V:  { name: "E♭7(alt)", tones: "E♭ · G · A/B · D♭", formula: "1 - 3 - (♭5/♯5) - ♭7", voicingA: "G · C♭ · D♭ · F♭", voicingB: "D♭ · F♭ · G · C♭", midis: [51, 55, 59, 61, 64] },
        I:  { name: "A♭m7", tones: "A♭ · C♭ · E♭ · G♭", formula: "1 - ♭3 - 5 - ♭7", voicingA: "C♭ · E♭ · G♭ · B♭", voicingB: "G♭ · B♭ · C♭ · E♭", midis: [44, 47, 51, 54, 58] }
      },
      "Db": {
        keyLabel: "D♭ Minor",
        ii: { name: "E♭m7(♭5)", tones: "E♭ · G♭ · B♭♭ · D♭", formula: "1 - ♭3 - ♭5 - ♭7", voicingA: "G♭ · A · D♭ · F♭", voicingB: "D♭ · F♭ · G♭ · A", midis: [51, 54, 57, 61, 64] },
        V:  { name: "A♭7(alt)", tones: "A♭ · C · D/E · G♭", formula: "1 - 3 - (♭5/♯5) - ♭7", voicingA: "C · E · G♭ · A", voicingB: "G♭ · A · C · E", midis: [44, 48, 52, 54, 57] },
        I:  { name: "D♭m7", tones: "D♭ · F♭ · A♭ · C♭", formula: "1 - ♭3 - 5 - ♭7", voicingA: "F♭ · A♭ · C♭ · E♭", voicingB: "C♭ · E♭ · F♭ · A♭", midis: [49, 52, 56, 59, 63] }
      },
      "G": {
        keyLabel: "G Minor",
        ii: { name: "Am7(♭5)", tones: "A · C · E♭ · G", formula: "1 - ♭3 - ♭5 - ♭7", voicingA: "C · E♭ · G · B♭ (3-♭5-7-♭9)", voicingB: "G · B♭ · C · E♭ (7-♭9-3-♭5)", midis: [45, 48, 51, 55, 58] },
        V:  { name: "D7(alt)", tones: "D · F♯ · A♭/B♭ · C", formula: "1 - 3 - (♭5/♯5) - ♭7", voicingA: "F♯ · B♭ · C · E♭ (3-♭13-7-♭9)", voicingB: "C · E♭ · F♯ · B♭ (7-♭9-3-♭13)", midis: [50, 54, 58, 60, 63] },
        I:  { name: "Gm7", tones: "G · B♭ · D · F", formula: "1 - ♭3 - 5 - ♭7", voicingA: "B♭ · D · F · A (3-5-7-9)", voicingB: "F · A · B♭ · D (7-9-3-5)", midis: [43, 55, 58, 62, 65] }
      },
      "D": {
        keyLabel: "D Minor",
        ii: { name: "Em7(♭5)", tones: "E · G · B♭ · D", formula: "1 - ♭3 - ♭5 - ♭7", voicingA: "G · B♭ · D · F (3-♭5-7-♭9)", voicingB: "D · F · G · B♭ (7-♭9-3-♭5)", midis: [52, 55, 58, 62, 65] },
        V:  { name: "A7(alt)", tones: "A · C♯ · E♭/F · G", formula: "1 - 3 - (♭5/♯5) - ♭7", voicingA: "C♯ · F · G · B♭ (3-♭13-7-♭9)", voicingB: "G · B♭ · C♯ · F (7-♭9-3-♭13)", midis: [45, 49, 53, 55, 58] },
        I:  { name: "Dm7", tones: "D · F · A · C", formula: "1 - ♭3 - 5 - ♭7", voicingA: "F · A · C · E (3-5-7-9)", voicingB: "C · E · F · A (7-9-3-5)", midis: [50, 53, 57, 60, 64] }
      },
      "A": {
        keyLabel: "A Minor",
        ii: { name: "Bm7(♭5)", tones: "B · D · F · A", formula: "1 - ♭3 - ♭5 - ♭7", voicingA: "D · F · A · C (3-♭5-7-♭9)", voicingB: "A · C · D · F (7-♭9-3-♭5)", midis: [47, 50, 53, 57, 60] },
        V:  { name: "E7(alt)", tones: "E · G♯ · B♭/C · D", formula: "1 - 3 - (♭5/♯5) - ♭7", voicingA: "G♯ · C · D · F (3-♭13-7-♭9)", voicingB: "D · F · G♯ · C (7-9-3-♭13)", midis: [52, 56, 60, 62, 65] },
        I:  { name: "Am7", tones: "A · C · E · G", formula: "1 - ♭3 - 5 - ♭7", voicingA: "C · E · G · B (3-5-7-9)", voicingB: "G · B · C · E (7-9-3-5)", midis: [45, 48, 52, 55, 59] }
      },
      "E": {
        keyLabel: "E Minor",
        ii: { name: "F♯m7(♭5)", tones: "F♯ · A · C · E", formula: "1 - ♭3 - ♭5 - ♭7", voicingA: "A · C · E · G (3-♭5-7-♭9)", voicingB: "E · G · A · C (7-♭9-3-♭5)", midis: [54, 57, 60, 64, 67] },
        V:  { name: "B7(alt)", tones: "B · D♯ · F/G · A", formula: "1 - 3 - (♭5/♯5) - ♭7", voicingA: "D♯ · G · A · C (3-♭13-7-♭9)", voicingB: "A · C · D♯ · G (7-9-3-♭13)", midis: [47, 51, 55, 57, 60] },
        I:  { name: "Em7", tones: "E · G · B · D", formula: "1 - ♭3 - 5 - ♭7", voicingA: "G · B · D · F♯ (3-5-7-9)", voicingB: "D · F♯ · G · B (7-9-3-5)", midis: [52, 55, 59, 62, 66] }
      }
    } : {
      "C": {
        keyLabel: "C 小调",
        ii: { name: "Dm7(♭5)", tones: "D · F · A♭ · C", formula: "1 - ♭3 - ♭5 - ♭7", voicingA: "F · A♭ · C · E♭ (3-♭5-7-♭9)", voicingB: "C · E♭ · F · A♭ (7-♭9-3-♭5)", midis: [50, 53, 56, 60, 63] },
        V:  { name: "G7(alt)", tones: "G · B · D♭/E♭ · F", formula: "1 - 3 - (♭5/♯5) - ♭7", voicingA: "B · E♭ · F · A♭ (3-♭13-7-♭9)", voicingB: "F · A♭ · B · E♭ (7-♭9-3-♭13)", midis: [43, 53, 56, 59, 63] },
        I:  { name: "Cm7", tones: "C · E♭ · G · B♭", formula: "1 - ♭3 - 5 - ♭7", voicingA: "E♭ · G · B♭ · D (3-5-7-9)", voicingB: "B♭ · D · E♭ · G (7-9-3-5)", midis: [48, 51, 55, 58, 62] }
      },
      "F": {
        keyLabel: "F 小调",
        ii: { name: "Gm7(♭5)", tones: "G · B♭ · D♭ · F", formula: "1 - ♭3 - ♭5 - ♭7", voicingA: "B♭ · D♭ · F · A♭ (3-♭5-7-♭9)", voicingB: "F · A♭ · B♭ · D♭ (7-♭9-3-♭5)", midis: [43, 55, 58, 61, 65] },
        V:  { name: "C7(alt)", tones: "C · E · G♭/A♭ · B♭", formula: "1 - 3 - (♭5/♯5) - ♭7", voicingA: "E · A♭ · B♭ · D♭ (3-♭13-7-♭9)", voicingB: "B♭ · D♭ · E · A♭ (7-♭9-3-♭13)", midis: [48, 52, 56, 58, 61] },
        I:  { name: "Fm7", tones: "F · A♭ · C · E♭", formula: "1 - ♭3 - 5 - ♭7", voicingA: "A♭ · C · E♭ · G (3-5-7-9)", voicingB: "E♭ · G · A♭ · C (7-9-3-5)", midis: [41, 53, 56, 60, 63] }
      },
      "Bb": {
        keyLabel: "B♭ 小调",
        ii: { name: "Cm7(♭5)", tones: "C · E♭ · G♭ · B♭", formula: "1 - ♭3 - ♭5 - ♭7", voicingA: "E♭ · G♭ · B♭ · D♭ (3-♭5-7-♭9)", voicingB: "B♭ · D♭ · E♭ · G♭ (7-♭9-3-♭5)", midis: [48, 51, 54, 58, 61] },
        V:  { name: "F7(alt)", tones: "F · A · C♭/D♭ · E♭", formula: "1 - 3 - (♭5/♯5) - ♭7", voicingA: "A · D♭ · E♭ · G♭ (3-♭13-7-♭9)", voicingB: "E♭ · G♭ · A · D♭ (7-♭9-3-♭13)", midis: [41, 53, 57, 61, 63] },
        I:  { name: "B♭m7", tones: "B♭ · D♭ · F · A♭", formula: "1 - ♭3 - 5 - ♭7", voicingA: "D♭ · F · A♭ · C (3-5-7-9)", voicingB: "A♭ · C · D♭ · F (7-9-3-5)", midis: [46, 49, 53, 56, 60] }
      },
      "Eb": {
        keyLabel: "E♭ 小调",
        ii: { name: "Fm7(♭5)", tones: "F · A♭ · C♭ · E♭", formula: "1 - ♭3 - ♭5 - ♭7", voicingA: "A♭ · C♭ · E♭ · G♭ (3-♭5-7-♭9)", voicingB: "E♭ · G♭ · A♭ · C♭ (7-♭9-3-♭5)", midis: [41, 53, 56, 59, 63] },
        V:  { name: "B♭7(alt)", tones: "B♭ · D · F♭/G♭ · A♭", formula: "1 - 3 - (♭5/♯5) - ♭7", voicingA: "D · G♭ · A♭ · C♭ (3-♭13-7-♭9)", voicingB: "A♭ · C♭ · D · G♭ (7-♭9-3-♭13)", midis: [46, 50, 54, 56, 59] },
        I:  { name: "E♭m7", tones: "E♭ · G♭ · B♭ · D♭", formula: "1 - ♭3 - 5 - ♭7", voicingA: "G♭ · B♭ · D♭ · F (3-5-7-9)", voicingB: "D♭ · F · G♭ · B♭ (7-9-3-5)", midis: [51, 54, 58, 61, 65] }
      },
      "Ab": {
        keyLabel: "A♭ 小调",
        ii: { name: "B♭m7(♭5)", tones: "B♭ · D♭ · F♭ · A♭", formula: "1 - ♭3 - ♭5 - ♭7", voicingA: "D♭ · F♭ · A♭ · C♭", voicingB: "A♭ · C♭ · D♭ · F♭", midis: [46, 49, 52, 56, 59] },
        V:  { name: "E♭7(alt)", tones: "E♭ · G · A/B · D♭", formula: "1 - 3 - (♭5/♯5) - ♭7", voicingA: "G · C♭ · D♭ · F♭", voicingB: "D♭ · F♭ · G · C♭", midis: [51, 55, 59, 61, 64] },
        I:  { name: "A♭m7", tones: "A♭ · C♭ · E♭ · G♭", formula: "1 - ♭3 - 5 - ♭7", voicingA: "C♭ · E♭ · G♭ · B♭", voicingB: "G♭ · B♭ · C♭ · E♭", midis: [44, 47, 51, 54, 58] }
      },
      "Db": {
        keyLabel: "D♭ 小调",
        ii: { name: "E♭m7(♭5)", tones: "E♭ · G♭ · B♭♭ · D♭", formula: "1 - ♭3 - ♭5 - ♭7", voicingA: "G♭ · A · D♭ · F♭", voicingB: "D♭ · F♭ · G♭ · A", midis: [51, 54, 57, 61, 64] },
        V:  { name: "A♭7(alt)", tones: "A♭ · C · D/E · G♭", formula: "1 - 3 - (♭5/♯5) - ♭7", voicingA: "C · E · G♭ · A", voicingB: "G♭ · A · C · E", midis: [44, 48, 52, 54, 57] },
        I:  { name: "D♭m7", tones: "D♭ · F♭ · A♭ · C♭", formula: "1 - ♭3 - 5 - ♭7", voicingA: "F♭ · A♭ · C♭ · E♭", voicingB: "C♭ · E♭ · F♭ · A♭", midis: [49, 52, 56, 59, 63] }
      },
      "G": {
        keyLabel: "G 小调",
        ii: { name: "Am7(♭5)", tones: "A · C · E♭ · G", formula: "1 - ♭3 - ♭5 - ♭7", voicingA: "C · E♭ · G · B♭ (3-♭5-7-♭9)", voicingB: "G · B♭ · C · E♭ (7-♭9-3-♭5)", midis: [45, 48, 51, 55, 58] },
        V:  { name: "D7(alt)", tones: "D · F♯ · A♭/B♭ · C", formula: "1 - 3 - (♭5/♯5) - ♭7", voicingA: "F♯ · B♭ · C · E♭ (3-♭13-7-♭9)", voicingB: "C · E♭ · F♯ · B♭ (7-♭9-3-♭13)", midis: [50, 54, 58, 60, 63] },
        I:  { name: "Gm7", tones: "G · B♭ · D · F", formula: "1 - ♭3 - 5 - ♭7", voicingA: "B♭ · D · F · A (3-5-7-9)", voicingB: "F · A · B♭ · D (7-9-3-5)", midis: [43, 55, 58, 62, 65] }
      },
      "D": {
        keyLabel: "D 小调",
        ii: { name: "Em7(♭5)", tones: "E · G · B♭ · D", formula: "1 - ♭3 - ♭5 - ♭7", voicingA: "G · B♭ · D · F (3-♭5-7-♭9)", voicingB: "D · F · G · B♭ (7-♭9-3-♭5)", midis: [52, 55, 58, 62, 65] },
        V:  { name: "A7(alt)", tones: "A · C♯ · E♭/F · G", formula: "1 - 3 - (♭5/♯5) - ♭7", voicingA: "C♯ · F · G · B♭ (3-♭13-7-♭9)", voicingB: "G · B♭ · C♯ · F (7-♭9-3-♭13)", midis: [45, 49, 53, 55, 58] },
        I:  { name: "Dm7", tones: "D · F · A · C", formula: "1 - ♭3 - 5 - ♭7", voicingA: "F · A · C · E (3-5-7-9)", voicingB: "C · E · F · A (7-9-3-5)", midis: [50, 53, 57, 60, 64] }
      },
      "A": {
        keyLabel: "A 小调",
        ii: { name: "Bm7(♭5)", tones: "B · D · F · A", formula: "1 - ♭3 - ♭5 - ♭7", voicingA: "D · F · A · C (3-♭5-7-♭9)", voicingB: "A · C · D · F (7-♭9-3-♭5)", midis: [47, 50, 53, 57, 60] },
        V:  { name: "E7(alt)", tones: "E · G♯ · B♭/C · D", formula: "1 - 3 - (♭5/♯5) - ♭7", voicingA: "G♯ · C · D · F (3-♭13-7-♭9)", voicingB: "D · F · G♯ · C (7-9-3-♭13)", midis: [52, 56, 60, 62, 65] },
        I:  { name: "Am7", tones: "A · C · E · G", formula: "1 - ♭3 - 5 - ♭7", voicingA: "C · E · G · B (3-5-7-9)", voicingB: "G · B · C · E (7-9-3-5)", midis: [45, 48, 52, 55, 59] }
      },
      "E": {
        keyLabel: "E 小调",
        ii: { name: "F♯m7(♭5)", tones: "F♯ · A · C · E", formula: "1 - ♭3 - ♭5 - ♭7", voicingA: "A · C · E · G (3-♭5-7-♭9)", voicingB: "E · G · A · C (7-♭9-3-♭5)", midis: [54, 57, 60, 64, 67] },
        V:  { name: "B7(alt)", tones: "B · D♯ · F/G · A", formula: "1 - 3 - (♭5/♯5) - ♭7", voicingA: "D♯ · G · A · C (3-♭13-7-♭9)", voicingB: "A · C · D♯ · G (7-9-3-♭13)", midis: [47, 51, 55, 57, 60] },
        I:  { name: "Em7", tones: "E · G · B · D", formula: "1 - ♭3 - 5 - ♭7", voicingA: "G · B · D · F♯ (3-5-7-9)", voicingB: "D · F♯ · G · B (7-9-3-5)", midis: [52, 55, 59, 62, 66] }
      }
    };
  const DATA_TRITONE = isEn ? {
      "C": {
        keyLabel: "C Key",
        stdProg: 'Dm7 → <span class="highlight">G7</span> → Cmaj7',
        subProg: 'Dm7 → <span class="highlight-sub">D♭7</span> → Cmaj7',
        vStdName: "G7",
        vSubName: "D♭7",
        stdTones: "3rd (B) · ♭7th (F)",
        subTones: "3rd (F) · ♭7th (C♭/B)",
        bassStd: "D → G → C (Down a Perfect 5th)",
        bassSub: "D → D♭ → C (Smooth Chromatic Bassline)",
        midisStd: [
          [50, 53, 57, 60, 64], // Dm7
          [43, 53, 57, 59, 64], // G7
          [48, 52, 55, 59, 62]  // Cmaj7
        ],
        midisSub: [
          [50, 53, 57, 60, 64], // Dm7
          [49, 53, 56, 59, 65], // Db7
          [48, 52, 55, 59, 62]  // Cmaj7
        ]
      },
      "F": {
        keyLabel: "F Key",
        stdProg: 'Gm7 → <span class="highlight">C7</span> → Fmaj7',
        subProg: 'Gm7 → <span class="highlight-sub">G♭7</span> → Fmaj7',
        vStdName: "C7",
        vSubName: "G♭7",
        stdTones: "3rd (E) · ♭7th (B♭)",
        subTones: "3rd (B♭) · ♭7th (F♭/E)",
        bassStd: "G → C → F (Down a Perfect 5th)",
        bassSub: "G → G♭ → F (Smooth Chromatic Bassline)",
        midisStd: [
          [43, 55, 58, 62, 65], // Gm7
          [48, 52, 57, 58, 62], // C7
          [41, 53, 57, 60, 64]  // Fmaj7
        ],
        midisSub: [
          [43, 55, 58, 62, 65], // Gm7
          [42, 54, 58, 61, 64], // Gb7
          [41, 53, 57, 60, 64]  // Fmaj7
        ]
      },
      "Bb": {
        keyLabel: "B♭ Key",
        stdProg: 'Cm7 → <span class="highlight">F7</span> → B♭maj7',
        subProg: 'Cm7 → <span class="highlight-sub">B7</span> → B♭maj7',
        vStdName: "F7",
        vSubName: "B7",
        stdTones: "3rd (A) · ♭7th (E♭)",
        subTones: "3rd (D♯/E♭) · ♭7th (A)",
        bassStd: "C → F → B♭ (Down a Perfect 5th)",
        bassSub: "C → B → B♭ (Smooth Chromatic Bassline)",
        midisStd: [
          [48, 51, 55, 58, 62],
          [41, 53, 57, 62, 63],
          [46, 50, 53, 57, 60]
        ],
        midisSub: [
          [48, 51, 55, 58, 62],
          [47, 51, 54, 57, 63], // B7
          [46, 50, 53, 57, 60]
        ]
      },
      "Eb": {
        keyLabel: "E♭ Key",
        stdProg: 'Fm7 → <span class="highlight">B♭7</span> → E♭maj7',
        subProg: 'Fm7 → <span class="highlight-sub">E7</span> → E♭maj7',
        vStdName: "B♭7",
        vSubName: "E7",
        stdTones: "3rd (D) · ♭7th (A♭)",
        subTones: "3rd (G♯/A♭) · ♭7th (D)",
        bassStd: "F → B♭ → E♭ (Down a Perfect 5th)",
        bassSub: "F → E → E♭ (Smooth Chromatic Bassline)",
        midisStd: [
          [41, 53, 56, 60, 63],
          [46, 50, 55, 56, 60],
          [51, 55, 58, 62, 65]
        ],
        midisSub: [
          [41, 53, 56, 60, 63],
          [40, 52, 56, 59, 62], // E7
          [51, 55, 58, 62, 65]
        ]
      },
      "G": {
        keyLabel: "G Key",
        stdProg: 'Am7 → <span class="highlight">D7</span> → Gmaj7',
        subProg: 'Am7 → <span class="highlight-sub">A♭7</span> → Gmaj7',
        vStdName: "D7",
        vSubName: "A♭7",
        stdTones: "3rd (F♯) · ♭7th (C)",
        subTones: "3rd (C) · ♭7th (G♭/F♯)",
        bassStd: "A → D → G (Down a Perfect 5th)",
        bassSub: "A → A♭ → G (Smooth Chromatic Bassline)",
        midisStd: [
          [45, 48, 52, 55, 59],
          [50, 54, 59, 60, 64],
          [43, 55, 59, 62, 66]
        ],
        midisSub: [
          [45, 48, 52, 55, 59],
          [44, 48, 51, 54, 58], // Ab7
          [43, 55, 59, 62, 66]
        ]
      },
      "D": {
        keyLabel: "D Key",
        stdProg: 'Em7 → <span class="highlight">A7</span> → Dmaj7',
        subProg: 'Em7 → <span class="highlight-sub">E♭7</span> → Dmaj7',
        vStdName: "A7",
        vSubName: "E♭7",
        stdTones: "3rd (C♯) · ♭7th (G)",
        subTones: "3rd (G) · ♭7th (D♭/C♯)",
        bassStd: "E → A → D (Down a Perfect 5th)",
        bassSub: "E → E♭ → D (Smooth Chromatic Bassline)",
        midisStd: [
          [52, 55, 59, 62, 66],
          [45, 49, 54, 55, 59],
          [50, 54, 57, 61, 64]
        ],
        midisSub: [
          [52, 55, 59, 62, 66],
          [51, 55, 58, 61, 65], // Eb7
          [50, 54, 57, 61, 64]
        ]
      }
    } : {
      "C": {
        keyLabel: "C 调",
        stdProg: 'Dm7 → <span class="highlight">G7</span> → Cmaj7',
        subProg: 'Dm7 → <span class="highlight-sub">D♭7</span> → Cmaj7',
        vStdName: "G7",
        vSubName: "D♭7",
        stdTones: "3音 (B) · ♭7音 (F)",
        subTones: "3音 (F) · ♭7音 (C♭/B)",
        bassStd: "D → G → C (纯五度大跳跃)",
        bassSub: "D → D♭ → C (丝滑半音级进下行)",
        midisStd: [
          [50, 53, 57, 60, 64], // Dm7
          [43, 53, 57, 59, 64], // G7
          [48, 52, 55, 59, 62]  // Cmaj7
        ],
        midisSub: [
          [50, 53, 57, 60, 64], // Dm7
          [49, 53, 56, 59, 65], // Db7
          [48, 52, 55, 59, 62]  // Cmaj7
        ]
      },
      "F": {
        keyLabel: "F 调",
        stdProg: 'Gm7 → <span class="highlight">C7</span> → Fmaj7',
        subProg: 'Gm7 → <span class="highlight-sub">G♭7</span> → Fmaj7',
        vStdName: "C7",
        vSubName: "G♭7",
        stdTones: "3音 (E) · ♭7音 (B♭)",
        subTones: "3音 (B♭) · ♭7音 (F♭/E)",
        bassStd: "G → C → F (纯五度大跳跃)",
        bassSub: "G → G♭ → F (丝滑半音级进下行)",
        midisStd: [
          [43, 55, 58, 62, 65], // Gm7
          [48, 52, 57, 58, 62], // C7
          [41, 53, 57, 60, 64]  // Fmaj7
        ],
        midisSub: [
          [43, 55, 58, 62, 65], // Gm7
          [42, 54, 58, 61, 64], // Gb7
          [41, 53, 57, 60, 64]  // Fmaj7
        ]
      },
      "Bb": {
        keyLabel: "B♭ 调",
        stdProg: 'Cm7 → <span class="highlight">F7</span> → B♭maj7',
        subProg: 'Cm7 → <span class="highlight-sub">B7</span> → B♭maj7',
        vStdName: "F7",
        vSubName: "B7",
        stdTones: "3音 (A) · ♭7音 (E♭)",
        subTones: "3音 (D♯/E♭) · ♭7音 (A)",
        bassStd: "C → F → B♭ (纯五度大跳跃)",
        bassSub: "C → B → B♭ (丝滑半音级进下行)",
        midisStd: [
          [48, 51, 55, 58, 62],
          [41, 53, 57, 62, 63],
          [46, 50, 53, 57, 60]
        ],
        midisSub: [
          [48, 51, 55, 58, 62],
          [47, 51, 54, 57, 63], // B7
          [46, 50, 53, 57, 60]
        ]
      },
      "Eb": {
        keyLabel: "E♭ 调",
        stdProg: 'Fm7 → <span class="highlight">B♭7</span> → E♭maj7',
        subProg: 'Fm7 → <span class="highlight-sub">E7</span> → E♭maj7',
        vStdName: "B♭7",
        vSubName: "E7",
        stdTones: "3音 (D) · ♭7音 (A♭)",
        subTones: "3音 (G♯/A♭) · ♭7音 (D)",
        bassStd: "F → B♭ → E♭ (纯五度大跳跃)",
        bassSub: "F → E → E♭ (丝滑半音级进下行)",
        midisStd: [
          [41, 53, 56, 60, 63],
          [46, 50, 55, 56, 60],
          [51, 55, 58, 62, 65]
        ],
        midisSub: [
          [41, 53, 56, 60, 63],
          [40, 52, 56, 59, 62], // E7
          [51, 55, 58, 62, 65]
        ]
      },
      "G": {
        keyLabel: "G 调",
        stdProg: 'Am7 → <span class="highlight">D7</span> → Gmaj7',
        subProg: 'Am7 → <span class="highlight-sub">A♭7</span> → Gmaj7',
        vStdName: "D7",
        vSubName: "A♭7",
        stdTones: "3音 (F♯) · ♭7音 (C)",
        subTones: "3音 (C) · ♭7音 (G♭/F♯)",
        bassStd: "A → D → G (纯五度大跳跃)",
        bassSub: "A → A♭ → G (丝滑半音级进下行)",
        midisStd: [
          [45, 48, 52, 55, 59],
          [50, 54, 59, 60, 64],
          [43, 55, 59, 62, 66]
        ],
        midisSub: [
          [45, 48, 52, 55, 59],
          [44, 48, 51, 54, 58], // Ab7
          [43, 55, 59, 62, 66]
        ]
      },
      "D": {
        keyLabel: "D 调",
        stdProg: 'Em7 → <span class="highlight">A7</span> → Dmaj7',
        subProg: 'Em7 → <span class="highlight-sub">E♭7</span> → Dmaj7',
        vStdName: "A7",
        vSubName: "E♭7",
        stdTones: "3音 (C♯) · ♭7音 (G)",
        subTones: "3音 (G) · ♭7音 (D♭/C♯)",
        bassStd: "E → A → D (纯五度大跳跃)",
        bassSub: "E → E♭ → D (丝滑半音级进下行)",
        midisStd: [
          [52, 55, 59, 62, 66],
          [45, 49, 54, 55, 59],
          [50, 54, 57, 61, 64]
        ],
        midisSub: [
          [52, 55, 59, 62, 66],
          [51, 55, 58, 61, 65], // Eb7
          [50, 54, 57, 61, 64]
        ]
      }
    };
  const DATA_MODES_DEF = isEn ? {
      "dorian": {
        name: "Dorian Mode",
        alias: "Natural minor with raised 6th · Soul of Modal Jazz",
        formula: "1 - 2 - ♭3 - 4 - 5 - 6 - ♭7",
        intervals: [0, 2, 3, 5, 7, 9, 10, 12],
        degreeNames: ["1", "2", "♭3", "4", "5", "6", "♭7", "8"],
        colorIndexes: [5], // 6
        desc: "<strong>Best Over:</strong> Minor 7th (m7) or ii chords. Replaces the dark ♭6 of natural minor with a bright, sophisticated natural 6th.<br><strong>Classics:</strong> Miles Davis <em>So What</em>, John Coltrane <em>Impressions</em>, Herbie Hancock <em>Maiden Voyage</em>."
      },
      "mixolydian": {
        name: "Mixolydian Mode",
        alias: "Major scale with flat 7th · Dominant 7th & Blues bedrock",
        formula: "1 - 2 - 3 - 4 - 5 - 6 - ♭7",
        intervals: [0, 2, 4, 5, 7, 9, 10, 12],
        degreeNames: ["1", "2", "3", "4", "5", "6", "♭7", "8"],
        colorIndexes: [6], // ♭7
        desc: "<strong>Best Over:</strong> Unaltered Dominant 7th (V7) chords. Blends major-3rd brightness with a bluesy ♭7th.<br><strong>Classics:</strong> Herbie Hancock <em>Watermelon Man</em>, Lee Morgan <em>The Sidewinder</em>."
      },
      "lydian": {
        name: "Lydian Mode",
        alias: "Major scale with raised 4th · Dreamy with zero Avoid Notes",
        formula: "1 - 2 - 3 - ♯4 - 5 - 6 - 7",
        intervals: [0, 2, 4, 6, 7, 9, 11, 12],
        degreeNames: ["1", "2", "3", "♯4", "5", "6", "7", "8"],
        colorIndexes: [3], // ♯4
        desc: "<strong>Best Over:</strong> Major 7th (maj7) or IV chords. Raising the 4th to ♯4/♯11 removes the half-step clash against the 3rd, yielding a floating modern jazz color.<br><strong>Classics:</strong> George Russell <em>The Lydian Chromatic Concept</em>, Wayne Shorter compositions."
      },
      "altered": {
        name: "Altered Scale (Super Locrian)",
        alias: "All-altered tensions · Maximum modern Bebop tension",
        formula: "1 - ♭9 - ♯9 - 3 - ♭5 - ♯5 - ♭7",
        intervals: [0, 1, 3, 4, 6, 8, 10, 12],
        degreeNames: ["1", "♭9", "♯9", "3", "♭5", "♯5", "♭7", "8"],
        colorIndexes: [1, 2, 4, 5],
        desc: "<strong>Best Over:</strong> Altered Dominant (V7alt) resolving to I. Contains ♭9, ♯9, ♭5, ♯5 for maximum tension.<br><strong>Classics:</strong> Thelonious Monk, Wayne Shorter, Chick Corea."
      },
      "blues": {
        name: "Blues Scale (6-Note Blues)",
        alias: "Classic 6-note Blues Scale · The Blue Note",
        formula: "1 - ♭3 - 4 - ♭5 - 5 - ♭7",
        intervals: [0, 3, 5, 6, 7, 10, 12],
        degreeNames: ["1", "♭3", "4", "♭5", "5", "♭7", "8"],
        colorIndexes: [3], // ♭5
        desc: "<strong>Best Over:</strong> 12-bar Blues, Hard Bop, and Funk grooves. The ♭5 Blue Note is its soul—adding unmistakable grit over dominant, minor, or sus chords.<br><strong>Classics:</strong> Miles Davis <em>All Blues</em>, Thelonious Monk <em>Blue Monk</em>."
      }
    } : {
      "dorian": {
        name: "Dorian (多利亚调式)",
        alias: "自然小调升高6音 · 调式爵士灵魂",
        formula: "1 - 2 - ♭3 - 4 - 5 - 6 - ♭7",
        intervals: [0, 2, 3, 5, 7, 9, 10, 12],
        degreeNames: ["1", "2", "♭3", "4", "5", "6", "♭7", "8"],
        colorIndexes: [5], // 6
        desc: "<strong>即兴首选：</strong>小调七和弦（m7）或大调 ii 级和弦。避开了自然小调阴暗沉闷的小六度（♭6），改以明朗高贵的大六度（6），具有空灵而甘醇的调式感。<br><strong>代表曲目：</strong>Miles Davis《So What》、John Coltrane《Impressions》、Herbie Hancock《Maiden Voyage》。"
      },
      "mixolydian": {
        name: "Mixolydian (混合利底亚)",
        alias: "自然大调降低7音 · 布鲁斯与属七和弦基石",
        formula: "1 - 2 - 3 - 4 - 5 - 6 - ♭7",
        intervals: [0, 2, 4, 5, 7, 9, 10, 12],
        degreeNames: ["1", "2", "3", "4", "5", "6", "♭7", "8"],
        colorIndexes: [6], // ♭7
        desc: "<strong>即兴首选：</strong>未变化的属七和弦（V7）。结合了自然大调大三度的明朗与小七度的布鲁斯倾向，是爵士、布鲁斯与摇滚交汇处最通用的即兴法宝。<br><strong>代表曲目：</strong>Herbie Hancock《Watermelon Man》、Lee Morgan《The Sidewinder》。"
      },
      "lydian": {
        name: "Lydian (利底亚调式)",
        alias: "自然大调升高4音 · 梦幻空灵且无 Avoid Note",
        formula: "1 - 2 - 3 - ♯4 - 5 - 6 - 7",
        intervals: [0, 2, 4, 6, 7, 9, 11, 12],
        degreeNames: ["1", "2", "3", "♯4", "5", "6", "7", "8"],
        colorIndexes: [3], // ♯4
        desc: "<strong>即兴首选：</strong>大七和弦（maj7）或 IV 级和弦。在自然大调中第4音与3音形成半音冲突（称为避免音 Avoid Note）；而利底亚升高半音变为 ♯4/♯11，彻底消除了冲突，带来悬浮飘逸的现代爵士声响。<br><strong>代表曲目：</strong>George Russell《The Lydian Chromatic Concept》、Wayne Shorter 作品。"
      },
      "altered": {
        name: "Altered Scale (属变化音阶 / Super Locrian)",
        alias: "全变化引伸音阶 · 现代波普最强张力",
        formula: "1 - ♭9 - ♯9 - 3 - ♭5 - ♯5 - ♭7",
        intervals: [0, 1, 3, 4, 6, 8, 10, 12],
        degreeNames: ["1", "♭9", "♯9", "3", "♭5", "♯5", "♭7", "8"],
        colorIndexes: [1, 2, 4, 5],
        desc: "<strong>即兴首选：</strong>解决到主和弦前的属七和弦（V7alt）。包含所有可能的变化引伸音（♭9, ♯9, ♭5, ♯5），张力达到极限，一旦滑入主和弦（Imaj7/Im7），听觉释放感绝妙无比！<br><strong>代表曲目：</strong>Thelonious Monk、Wayne Shorter、Chick Corea 的即兴独奏。"
      },
      "blues": {
        name: "Blues Scale (布鲁斯六声音阶)",
        alias: "经典黑人蓝调音阶 · 蓝调音 (Blue Note)",
        formula: "1 - ♭3 - 4 - ♭5 - 5 - ♭7",
        intervals: [0, 3, 5, 6, 7, 10, 12],
        degreeNames: ["1", "♭3", "4", "♭5", "5", "♭7", "8"],
        colorIndexes: [3], // ♭5
        desc: "<strong>即兴首选：</strong>12小节布鲁斯曲式、硬波普（Hard Bop）与 Funk 律动。降五度（♭5）是灵魂所在，无论伴奏是属和弦、小七和弦还是悬挂和弦，布鲁斯音阶总能带来原汁原味的美式草根质感。<br><strong>代表曲目：</strong>Miles Davis《All Blues》、Thelonious Monk《Blue Monk》。"
      }
    };
  const DATA_CHORD_FORMULAS = isEn ? [
      {
        symbol: "Cmaj7",
        nameZh: "Major 7th",
        formula: "1 - 3 - 5 - 7",
        tones: "C · E · G · B",
        tensions: "9, ♯11, 13",
        avoid: "11 (natural 4th clashes with major 3rd)",
        usage: "Tonic I or IV chord; bright, stable, and lyrical.",
        midis: [48, 52, 55, 59, 62] // C E G B D
      },
      {
        symbol: "C7",
        nameZh: "Dominant 7th",
        formula: "1 - 3 - 5 - ♭7",
        tones: "C · E · G · B♭",
        tensions: "9, 13 (unaltered) / ♭9, ♯9, ♯11, ♭13 (altered)",
        avoid: "11 (natural 4th)",
        usage: "V7 dominant chord with strong tritone tension (E & B♭).",
        midis: [48, 52, 55, 58, 62] // C E G Bb D
      },
      {
        symbol: "Cm7",
        nameZh: "Minor 7th",
        formula: "1 - ♭3 - 5 - ♭7",
        tones: "C · E♭ · G · B♭",
        tensions: "9, 11, 13",
        avoid: "None (highly flexible)",
        usage: "Major ii, vi, iii chords or minor tonic; warm and expressive.",
        midis: [48, 51, 55, 58, 62] // C Eb G Bb D
      },
      {
        symbol: "Cm7(♭5)",
        nameZh: "Half-Diminished (ø7)",
        formula: "1 - ♭3 - ♭5 - ♭7",
        tones: "C · E♭ · G♭ · B♭",
        tensions: "9, 11, ♭13",
        avoid: "None",
        usage: "Minor iiø7 chord; dark and suspenseful.",
        midis: [48, 51, 54, 58, 62] // C Eb Gb Bb D
      },
      {
        symbol: "Cdim7",
        nameZh: "Full Diminished 7th",
        formula: "1 - ♭3 - ♭5 - 𝄫7 (6)",
        tones: "C · E♭ · G♭ · A",
        tensions: "Any whole step above chord tones (D, F, A♭, B)",
        avoid: "None",
        usage: "Symmetrical minor-3rd stack; great passing chord.",
        midis: [48, 51, 54, 57, 60] // C Eb Gb A
      },
      {
        symbol: "C7sus4",
        nameZh: "7th Suspended 4th",
        formula: "1 - 4 - 5 - ♭7",
        tones: "C · F · G · B♭",
        tensions: "9, 13",
        avoid: "3rd (preserves the suspended 4th feel)",
        usage: "Common in Modal, Fusion, and Gospel; open & floating.",
        midis: [48, 53, 55, 58, 62] // C F G Bb D
      },
      {
        symbol: "C7(alt)",
        nameZh: "Altered Dominant",
        formula: "1 - 3 - (♭5/♯5) - ♭7 + (♭9/♯9)",
        tones: "C · E · G♭/G♯ · B♭ · D♭/D♯",
        tensions: "♭9, ♯9, ♯11, ♭13 (all-altered)",
        avoid: "Natural 5th & Natural 9th",
        usage: "Bebop climax chord pulling strongly to the tonic.",
        midis: [48, 52, 54, 58, 61, 63] // C E Gb Bb Db Eb
      },
      {
        symbol: "Cmaj9",
        nameZh: "Major 9th",
        formula: "1 - 3 - 5 - 7 - 9",
        tones: "C · E · G · B · D",
        tensions: "♯11, 13",
        avoid: "11",
        usage: "Richer than maj7; a Bill Evans signature voicing.",
        midis: [48, 52, 55, 59, 62, 67] // C E G B D G
      }
    ] : [
      {
        symbol: "Cmaj7",
        nameZh: "大七和弦 (Major 7th)",
        formula: "1 - 3 - 5 - 7",
        tones: "C · E · G · B",
        tensions: "9, ♯11, 13",
        avoid: "11 (自然4音，与3音小九度冲突)",
        usage: "大调 I 级、IV 级主和弦，音色明朗、稳定且优雅",
        midis: [48, 52, 55, 59, 62] // C E G B D
      },
      {
        symbol: "C7",
        nameZh: "属七和弦 (Dominant 7th)",
        formula: "1 - 3 - 5 - ♭7",
        tones: "C · E · G · B♭",
        tensions: "9, 13 (常用) / ♭9, ♯9, ♯11, ♭13 (变化音)",
        avoid: "11 (自然4度音)",
        usage: "大/小调 V 级属和弦，具备三全音（E与B♭）强烈不稳定张力",
        midis: [48, 52, 55, 58, 62] // C E G Bb D
      },
      {
        symbol: "Cm7",
        nameZh: "小七和弦 (Minor 7th)",
        formula: "1 - ♭3 - 5 - ♭7",
        tones: "C · E♭ · G · B♭",
        tensions: "9, 11, 13",
        avoid: "无明显避免音（极为灵活开放）",
        usage: "大调 ii 级、vi 级、iii 级，小调主和弦，抒情细腻",
        midis: [48, 51, 55, 58, 62] // C Eb G Bb D
      },
      {
        symbol: "Cm7(♭5)",
        nameZh: "半减七和弦 (Half-Diminished / ø7)",
        formula: "1 - ♭3 - ♭5 - ♭7",
        tones: "C · E♭ · G♭ · B♭",
        tensions: "9, 11, ♭13",
        avoid: "无",
        usage: "小调 iiø7 核心和弦（如秋叶小调部分），幽暗而充满悬念",
        midis: [48, 51, 54, 58, 62] // C Eb Gb Bb D
      },
      {
        symbol: "Cdim7",
        nameZh: "减七和弦 (Full Diminished 7th)",
        formula: "1 - ♭3 - ♭5 - 𝄫7 (6)",
        tones: "C · E♭ · G♭ · A",
        tensions: "任意高全音 (D, F, A♭, B)",
        avoid: "无",
        usage: "对称和弦（每小三度一循环），极佳的半音经过过渡和弦",
        midis: [48, 51, 54, 57, 60] // C Eb Gb A
      },
      {
        symbol: "C7sus4",
        nameZh: "属七挂四和弦 (7th Suspended 4th)",
        formula: "1 - 4 - 5 - ♭7",
        tones: "C · F · G · B♭",
        tensions: "9, 13",
        avoid: "3音 (避免冲淡纯四度悬挂感)",
        usage: "现代爵士、融合爵士与福音音乐常用，漂浮空灵",
        midis: [48, 53, 55, 58, 62] // C F G Bb D
      },
      {
        symbol: "C7(alt)",
        nameZh: "变化属和弦 (Altered Dominant)",
        formula: "1 - 3 - (♭5/♯5) - ♭7 + (♭9/♯9)",
        tones: "C · E · G♭/G♯ · B♭ · D♭/D♯",
        tensions: "♭9, ♯9, ♯11, ♭13 (全变化组合)",
        avoid: "自然5度、自然9度",
        usage: "波普爵士高潮利器，通往主和弦的最强倾向声部",
        midis: [48, 52, 54, 58, 61, 63] // C E Gb Bb Db Eb
      },
      {
        symbol: "Cmaj9",
        nameZh: "大九和弦 (Major 9th)",
        formula: "1 - 3 - 5 - 7 - 9",
        tones: "C · E · G · B · D",
        tensions: "♯11, 13",
        avoid: "11",
        usage: "比大七和弦更为饱满开阔，现代比尔·埃文斯风格最爱",
        midis: [48, 52, 55, 59, 62, 67] // C E G B D G
      }
    ];

  const UI = isEn ? {
    tagII_maj: 'ii Chord', tagII_min: 'iiø7 (Half-Dim)',
    funcII_maj: 'Pre-dominant (Subdominant)', funcII_min: 'Minor Pre-dominant (iiø7)',
    tagV_maj: 'V7 (Dominant)', tagV_min: 'V7(alt) Altered',
    funcV_maj: 'Dominant Tension (Tritone)', funcV_min: 'Altered Dominant Tension (V7alt)',
    tagI_maj: 'Imaj7 (Tonic)', tagI_min: 'im7 (Minor Tonic)',
    funcI_maj: 'Tonic Resolution (Imaj7)', funcI_min: 'Minor Tonic Resolution (im7)',
    insight_maj: '<strong>Theory Tip:</strong> The Major ii-V-I is the foundation of jazz standards (<em>Autumn Leaves</em>, <em>Tune Up</em>, <em>Satin Doll</em>). With <strong>Rootless Voicings</strong>, play guide tones (3rd & 7th) and color extensions (9th & 13th) while leaving the bass register clear for the bassist.',
    insight_min: '<strong>Theory Tip:</strong> The Minor iiø7 - V7alt - im7 delivers rich melancholy and tension. The iiø7 (m7♭5) brings dark color, while V7alt stacks altered extensions (♭9, ♭13) before resolving dramatically into im7.',
    tritoneStd: d => `
      <li><strong>Dominant Core:</strong> <span class="std-v-name">${d.vStdName}</span> contains <strong>${d.stdTones}</strong> forming a tense tritone interval.</li>
      <li><strong>Bassline:</strong> ${d.bassStd}.</li>
      <li><strong>Resolution:</strong> Guide tones resolve by half-step to the tonic root and 3rd.</li>`,
    tritoneSub: d => `
      <li><strong>Enharmonic Magic:</strong> <span class="sub-v-name">${d.vSubName}</span> contains <strong>${d.subTones}</strong>, sharing the exact same tritone as ${d.vStdName}—only their 3rd and ♭7th roles swap!</li>
      <li><strong>Bassline:</strong> ${d.bassSub}.</li>
      <li><strong>Style:</strong> A signature reharmonization technique of Bebop and Cool Jazz masters.</li>`,
    formulaCard: item => `
      <div class="formula-header">
        <span class="formula-title">${item.symbol}</span>
        <span class="formula-zh-name">${item.nameZh}</span>
      </div>
      <div class="formula-row"><strong>Formula:</strong> ${item.formula}</div>
      <div class="formula-row"><strong>In C:</strong> ${item.tones}</div>
      <div class="formula-row"><strong>Tensions:</strong> <span class="tension-tag">${item.tensions}</span></div>
      <div class="formula-row"><strong>Avoid Note:</strong> <span class="avoid-tag">${item.avoid}</span></div>
      <div class="formula-row" style="font-size: 11.5px; color: #8ea5ce; margin-top: 6px;">${item.usage}</div>
      <div style="text-align: right; margin-top: 8px;">
        <span style="font-size: 11px; color: #9db8e8;">🔊 Click to Audition Chord</span>
      </div>`,
  } : {
    tagII_maj: 'ii 级', tagII_min: 'iiø7 半减七',
    funcII_maj: '下属预备功能 (Subdominant)', funcII_min: '小调暗色预备功能 (m7♭5)',
    tagV_maj: 'V 级 (属七)', tagV_min: 'V7(alt) 属变化',
    funcV_maj: '属三全音张力 (Dominant Tension)', funcV_min: '变化引伸音极强张力 (Altered Tension)',
    tagI_maj: 'I 级 (大七)', tagI_min: 'i 级 (小调主和弦)',
    funcI_maj: '主和弦解决与归宿 (Tonic Resolution)', funcI_min: '小调终点解决 (Minor Tonic)',
    insight_maj: '<strong>乐理要诀：</strong> 大调 ii-V-I 是爵士乐的基石（《Autumn Leaves》《Tune Up》《Satin Doll》）。采用<strong>无根音把位（Rootless Voicing）</strong>时，双手演奏 3、7 音（骨干导音）与 9、13 音（色彩引伸音），既通透又把丰厚低频留给贝斯手。',
    insight_min: '<strong>乐理要诀：</strong> 小调 iiø7 - V7alt - im7 充满张力与忧郁感。iiø7（m7♭5）自带降五度暗色，V7alt 则密集堆叠 ♭9、♭13 等变化音，当最终滑落进 im7 时，具有令人动容的宣泄感！',
    tritoneStd: d => `
      <li><strong>属和弦核心：</strong> <span class="std-v-name">${d.vStdName}</span> 中的 <strong>${d.stdTones}</strong> 构成紧张的三全音（增四度/减五度）。</li>
      <li><strong>低音贝斯线条：</strong> ${d.bassStd}。</li>
      <li><strong>向心倾向：</strong> 两颗导音以半音解决到主和弦的根音与三音。</li>`,
    tritoneSub: d => `
      <li><strong>神奇同音对应：</strong> <span class="sub-v-name">${d.vSubName}</span> 中的 <strong>${d.subTones}</strong> 恰好与 ${d.vStdName} 相同！仅两音角色互换！</li>
      <li><strong>低音贝斯线条：</strong> ${d.bassSub}。</li>
      <li><strong>风格色彩：</strong> 波普（Bebop）大师与冷爵士最经典的重新编配（Reharmonization）技巧。</li>`,
    formulaCard: item => `
      <div class="formula-header">
        <span class="formula-title">${item.symbol}</span>
        <span class="formula-zh-name">${item.nameZh}</span>
      </div>
      <div class="formula-row"><strong>公式：</strong> ${item.formula}</div>
      <div class="formula-row"><strong>C调构成：</strong> ${item.tones}</div>
      <div class="formula-row"><strong>可用引伸音：</strong> <span class="tension-tag">${item.tensions}</span></div>
      <div class="formula-row"><strong>规避音 (Avoid)：</strong> <span class="avoid-tag">${item.avoid}</span></div>
      <div class="formula-row" style="font-size: 11.5px; color: #8ea5ce; margin-top: 6px;">${item.usage}</div>
      <div style="text-align: right; margin-top: 8px;">
        <span style="font-size: 11px; color: #9db8e8;">🔊 点击试听和弦声响</span>
      </div>`,
  };

  // 4. 选项卡切换
  const tabButtons = document.querySelectorAll('.theory-tab-btn');
  const tabPanels = document.querySelectorAll('.theory-tab-panel');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      tabPanels.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      const targetPanel = document.getElementById(btn.getAttribute('data-tab'));
      if (targetPanel) targetPanel.classList.add('active');
    });
  });

  function flashCard(cardEl, duration = 1200) {
    if (!cardEl) return;
    cardEl.classList.add('playing');
    setTimeout(() => cardEl.classList.remove('playing'), duration);
  }

  function renderKeyButtons(container, keys, getLabel, getActive, onSelect) {
    if (!container) return;
    container.innerHTML = '';
    keys.forEach(k => {
      const id = typeof k === 'string' ? k : k.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `key-btn ${id === getActive() ? 'active' : ''}`;
      btn.textContent = getLabel(k);
      btn.setAttribute('data-key', id);
      btn.addEventListener('click', () => {
        onSelect(id);
        container.querySelectorAll('.key-btn').forEach(b => {
          b.classList.toggle('active', b.getAttribute('data-key') === id);
        });
      });
      container.appendChild(btn);
    });
  }

  // 5. TAB 1: ii-V-I 走向
  let currentKey251 = 'C';
  let is251Major = true;
  const keyList251 = ['C', 'F', 'Bb', 'Eb', 'Ab', 'Db', 'G', 'D', 'A', 'E'];
  const keySelector251 = document.getElementById('keySelector251');
  const btnModeMajor = document.getElementById('btnModeMajor');
  const btnModeMinor = document.getElementById('btnModeMinor');
  const cardChordII = document.getElementById('cardChordII');
  const cardChordV = document.getElementById('cardChordV');
  const cardChordI = document.getElementById('cardChordI');
  const btnPlayProg251 = document.getElementById('btnPlayProg251');

  function updateView251() {
    const dataset = is251Major ? DATA_MAJOR_251 : DATA_MINOR_251;
    const data = dataset[currentKey251] || dataset.C;
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

    set('nameChordII', data.ii.name); set('tonesChordII', data.ii.tones); set('formulaChordII', data.ii.formula);
    set('voicingAChordII', data.ii.voicingA); set('voicingBChordII', data.ii.voicingB);
    set('tagChordII', is251Major ? UI.tagII_maj : UI.tagII_min);
    set('funcChordII', is251Major ? UI.funcII_maj : UI.funcII_min);

    set('nameChordV', data.V.name); set('tonesChordV', data.V.tones); set('formulaChordV', data.V.formula);
    set('voicingAChordV', data.V.voicingA); set('voicingBChordV', data.V.voicingB);
    set('tagChordV', is251Major ? UI.tagV_maj : UI.tagV_min);
    set('funcChordV', is251Major ? UI.funcV_maj : UI.funcV_min);

    set('nameChordI', data.I.name); set('tonesChordI', data.I.tones); set('formulaChordI', data.I.formula);
    set('voicingAChordI', data.I.voicingA); set('voicingBChordI', data.I.voicingB);
    set('tagChordI', is251Major ? UI.tagI_maj : UI.tagI_min);
    set('funcChordI', is251Major ? UI.funcI_maj : UI.funcI_min);

    const insight = document.getElementById('insight251');
    if (insight) insight.innerHTML = is251Major ? UI.insight_maj : UI.insight_min;
  }

  if (btnModeMajor && btnModeMinor) {
    btnModeMajor.addEventListener('click', () => {
      is251Major = true;
      btnModeMajor.classList.add('active');
      btnModeMinor.classList.remove('active');
      updateView251();
    });
    btnModeMinor.addEventListener('click', () => {
      is251Major = false;
      btnModeMinor.classList.add('active');
      btnModeMajor.classList.remove('active');
      updateView251();
    });
  }

  [[cardChordII, 'ii', 1.3], [cardChordV, 'V', 1.3], [cardChordI, 'I', 1.6]].forEach(([card, key, dur]) => {
    if (!card) return;
    card.addEventListener('click', () => {
      const dataset = is251Major ? DATA_MAJOR_251 : DATA_MINOR_251;
      playPolyChord(dataset[currentKey251][key].midis, dur);
      flashCard(card, dur * 1000);
    });
  });

  if (btnPlayProg251) {
    btnPlayProg251.addEventListener('click', () => {
      const dataset = is251Major ? DATA_MAJOR_251 : DATA_MINOR_251;
      const d = dataset[currentKey251];
      playPolyChord(d.ii.midis, 1.15, 0, () => flashCard(cardChordII, 1100));
      playPolyChord(d.V.midis, 1.15, 1.1, () => flashCard(cardChordV, 1100));
      playPolyChord(d.I.midis, 1.8, 2.2, () => flashCard(cardChordI, 1800));
    });
  }

  // 6. TAB 2: 三全音替代
  let currentKeyTritone = 'C';
  const keyListTritone = ['C', 'F', 'Bb', 'Eb', 'G', 'D'];
  function updateViewTritone() {
    const data = DATA_TRITONE[currentKeyTritone] || DATA_TRITONE.C;
    const stdProgEl = document.getElementById('tritoneProgStd');
    const subProgEl = document.getElementById('tritoneProgSub');
    if (stdProgEl) stdProgEl.innerHTML = data.stdProg;
    if (subProgEl) subProgEl.innerHTML = data.subProg;
    const stdListEl = document.getElementById('tritoneListStd');
    const subListEl = document.getElementById('tritoneListSub');
    if (stdListEl) stdListEl.innerHTML = UI.tritoneStd(data);
    if (subListEl) subListEl.innerHTML = UI.tritoneSub(data);
  }

  const btnPlayTritoneStd = document.getElementById('btnPlayTritoneStd');
  const btnPlayTritoneSub = document.getElementById('btnPlayTritoneSub');
  if (btnPlayTritoneStd) {
    btnPlayTritoneStd.addEventListener('click', () => {
      const d = DATA_TRITONE[currentKeyTritone];
      playPolyChord(d.midisStd[0], 1.1, 0);
      playPolyChord(d.midisStd[1], 1.1, 1.05);
      playPolyChord(d.midisStd[2], 1.8, 2.1);
    });
  }
  if (btnPlayTritoneSub) {
    btnPlayTritoneSub.addEventListener('click', () => {
      const d = DATA_TRITONE[currentKeyTritone];
      playPolyChord(d.midisSub[0], 1.1, 0);
      playPolyChord(d.midisSub[1], 1.1, 1.05);
      playPolyChord(d.midisSub[2], 1.8, 2.1);
    });
  }

  // 7. TAB 3: 核心调式
  let currentModeId = 'dorian';
  let currentModeKeyId = 'D';
  const modeTypeSelector = document.getElementById('modeTypeSelector');
  if (modeTypeSelector) {
    modeTypeSelector.querySelectorAll('.mode-select-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        modeTypeSelector.querySelectorAll('.mode-select-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentModeId = btn.getAttribute('data-mode');
        updateViewModes();
      });
    });
  }

  function getScaleMidisAndNames(modeDef, keyObj) {
    const names = keyObj.useSharp ? NOTE_SHARP : NOTE_FLAT;
    const rootIndex = names.indexOf(keyObj.name);
    const midis = [];
    const noteNames = [];
    modeDef.intervals.forEach(interval => {
      midis.push(keyObj.midiRoot + interval);
      noteNames.push(names[(rootIndex + interval) % 12]);
    });
    return { midis, noteNames };
  }

  function updateViewModes() {
    const modeDef = DATA_MODES_DEF[currentModeId];
    const keyObj = MODE_KEYS.find(k => k.id === currentModeKeyId) || MODE_KEYS[0];
    const { midis, noteNames } = getScaleMidisAndNames(modeDef, keyObj);
    const nameEl = document.getElementById('displayScaleName');
    const aliasEl = document.getElementById('displayScaleAlias');
    const formulaEl = document.getElementById('displayScaleFormula');
    const usageEl = document.getElementById('scaleUsageDesc');
    const rowEl = document.getElementById('scaleDegreesRow');

    if (nameEl) nameEl.textContent = `${keyObj.name} ${modeDef.name}`;
    if (aliasEl) aliasEl.textContent = modeDef.alias;
    if (formulaEl) formulaEl.textContent = modeDef.formula;
    if (usageEl) usageEl.innerHTML = modeDef.desc;
    if (rowEl) {
      rowEl.innerHTML = '';
      noteNames.forEach((noteName, idx) => {
        const isColor = modeDef.colorIndexes.includes(idx);
        const degreeName = modeDef.degreeNames[idx] || (idx + 1);
        const node = document.createElement('div');
        node.className = `scale-note-node ${isColor ? 'color-node' : ''}`;
        node.id = `scaleNode-${idx}`;
        node.innerHTML = `<span class="scale-node-degree">${degreeName}${isColor ? ' ★' : ''}</span><span class="scale-node-name">${noteName}</span>`;
        node.addEventListener('click', () => {
          playPolyChord([midis[idx]], 0.8, 0);
          node.classList.add('playing');
          setTimeout(() => node.classList.remove('playing'), 800);
        });
        rowEl.appendChild(node);
      });
    }
  }

  const btnPlayScale = document.getElementById('btnPlayScale');
  if (btnPlayScale) {
    btnPlayScale.addEventListener('click', () => {
      const modeDef = DATA_MODES_DEF[currentModeId];
      const keyObj = MODE_KEYS.find(k => k.id === currentModeKeyId) || MODE_KEYS[0];
      const { midis } = getScaleMidisAndNames(modeDef, keyObj);
      playScaleArpeggio(midis, 0.24, 0.55, stepIdx => {
        document.querySelectorAll('.scale-note-node').forEach((node, i) => {
          node.classList.toggle('playing', i === stepIdx);
        });
      });
    });
  }

  // 8. TAB 4: 常用爵士和弦构成
  function renderChordFormulaGrid() {
    const grid = document.getElementById('chordFormulaGrid');
    if (!grid) return;
    grid.innerHTML = '';
    DATA_CHORD_FORMULAS.forEach((item, idx) => {
      const card = document.createElement('div');
      card.className = 'formula-card';
      card.id = `formulaCard-${idx}`;
      card.innerHTML = UI.formulaCard(item);
      card.addEventListener('click', () => {
        playPolyChord(item.midis, 1.4);
        card.classList.add('playing');
        setTimeout(() => card.classList.remove('playing'), 1400);
      });
      grid.appendChild(card);
    });
  }

  // 初始化
  renderKeyButtons(keySelector251, keyList251, k => keyDisplayMap[k], () => currentKey251, id => {
    currentKey251 = id;
    updateView251();
  });
  updateView251();

  renderKeyButtons(document.getElementById('keySelectorTritone'), keyListTritone, k => keyDisplayMap[k], () => currentKeyTritone, id => {
    currentKeyTritone = id;
    updateViewTritone();
  });
  updateViewTritone();

  renderKeyButtons(document.getElementById('keySelectorModes'), MODE_KEYS, k => k.name, () => currentModeKeyId, id => {
    currentModeKeyId = id;
    updateViewModes();
  });
  updateViewModes();

  renderChordFormulaGrid();
})();
