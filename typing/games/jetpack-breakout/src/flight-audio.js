import { doorOpening, floorSurge, laserPhase } from './hazards.js';

const sceneMusic = {
  title: 'menu', hangar: 'menu', settings: 'menu', profile: 'menu', workshop: 'menu', locker: 'menu',
  gadgets: 'menu', files: 'menu', daily: 'menu', 'save-data': 'menu', opening: 'opening',
  'escape-ready': 'escape', escaping: 'escape', results: 'results',
};

const securityLines = {
  '04': 'Security breach in Sector Four.',
  '06': 'Initiating facility lockdown.',
  '08': 'Project Overdrive remains uncontained.',
};

export function createFlightAudio(audio, caption) {
  let classifiedUntil = 0, nextStep = 0, nextBroadcast = 0, captionUntil = 0;
  const calls = new Set();
  let gateSounds = new WeakMap();

  function clearCaption() {
    caption.hidden = true;
    audio.stopAnnouncement();
  }

  function call(id, message, time) {
    if (time < nextBroadcast || calls.has(id)) return;
    calls.add(id);
    nextBroadcast = time + 13;
    captionUntil = time + Math.max(3.3, message.length / 16 + 0.75);
    caption.textContent = message;
    caption.hidden = false;
    audio.announce(message);
  }

  function updateMusic(run) {
    audio.selectMusic(run.time < classifiedUntil ? 'classified' : run.vehicle ? 'vehicle' : run.distance >= 1550 ? 'pursuit' : 'flight');
  }

  function updateHazardSounds(run) {
    for (const gate of run.gates) {
      if (gate.x < run.x - 2 || gate.x > run.x + 17 || gate.deflected) continue;
      let cue;
      if (gate.laser && laserPhase(gate, run.time) === 'live') cue = 'laser-live';
      if (gate.surge && floorSurge(gate, run.time).active) cue = 'panel-arc';
      if (gate.door) {
        const { warning, progress } = doorOpening(gate, run.time);
        if (!warning && progress > 0 && progress < 1) cue = 'door-move';
      }
      if (cue && gateSounds.get(gate) !== cue) audio.play(cue);
      gateSounds.set(gate, cue);
    }
  }

  return {
    reset() {
      classifiedUntil = nextStep = nextBroadcast = captionUntil = 0;
      calls.clear();
      gateSounds = new WeakMap();
      clearCaption();
    },
    transition(state, run) {
      if (state === 'playing') updateMusic(run);
      else {
        clearCaption();
        audio.selectMusic(sceneMusic[state] ?? null);
      }
    },
    sector(sector, run) {
      const message = securityLines[sector.id];
      if (message) call(sector.id, message, run.time);
    },
    mount(run) {
      updateMusic(run);
      audio.accent('vehicle');
      call('vehicle', 'Experimental vehicle missing.', run.time);
    },
    discovery(run) {
      classifiedUntil = run.time + 5.8;
      updateMusic(run);
      call('discovery', 'Containment systems compromised.', run.time);
    },
    update(run) {
      if (!caption.hidden && run.time >= captionUntil) clearCaption();
      updateMusic(run);
      updateHazardSounds(run);
      if (!run.vehicle && run.grounded && run.time >= nextStep) {
        audio.play('footstep');
        nextStep = run.time + 0.32;
      }
    },
  };
}
