const reactions = [
  { type: 'cryo', sound: 'freeze', message: 'Frozen by a cryogenic blast.', duration: 0.87 },
  { type: 'surge', sound: 'shock', message: 'Caught by an electrical floor surge.', duration: 0.76 },
  { type: 'door', sound: 'impact', message: 'Hit by a blast door.', duration: 0.88 },
  { type: 'laser', sound: 'short', message: 'Caught by a security laser.', duration: 0.93 },
  { type: 'press', sound: 'crush', message: 'Caught in a freight press.', duration: 0.78 },
  { type: 'interceptor', sound: 'burst', message: 'Hit by a training interceptor.', duration: 0.91 },
  { type: 'anomaly', sound: 'warp', message: 'Jetpack failed in a gravity anomaly.', duration: 0.95 },
  { type: 'drone', sound: 'drone-impact', message: 'Collided with a security drone.', duration: 0.82 },
  { type: 'steam', sound: 'steam-impact', message: 'Caught in a steam burst.', duration: 0.92 },
];
const zapper = { type: 'zapper', sound: 'crash', message: 'Hit by an energy zapper.', duration: 0.86 };

export function crashReaction(hazard) {
  return hazard && (reactions.find(reaction => hazard[reaction.type]) ?? zapper);
}
