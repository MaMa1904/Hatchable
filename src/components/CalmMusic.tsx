import { useEffect, useState } from 'react';
const tracks = ['Soft chords', 'Gentle rain', 'Ocean waves', 'Night chimes'] as const;
type Track = (typeof tracks)[number];
const chords = [[196, 246.9, 293.7], [174.6, 220, 261.6], [164.8, 196, 246.9], [146.8, 220, 293.7]];
const bells = [523.3, 587.3, 659.3, 784, 880];

function tone(ctx: AudioContext, freq: number, peak: number, rise: number, length: number) {
  const osc = ctx.createOscillator(), gain = ctx.createGain(), t = ctx.currentTime;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(peak, t + rise);
  gain.gain.linearRampToValueAtTime(0, t + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t); osc.stop(t + length);
}

/** Looping filtered noise, used for rain and waves. */
function noise(ctx: AudioContext, cutoff: number, level: number, swell: boolean) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
  source.buffer = buffer; source.loop = true;
  filter.type = 'lowpass'; filter.frequency.value = cutoff;
  gain.gain.value = level;
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();
  if (swell) {
    const lfo = ctx.createOscillator(), depth = ctx.createGain();
    lfo.frequency.value = 0.12; depth.gain.value = level * 0.8;
    lfo.connect(depth).connect(gain.gain); lfo.start();
  }
}

/** All sounds are made in the browser, so they work offline. */
export default function CalmMusic() {
  const [track, setTrack] = useState<Track>('Soft chords');
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    const ctx = new AudioContext();
    let timer: ReturnType<typeof setInterval> | undefined, step = 0;
    if (track === 'Gentle rain') noise(ctx, 2500, 0.08, false);
    if (track === 'Ocean waves') noise(ctx, 500, 0.25, true);
    if (track === 'Soft chords') {
      const play = () => chords[step++ % chords.length].forEach(f => tone(ctx, f, 0.05, 3, 9));
      play(); timer = setInterval(play, 6000);
    }
    if (track === 'Night chimes') {
      const play = () => tone(ctx, bells[Math.floor(Math.random() * bells.length)], 0.08, 0.05, 4);
      play(); timer = setInterval(play, 1800);
    }
    return () => { clearInterval(timer); ctx.close(); };
  }, [on, track]);
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <select className="field" aria-label="Sound" value={track} onChange={e => setTrack(e.target.value as Track)}>{tracks.map(t => <option key={t}>{t}</option>)}</select>
      <button type="button" className="btn" aria-pressed={on} onClick={() => setOn(!on)}>{on ? '🔇 Stop' : '🎵 Play'}</button>
    </div>
  );
}
