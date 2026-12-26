/** The film's sound, made from tones so there is no file to load: parking sensor, lock and landing. */
export function playFilmSound(): () => void {
  const Audio = window.AudioContext || (window as any).webkitAudioContext;
  if (!Audio) return () => {};
  const ctx: AudioContext = new Audio();
  const start = ctx.currentTime + 0.05;
  const out = ctx.createGain();
  out.gain.value = 0.5;
  out.connect(ctx.destination);

  const tone = (at: number, hz: number, length: number, loud: number, type: OscillatorType = 'sine', to = hz) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(hz, start + at);
    osc.frequency.exponentialRampToValueAtTime(to, start + at + length);
    gain.gain.setValueAtTime(0.0001, start + at);
    gain.gain.exponentialRampToValueAtTime(loud, start + at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + at + length);
    osc.connect(gain).connect(out);
    osc.start(start + at);
    osc.stop(start + at + length + 0.02);
  };

  // Engine, falling as it slows
  tone(0.1, 92, 2.3, 0.09, 'triangle', 44);
  // The sensor beeps faster and faster, then holds
  [1.15, 1.45, 1.7, 1.9, 2.05, 2.17, 2.27].forEach((at) => tone(at, 1180, 0.07, 0.12));
  tone(2.35, 1180, 0.2, 0.12);
  // Locked
  tone(2.6, 1760, 0.08, 0.14, 'triangle');
  tone(2.76, 2217, 0.12, 0.14, 'triangle');
  // Landing, then one note for each letter
  tone(2.95, 150, 0.5, 0.5, 'sine', 48);
  [523, 587, 659, 784, 1047].forEach((hz, i) => tone(3.78 + i * 0.085, hz, 0.34, 0.13, 'triangle'));

  return () => { ctx.close().catch(() => {}); };
}
