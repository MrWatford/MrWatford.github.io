import { createSoundtrack } from './soundtrack.js';

export function createAudio() {
  let context, output, propulsion, filter, engine, engineGain, announcement, soundtrack;
  let volume = 0.55, musicVolume = 0.42, scene = null, foreground = true;
  let poweredSince = null, lastShutdown = -Infinity;

  function tone(from, to, duration, level, type = 'sine', delay = 0) {
    if (!foreground || !volume || context?.state !== 'running') return;
    const time = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, time);
    oscillator.frequency.exponentialRampToValueAtTime(to, time + duration);
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
    oscillator.connect(gain).connect(output);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    oscillator.start(time);
    oscillator.stop(time + duration);
  }

  function stopAnnouncement() {
    if (!announcement) return;
    announcement = null;
    window.speechSynthesis.cancel();
  }

  return {
    unlock() {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      try {
        if (!context) {
          context = new Audio();
          output = context.createGain();
          output.gain.value = foreground ? volume : 0;
          output.connect(context.destination);
          soundtrack = createSoundtrack(context, context.destination);
          soundtrack.setForeground(foreground);
          soundtrack.setVolume(musicVolume);
          soundtrack.select(scene);
          context.addEventListener('statechange', soundtrack.sync);
          window.speechSynthesis?.getVoices();
          const noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
          const samples = noise.getChannelData(0);
          for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;
          const source = context.createBufferSource();
          filter = context.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.value = 610;
          propulsion = context.createGain();
          propulsion.gain.value = 0;
          source.buffer = noise;
          source.loop = true;
          source.connect(filter).connect(propulsion).connect(output);
          source.start();
          engine = context.createOscillator();
          engineGain = context.createGain();
          engineGain.gain.value = 0;
          engine.connect(engineGain).connect(output);
          engine.start();
        }
        if (context.state !== 'running') context.resume().catch(() => {});
      } catch { /* Audio is optional on devices that restrict it. */ }
    },
    setVolumes(effects, music) {
      volume = effects;
      musicVolume = music;
      if (!volume) stopAnnouncement();
      if (output) output.gain.setTargetAtTime(foreground ? volume : 0, context.currentTime, 0.035);
      soundtrack?.setVolume(musicVolume);
    },
    selectMusic(next) {
      if (scene === next) return;
      scene = next;
      soundtrack?.select(scene);
    },
    accent(name) { soundtrack?.accent(name); },
    setForeground(value) {
      if (foreground === value) return;
      foreground = value;
      if (!foreground) {
        stopAnnouncement();
        poweredSince = null;
        propulsion?.gain.setTargetAtTime(0, context.currentTime, 0.04);
        engineGain?.gain.setTargetAtTime(0, context.currentTime, 0.04);
      }
      if (output) output.gain.setTargetAtTime(value ? volume : 0, context.currentTime, 0.035);
      soundtrack?.setForeground(value);
      if (value) context?.resume().catch(() => {});
    },
    dispose() {
      stopAnnouncement();
      if (!context) return;
      if (soundtrack) context.removeEventListener('statechange', soundtrack.sync);
      soundtrack?.dispose();
      context.close().catch(() => {});
    },
    announce(message) {
      if (!foreground || !volume || !window.SpeechSynthesisUtterance) return;
      const voice = window.speechSynthesis?.getVoices().find(item => item.localService && /^en\b/i.test(item.lang));
      if (!voice) return;
      stopAnnouncement();
      const speech = new window.SpeechSynthesisUtterance(message);
      Object.assign(speech, { voice, volume: volume * 0.8, rate: 0.94, pitch: 0.85 });
      const clear = () => { if (announcement === speech) announcement = null; };
      speech.onend = speech.onerror = clear;
      announcement = speech;
      window.speechSynthesis.speak(speech);
    },
    stopAnnouncement,
    ignite(pack) {
      const prototype = pack.shape === 'classic';
      tone(prototype ? 75 : pack.pitch * 0.71, prototype ? 260 : pack.pitch * 2.16, 0.24, 0.12, pack.wave);
      if (!prototype) tone(pack.pitch * 3.6, pack.pitch * 1.45, 0.18, 0.055, 'sine', 0.05);
    },
    thrust(active, vehicle, pack) {
      if (!propulsion) return;
      active = active && foreground;
      const customized = !vehicle && pack?.shape !== 'classic' && pack;
      const now = context.currentTime;
      if (active && !vehicle) poweredSince ??= now;
      else if (poweredSince !== null) {
        if (!vehicle && now - poweredSince > 0.20 && now - lastShutdown > 0.38) {
          tone(177, 54, 0.15, 0.069, 'triangle');
          lastShutdown = now;
        }
        poweredSince = null;
      }
      if (customized && active && engine) {
        if (engine.type !== pack.wave) engine.type = pack.wave;
        engine.frequency.setTargetAtTime(pack.pitch, now, 0.08);
      }
      engineGain?.gain.setTargetAtTime(customized && active ? 0.019 : 0, now, 0.062);
      const bike = vehicle === 'velocity';
      const titan = vehicle === 'titan';
      const dragon = vehicle === 'dragon';
      const alien = vehicle === 'alien';
      const suit = vehicle === 'gravity-suit';
      const aero = vehicle === 'aero-armor';
      if (vehicle === 'robo-rex' || vehicle === 'wrecking-pod') {
        propulsion.gain.setTargetAtTime(0, context.currentTime, 0.075);
        return;
      }
      filter.frequency.setTargetAtTime(bike ? (active ? 1460 : 940) : titan ? 480 : dragon ? 340 : alien ? 270 : suit ? 360 : aero ? 1040 : pack?.cutoff ?? 610, now, 0.12);
      const level = active ? (bike ? 0.22 : titan ? 0.29 : dragon ? 0.073 : alien ? 0.09 : suit ? 0.048 : aero ? 0.13 : 0.17) : (bike || alien) ? 0.055 : 0;
      propulsion.gain.setTargetAtTime(level, context.currentTime, 0.075);
    },
    play(event, combo = 0) {
      if (event === 'ui-select') {
        tone(660, 485, 0.06, 0.042, 'sine');
      } else if (event === 'purchase' || event === 'unlock') {
        tone(523, 659, 0.12, 0.085, 'triangle');
        tone(784, 1047, 0.16, 0.068, 'sine', 0.08);
      } else if (event === 'footstep') {
        tone(82, 37, 0.059, 0.058, 'triangle');
      } else if (event === 'panel-arc') {
        tone(286, 92, 0.14, 0.056, 'sawtooth');
        tone(753, 291, 0.075, 0.037, 'triangle', 0.024);
      } else if (event === 'laser-live') {
        tone(923, 486, 0.20, 0.064, 'triangle');
      } else if (event === 'door-move') {
        tone(145, 52, 0.27, 0.084, 'triangle');
        tone(69, 32, 0.12, 0.077, 'sine', 0.16);
      } else if (event === 'opening-project' || event === 'opening-activation') {
        const notes = event === 'opening-project' ? [73, 110, 146, 220] : [146, 196, 246, 293];
        notes.forEach((pitch, index) => tone(pitch, pitch * 1.04, 0.75, 0.075, 'sine', index * 0.16));
      } else if (event === 'opening-lockdown') {
        [0, 0.48, 0.96].forEach(delay => tone(290, 455, 0.28, 0.09, 'triangle', delay));
      } else if (event === 'breach') {
        tone(150, 33, 0.37, 0.17, 'sawtooth');
        [420, 630, 915, 1085].forEach((pitch, index) => tone(pitch, pitch * 0.31, 0.19, 0.055, 'triangle', index * 0.044));
      } else if (event === 'steam-impact') {
        tone(1250, 185, 0.41, 0.10, 'sawtooth');
        tone(178, 83, 0.34, 0.08, 'sine', 0.035);
      } else if (event === 'drone-impact') {
        [0, 0.059, 0.136].forEach((delay, index) => tone(440 - 95 * index, 89, 0.15, 0.11, 'triangle', delay));
      } else if (event === 'record-finish') {
        [392, 494, 587, 784].forEach((pitch, index) => tone(pitch, pitch * 1.03, 0.40, 0.073, 'triangle', index * 0.094));
      } else if (event === 'escape-ready') {
        tone(110, 164, 0.35, 0.12, 'triangle');
        tone(330, 490, 0.24, 0.08, 'sine', 0.11);
        tone(490, 660, 0.33, 0.09, 'triangle', 0.24);
      } else if (event === 'escape-hit') {
        const pitch = 440 * 2 ** (Math.min(9, combo) / 12);
        tone(pitch, pitch * 1.52, 0.18, 0.12, 'sine');
        tone(pitch * 2, pitch * 2.03, 0.20, 0.068, 'triangle', 0.045);
      } else if (event === 'escape-miss') {
        tone(248, 146, 0.16, 0.095, 'triangle');
      } else if (event === 'escape-perfect' || event === 'escape-complete') {
        const notes = event === 'escape-perfect' ? [392, 494, 587, 784, 988] : [330, 440, 587];
        notes.forEach((pitch, index) => tone(pitch, pitch, 0.24, 0.08, 'triangle', index * 0.10));
      } else if (event === 'discovery' || event === 'research-file') {
        [392, 587, 784].forEach((frequency, index) => tone(frequency, frequency * 1.03, 0.23, 0.065, 'sine', index * 0.075));
      } else if (event === 'cache') {
        tone(650, 1500, 0.16, 0.11, 'triangle');
        tone(875, 1750, 0.19, 0.08, 'sine', 0.08);
      } else if (event === 'gadget') {
        tone(340, 1060, 0.16, 0.12, 'triangle');
        tone(1150, 740, 0.19, 0.08, 'sine', 0.04);
      } else if (event === 'close-call') {
        tone(315, 530, 0.12, 0.065, 'triangle');
        tone(580, 650, 0.11, 0.038, 'sine', 0.065);
      } else if (event === 'coin') {
        tone(700, 1050, 0.09, 0.12, 'triangle');
        tone(1280, 1430, 0.12, 0.06, 'sine', 0.04);
      } else if (event === 'crash') {
        tone(155, 38, 0.38, 0.23, 'sawtooth');
        tone(580, 55, 0.19, 0.1, 'triangle');
      } else if (event === 'freeze') {
        tone(880, 330, 0.34, 0.13, 'triangle');
        tone(1390, 510, 0.26, 0.10, 'sine', 0.034);
      } else if (event === 'shock') {
        tone(740, 95, 0.20, 0.11, 'triangle');
        tone(160, 46, 0.27, 0.13, 'sawtooth', 0.05);
      } else if (event === 'impact') {
        tone(122, 43, 0.32, 0.21, 'triangle');
        tone(343, 171, 0.13, 0.10, 'square', 0.014);
      } else if (event === 'short') {
        tone(540, 135, 0.29, 0.16, 'sawtooth');
        tone(385, 48, 0.26, 0.11, 'triangle', 0.04);
      } else if (event === 'crush') {
        tone(153, 45, 0.27, 0.19, 'triangle');
        tone(251, 61, 0.18, 0.10, 'square', 0.08);
      } else if (event === 'incoming') {
        tone(440, 545, 0.15, 0.10, 'triangle');
        tone(565, 690, 0.16, 0.10, 'triangle', 0.19);
      } else if (event === 'burst') {
        tone(262, 48, 0.31, 0.16, 'sawtooth');
        tone(698, 180, 0.17, 0.085, 'triangle', 0.026);
      } else if (event === 'warp') {
        tone(473, 72, 0.38, 0.13, 'triangle');
        tone(221, 513, 0.29, 0.085, 'sine', 0.042);
      } else if (event === 'titan-mount') {
        tone(87, 230, 0.21, 0.16, 'sawtooth');
        tone(475, 910, 0.22, 0.085, 'triangle', 0.12);
        tone(175, 86, 0.14, 0.13, 'square', 0.24);
      } else if (event === 'titan-step' || event === 'titan-land') {
        tone(109, 35, 0.12, event === 'titan-land' ? 0.19 : 0.105, 'triangle');
        tone(320, 126, 0.055, 0.042, 'square');
      } else if (event === 'titan-jump') {
        tone(69, 190, 0.25, 0.13, 'sawtooth');
      } else if (event === 'titan-break') {
        tone(418, 145, 0.12, 0.075, 'triangle');
      } else if (event === 'titan-eject') {
        tone(192, 39, 0.31, 0.20, 'sawtooth');
        tone(546, 1220, 0.17, 0.11, 'triangle', 0.055);
      } else if (event === 'velocity-mount') {
        tone(280, 1110, 0.29, 0.12, 'triangle');
        tone(574, 1070, 0.17, 0.09, 'sine', 0.11);
      } else if (event === 'velocity-eject') {
        tone(770, 103, 0.27, 0.18, 'sawtooth');
        tone(520, 1330, 0.15, 0.09, 'triangle', 0.07);
      } else if (event === 'dragon-mount') {
        tone(140, 410, 0.28, 0.13, 'sawtooth');
        tone(720, 580, 0.23, 0.08, 'triangle', 0.115);
      } else if (event === 'dragon-flap') {
        tone(99, 49, 0.17, 0.09, 'triangle');
        tone(280, 125, 0.11, 0.053, 'sawtooth', 0.04);
      } else if (event === 'dragon-eject') {
        tone(290, 45, 0.34, 0.155, 'sawtooth');
        tone(790, 300, 0.15, 0.088, 'triangle', 0.052);
      } else if (event === 'alien-mount') {
        tone(224, 738, 0.34, 0.12, 'sine');
        tone(891, 410, 0.28, 0.073, 'triangle', 0.08);
      } else if (event === 'alien-up' || event === 'alien-down') {
        const rising = event === 'alien-up';
        tone(rising ? 292 : 550, rising ? 655 : 240, 0.14, 0.075, 'sine');
        tone(rising ? 450 : 835, rising ? 920 : 365, 0.12, 0.038, 'triangle', 0.035);
      } else if (event === 'alien-eject') {
        tone(680, 79, 0.36, 0.13, 'triangle');
        tone(313, 1058, 0.15, 0.095, 'sine', 0.065);
      } else if (event === 'gravity-suit-mount') {
        tone(165, 520, 0.25, 0.10, 'triangle');
        tone(432, 680, 0.21, 0.071, 'sine', 0.087);
      } else if (event === 'gravity-suit-up' || event === 'gravity-suit-down') {
        const up = event === 'gravity-suit-up';
        tone(up ? 104 : 380, up ? 500 : 93, 0.23, 0.13, 'triangle');
        tone(up ? 286 : 695, up ? 861 : 182, 0.26, 0.057, 'sine', 0.044);
      } else if (event === 'suit-contact') {
        tone(150, 51, 0.15, 0.12, 'triangle');
        tone(740, 529, 0.11, 0.047, 'sine', 0.022);
      } else if (event === 'gravity-suit-eject') {
        tone(424, 54, 0.31, 0.15, 'triangle');
        tone(825, 359, 0.15, 0.078, 'square', 0.047);
      } else if (event === 'robo-rex-mount') {
        tone(105, 310, 0.33, 0.13, 'triangle');
        tone(441, 82, 0.29, 0.094, 'sawtooth', 0.082);
      } else if (event === 'robo-rex-step' || event === 'robo-rex-land') {
        const land = event === 'robo-rex-land';
        tone(land ? 110 : 80, 34, land ? 0.23 : 0.12, land ? 0.20 : 0.09, 'triangle');
        tone(land ? 310 : 192, 94, 0.075, 0.048, 'square', 0.031);
      } else if (event === 'robo-rex-jump') {
        tone(98, 262, 0.19, 0.102, 'triangle');
      } else if (event === 'robo-rex-eject') {
        tone(260, 50, 0.29, 0.17, 'sawtooth');
        tone(455, 931, 0.17, 0.079, 'triangle', 0.057);
      } else if (event === 'aero-armor-mount') {
        tone(188, 364, 0.23, 0.10, 'triangle');
        tone(435, 965, 0.19, 0.085, 'sine', 0.102);
      } else if (event === 'aero-armor-eject') {
        tone(327, 102, 0.25, 0.11, 'triangle');
        tone(934, 360, 0.17, 0.071, 'sine', 0.042);
      } else if (event === 'wrecking-pod-mount') {
        tone(214, 412, 0.19, 0.12, 'triangle');
        tone(470, 754, 0.16, 0.079, 'sine', 0.10);
      } else if (event === 'wrecking-pod-jump') {
        tone(145, 378, 0.22, 0.115, 'triangle');
        tone(648, 419, 0.12, 0.042, 'sine', 0.08);
      } else if (event === 'wrecking-pod-land') {
        tone(124, 55, 0.14, 0.10, 'triangle');
      } else if (event === 'wrecking-pod-eject') {
        tone(190, 60, 0.24, 0.14, 'triangle');
        for (const [index, pitch] of [640, 438, 736].entries()) tone(pitch, pitch * 0.53, 0.14, 0.055, 'sine', index * 0.081);
      } else if (event === 'land') {
        tone(100, 42, 0.085, 0.08, 'triangle');
      } else if (event === 'record') {
        [392, 523, 659].forEach((frequency, index) => tone(frequency, frequency, 0.18, 0.10, 'triangle', index * 0.08));
      }
    },
  };
}
