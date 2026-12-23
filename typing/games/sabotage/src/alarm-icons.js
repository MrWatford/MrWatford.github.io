// Line pictures for the alarms, drawn in a 40 by 40 box. Used by the alert box, the menus and the repair stands.
export const ALARM_PATH = {
  blackout: 'M21 4 9 22h9l-3 14 14-19h-9z', air: 'M4 14h20a5 5 0 1 0-5-5M4 21h27a5 5 0 1 1-5 5M4 28h12a4 4 0 1 1-4 4', cold: 'M20 4v32M6 12l28 16M6 28 34 12M15 6l5 4 5-4M15 34l5-4 5 4',
  comms: 'M20 18v18M13 36h14M12 10a11 11 0 0 0 0 16M28 10a11 11 0 0 1 0 16M5 5l30 30', lockdown: 'M9 18h22v17H9zM13 18v-5a7 7 0 0 1 14 0v5M20 25v4', flood: 'M4 13q4-5 8 0t8 0 8 0 8 0M4 22q4-5 8 0t8 0 8 0 8 0M4 31q4-5 8 0t8 0 8 0 8 0',
  engine: 'M27 20a7 7 0 1 1-14 0 7 7 0 0 1 14 0zM20 4v6M20 30v6M4 20h6M30 20h6M9 9l4 4M27 27l4 4M31 9l-4 4M13 27l-4 4', gravity: 'M20 25V5M12 13l8-8 8 8M6 31h28M12 36h16', falsealarm: 'M20 5 36 34H4zM16 18a4 4 0 1 1 5 4l-1 3M20 29v.1',
  cameras: 'M5 12h20v16H5zM25 18l10-6v16l-10-6M4 35 36 5', navigation: 'M35 20a15 15 0 1 1-30 0 15 15 0 0 1 30 0zM27 13l-4 10-10 4 4-10z', drones: 'M6 9h28M12 14h16v12H12zM3 8h8M29 8h8M15 26l-3 8M25 26l3 8M20 20v.1',
  shutdown: 'M20 5v14M12 10a13 13 0 1 0 16 0', medical: 'M4 21h8l4-11 7 20 4-9h9', evac: 'M20 4c6 5 7 12 5 20H15C13 16 14 9 20 4zM15 19l-6 7 6-1M25 19l6 7-6-1M17 29v6M23 29v6'
};
export const ALARM_COLOR = { gravity: '#6ef0dc', cameras: '#c3d0e2', navigation: '#b39cff', drones: '#ffb648', shutdown: '#8fb0ff', medical: '#ff8ab4', evac: '#ffd23c' };
