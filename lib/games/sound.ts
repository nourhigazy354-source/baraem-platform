// أصوات خفيفة بـWebAudio دون ملفات صوتية: نجاح، احتفال، فرقعة بالون، نقرة عجلة.
let ctx: AudioContext | null = null;

function ac(): AudioContext | null {
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = "sine", vol = 0.16) {
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t0 = c.currentTime + start;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

export const sound = {
  pop() {
    tone(520, 0, 0.12, "triangle", 0.18);
    tone(780, 0.05, 0.14, "triangle", 0.14);
  },
  success() {
    [523.25, 659.25, 783.99].forEach((f, i) => tone(f, i * 0.11, 0.28, "triangle", 0.17));
  },
  tryAgain() {
    tone(392, 0, 0.22, "sine", 0.12);
    tone(329.63, 0.16, 0.3, "sine", 0.12);
  },
  fanfare() {
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) =>
      tone(f, i * 0.14, 0.42, "triangle", 0.18)
    );
  },
  balloonPop() {
    const c = ac();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "square";
    o.frequency.setValueAtTime(900, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(140, c.currentTime + 0.12);
    g.gain.setValueAtTime(0.14, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.14);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + 0.16);
    tone(1046.5, 0.1, 0.25, "triangle", 0.13);
  },
  tick() {
    tone(880, 0, 0.05, "square", 0.045);
  },
};
