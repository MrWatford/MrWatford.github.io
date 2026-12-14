const scores = {
  menu: { bpm: 84, roots: [38, 34, 41, 36], chords: ['minor', 'major', 'major', 'major'],
    bass: [0, 8, 12], drums: 0, melody: [[0, 74], [3, 77], [6, 81], [10, 79], [16, 77], [22, 74], [28, 72],
      [32, 74], [35, 77], [38, 81], [43, 84], [48, 79], [54, 76], [60, 74]] },
  opening: { bpm: 74, roots: [38, 38, 34, 33], chords: ['minor', 'minor', 'major', 'major'],
    bass: [0, 6, 10, 14], drums: 1, melody: [[0, 62], [8, 65], [14, 69], [19, 72], [25, 76], [31, 77],
      [34, 81], [40, 77], [46, 74], [50, 73], [54, 76], [58, 81], [62, 85]] },
  flight: { bpm: 118, roots: [38, 41, 34, 36], chords: ['minor', 'major', 'major', 'major'],
    bass: [0, 3, 6, 8, 11, 14], drums: 2, melody: [[2, 74], [5, 77], [7, 81], [11, 79], [14, 77],
      [18, 72], [21, 77], [26, 84], [30, 81], [34, 77], [37, 74], [39, 70], [44, 77], [49, 76], [53, 79], [58, 84], [62, 81]] },
  pursuit: { bpm: 148, roots: [38, 38, 34, 33], chords: ['minor', 'minor', 'major', 'major'],
    bass: [0, 2, 3, 6, 8, 10, 12, 15], drums: 3, melody: [[0, 74], [2, 74], [5, 77], [7, 81], [10, 84], [12, 81],
      [18, 74], [22, 77], [25, 79], [28, 84], [30, 86], [32, 82], [35, 77], [38, 74], [44, 77], [47, 82],
      [49, 85], [52, 81], [56, 76], [60, 73], [63, 81]] },
  vehicle: { bpm: 126, roots: [38, 41, 36, 33], chords: ['minor', 'major', 'major', 'major'],
    bass: [0, 2, 6, 8, 10, 14], drums: 3, melody: [[0, 50], [3, 57], [6, 60], [10, 57], [12, 65], [16, 53],
      [19, 60], [22, 65], [26, 69], [30, 65], [32, 48], [35, 55], [38, 60], [42, 64], [44, 67], [48, 45], [54, 57], [58, 61], [62, 64]] },
  classified: { bpm: 92, roots: [46, 38, 41, 36], chords: ['major', 'minor', 'major', 'major'],
    bass: [0, 7, 12], drums: 0, melody: [[0, 82], [3, 84], [7, 89], [12, 86], [19, 81], [22, 86], [26, 89],
      [33, 84], [37, 81], [41, 77], [45, 72], [49, 76], [54, 79], [60, 86]] },
  escape: { bpm: 152, roots: [38, 36, 34, 33], chords: ['minor', 'major', 'major', 'major'],
    bass: [0, 2, 4, 7, 8, 10, 12, 14], drums: 3, melody: [[0, 86], [3, 84], [6, 81], [9, 77], [11, 81], [14, 84],
      [16, 84], [19, 83], [22, 79], [25, 76], [29, 79], [32, 82], [35, 81], [38, 77], [41, 74], [45, 77],
      [48, 81], [51, 85], [54, 88], [57, 85], [60, 88], [62, 91]] },
  results: { bpm: 88, roots: [38, 34, 41, 38], chords: ['minor', 'major', 'major', 'minor'],
    bass: [0, 8], drums: 0, melody: [[0, 74], [4, 77], [8, 81], [16, 82], [22, 77], [28, 74],
      [34, 77], [40, 81], [46, 84], [50, 81], [55, 77], [60, 74]] },
};

const accents = {
  vehicle: [50, 57, 62, 65], achievement: [65, 69, 74, 77], promotion: [62, 69, 74, 77, 81, 86],
};
const frequency = note => 440 * 2 ** ((note - 69) / 12);
const subdivisions = score => 60 / score.bpm / 4;

export function createScoreVoices(context) {
  const noise = context.createBuffer(1, Math.ceil(context.sampleRate * 0.18), context.sampleRate);
  let random = 517;
  const samples = noise.getChannelData(0);
  for (let index = 0; index < samples.length; index++) {
    random = (Math.imul(random, 1_664_525) + 1_013_904_223) >>> 0;
    samples[index] = random / 0x80000000 - 1;
  }

  function envelope(source, bus, time, duration, level, attack) {
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(level, time + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    source.connect(gain).connect(bus);
    source.onended = () => { source.disconnect(); gain.disconnect(); };
    return gain;
  }

  function tone(bus, time, note, duration, level, wave, attack = 0.012, end = note) {
    const source = context.createOscillator();
    source.type = wave;
    source.frequency.setValueAtTime(frequency(note), time);
    if (end !== note) source.frequency.exponentialRampToValueAtTime(frequency(end), time + duration * 0.78);
    envelope(source, bus, time, duration, level, attack);
    source.start(time);
    source.stop(time + duration + 0.005);
  }

  function drum(bus, time, type, duration, hz, level) {
    const source = context.createBufferSource();
    source.buffer = noise;
    const filter = context.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = hz;
    filter.Q.value = 0.65;
    const gain = envelope(source, filter, time, duration, level, 0.002);
    filter.connect(bus);
    source.onended = () => { source.disconnect(); gain.disconnect(); filter.disconnect(); };
    source.start(time, 0, duration + 0.004);
  }

  return {
    step(name, beat, time, bus) {
      const score = scores[name];
      const bar = Math.floor(beat / 16) % 4;
      const pulse = beat % 16;
      const root = score.roots[bar];
      const third = score.chords[bar] === 'minor' ? 3 : 4;
      const interval = subdivisions(score);
      if (pulse === 0) {
        for (const note of [root + 12, root + 12 + third, root + 19, root + 24]) {
          tone(bus, time, note, interval * 15.7, score.drums ? 0.034 : 0.05, 'sine', 0.21);
        }
      }
      if (score.bass.includes(pulse)) {
        const note = root + (pulse === 14 || pulse === 15 ? 12 : pulse === 6 ? 7 : 0);
        const duration = interval * (score.drums >= 2 ? 1.68 : 4.7);
        tone(bus, time, note, duration, 0.104, 'triangle', 0.009);
        if (score.drums >= 2) tone(bus, time, note + 12, duration * 0.78, 0.019, 'square', 0.008);
      }
      const lead = score.melody.find(entry => entry[0] === beat % 64)?.[1];
      if (lead !== undefined) {
        tone(bus, time, lead, interval * (score.drums >= 2 ? 2.8 : 4.1), 0.063, 'triangle', 0.022);
        tone(bus, time + interval * 2.5, lead, interval * 2.15, 0.015, 'sine');
      }
      if (score.drums && (pulse === 0 || pulse === 8 || (score.drums === 3 && pulse === 10)))
        tone(bus, time, 44, 0.19, 0.17, 'sine', 0.003, 22);
      if (score.drums >= 2 && (pulse === 4 || pulse === 12)) drum(bus, time, 'bandpass', 0.12, 1670, 0.092);
      if (score.drums >= 2 && (pulse % 4 === 2 || (score.drums === 3 && pulse % 2 === 1)))
        drum(bus, time, 'highpass', 0.042, 6700, 0.040);
      return interval;
    },
    accent(name, time, bus) {
      accents[name].forEach((note, index, notes) => tone(bus, time + index * 0.097, note, index === notes.length - 1 ? 0.54 : 0.24,
        name === 'vehicle' ? 0.085 : 0.13, 'triangle'));
    },
  };
}

export function createSoundtrack(context, destination) {
  const voices = createScoreVoices(context);
  const master = context.createGain();
  master.gain.value = 0;
  master.connect(destination);
  let scene, track, timer, level = 0, foreground = true;
  const fades = new Map();

  function pump() {
    if (!track || context.state !== 'running') return;
    const now = context.currentTime;
    if (track.next < now) track.next = now + 0.02;
    while (track.next < now + 0.17) track.next += voices.step(track.name, track.beat++, track.next, track.bus);
  }

  function sync() {
    const next = level && foreground && context.state === 'running' ? scene : null;
    if ((track?.name ?? null) === next) return;
    clearInterval(timer);
    const now = context.currentTime;
    if (track) {
      const bus = track.bus;
      bus.gain.setTargetAtTime(0, now, 0.065);
      fades.set(bus, setTimeout(() => { bus.disconnect(); fades.delete(bus); }, 330));
      track = null;
    }
    if (!next) return;
    const bus = context.createGain();
    bus.gain.value = 0;
    bus.connect(master);
    bus.gain.setTargetAtTime(0.72, now, 0.075);
    track = { name: next, bus, beat: 0, next: now + 0.035 };
    pump();
    timer = setInterval(pump, 35);
  }

  return {
    sync,
    select(name) { scene = name; sync(); },
    setVolume(value) {
      level = value;
      master.gain.setTargetAtTime(foreground ? value : 0, context.currentTime, 0.033);
      sync();
    },
    setForeground(value) {
      foreground = value;
      master.gain.setTargetAtTime(value ? level : 0, context.currentTime, 0.026);
      sync();
    },
    accent(name) {
      if (track && context.state === 'running') voices.accent(name, context.currentTime + 0.015, track.bus);
    },
    dispose() {
      clearInterval(timer);
      track?.bus.disconnect();
      for (const [bus, fade] of fades) { clearTimeout(fade); bus.disconnect(); }
      fades.clear();
      master.disconnect();
    },
  };
}
