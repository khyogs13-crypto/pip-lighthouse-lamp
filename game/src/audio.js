// Every sound the game makes, synthesised with WebAudio: no audio files, no
// network. Each sound is a few oscillators, so the whole game stays silent
// until the player first clicks (the browser's rule), and M mutes it all.

let audioContext = null;
let muted = false;

function context() {
  if (audioContext === null) {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  }
  if (audioContext.state === 'suspended') void audioContext.resume();
  return audioContext;
}

export function setMuted(value) {
  muted = value;
}

/** Unlock the audio on the player's first click, so later sounds play. */
export function unlockAudio() {
  context();
}

function tone(freq, start, duration, type = 'sine', volume = 0.12) {
  if (muted) return;
  const ctx = context();
  if (ctx === null) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
  gain.gain.setValueAtTime(0, ctx.currentTime + start);
  gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + duration + 0.05);
}

function noiseBurst(start, duration, volume = 0.08) {
  if (muted) return;
  const ctx = context();
  if (ctx === null) return;
  const length = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, ctx.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
  source.connect(gain);
  gain.connect(ctx.destination);
  source.start(ctx.currentTime + start);
}

/** Play the sound for a named game event. */
export function playSound(name) {
  switch (name) {
    case 'click':
      tone(660, 0, 0.07, 'triangle', 0.08);
      break;
    case 'talk':
      tone(520, 0, 0.09, 'sine', 0.09);
      tone(620, 0.08, 0.1, 'sine', 0.07);
      break;
    case 'look':
      tone(440, 0, 0.12, 'sine', 0.07);
      tone(554, 0.1, 0.14, 'sine', 0.07);
      break;
    case 'pickup':
      tone(523, 0, 0.1, 'triangle', 0.1);
      tone(784, 0.09, 0.16, 'triangle', 0.1);
      break;
    case 'pour':
      tone(392, 0, 0.12, 'sine', 0.09);
      tone(330, 0.12, 0.14, 'sine', 0.09);
      tone(262, 0.26, 0.2, 'sine', 0.09);
      break;
    case 'strike':
      noiseBurst(0, 0.18, 0.12);
      tone(880, 0.05, 0.1, 'sine', 0.06);
      break;
    case 'win':
      for (const [freq, at] of [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36]]) {
        tone(freq, at, 0.3, 'triangle', 0.11);
      }
      break;
    default:
      tone(440, 0, 0.08, 'sine', 0.07);
      break;
  }
}
