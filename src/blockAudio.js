// Synthesize a switch's downstroke, return and case resonance from a shared noise buffer.
export function createBlockAudio() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return null;
  const ctx = new Audio();
  const noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .065), ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  function envelope(source, time, peak, duration) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(peak, time + .0015);
    gain.gain.exponentialRampToValueAtTime(.0001, time + duration);
    source.connect(gain).connect(ctx.destination);
  }

  function clack(time, frequency, volume) {
    const tap = ctx.createBufferSource();
    tap.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    filter.Q.value = 1.1;
    tap.connect(filter);
    envelope(filter, time, volume, .042);
    tap.start(time);
  }

  function knock(time, frequency, volume, length) {
    const body = ctx.createOscillator();
    body.frequency.setValueAtTime(frequency, time);
    body.frequency.exponentialRampToValueAtTime(frequency * .38, time + length);
    envelope(body, time, volume, length);
    body.start(time);
    body.stop(time + length);
  }

  return {
    play(count, interval) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const start = ctx.currentTime;
      for (let i = 0; i < count; i++) {
        const at = start + i * interval / 1000;
        clack(at, 2150 + Math.random() * 620, .16);
        knock(at, 430 + Math.random() * 30, .038, .034);
        clack(at + .024, 4700, .065);
      }
      if (count > 1) {
        const end = start + count * interval / 1000;
        clack(end, 850, .16);
        knock(end, 265, .085, .105);
      }
    },
    close: () => ctx.close(),
  };
}
