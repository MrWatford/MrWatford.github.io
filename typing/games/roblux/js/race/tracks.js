// Roblux — Volt Circuit track data. points = [x, z, height] control points around a closed loop (driving order).
// pads = boost pads: f = fraction of the lap, lat = sideways offset (m), w = width, len = length.
// trial = time-trial goal times (seconds, 3 laps) for bronze/silver/gold.
// rivalGrip = cornering boldness for Juno, Tobias, Mae, Ravi. Rival cars are the same as yours; only this differs.
// Tuned 2026-12-22 so the field is spread out: about 121/112/105/99 s on Harbor, 131/118/110/103 s on Pine and
// 120/109/102/95 s on Dunes (a first-timer takes ~115–125 s, a careful driver ~95–105 s, a good drifter ~81–88 s).

export const TRACKS = {
  harbor: {
    id: "harbor", name: "Harbor Sprint", theme: "harbor", laps: 3, width: 15, shoulder: 3,
    blurb: "A seaside dash past the harbour, the lighthouse and the market street.",
    points: [[0, 0, 0], [60, -4, 0], [115, 8, 0.5], [150, 45, 1], [150, 95, 1.5], [118, 128, 1], [70, 128, 1], [45, 100, 0.5], [10, 95, 0], [-35, 125, 0.5], [-85, 118, 1], [-112, 78, 1], [-100, 32, 0.5], [-60, 8, 0]],
    pads: [{ f: 0.08, lat: 0, w: 5, len: 7 }, { f: 0.52, lat: 2, w: 5, len: 7 }],
    trial: { gold: 92, silver: 102, bronze: 118 }, rivalGrip: [8.5, 10.8, 11.2, 8.0],
  },
  pine: {
    id: "pine", name: "Pine Ridge Loop", theme: "pine", laps: 3, width: 14, shoulder: 3,
    blurb: "Rolling forest hills, a log bridge over the river and a lookout hairpin.",
    points: [[0, 0, 2], [70, -12, 3], [130, 10, 6], [155, 65, 11], [130, 120, 14], [75, 140, 12], [35, 110, 8], [0, 135, 9], [-55, 150, 12], [-105, 115, 10], [-125, 55, 6], [-95, 5, 3], [-50, -12, 2]],
    pads: [{ f: 0.06, lat: 0, w: 5, len: 7 }, { f: 0.62, lat: -2, w: 5, len: 7 }],
    trial: { gold: 100, silver: 110, bronze: 126 }, rivalGrip: [9.6, 12.2, 13.0, 8.5],
  },
  dunes: {
    id: "dunes", name: "Neon Dunes", theme: "dunes", laps: 3, width: 15, shoulder: 3,
    blurb: "Twilight desert sweepers lit by glowing barriers and starry skies.",
    points: [[0, 0, 0], [90, 0, 1], [150, 30, 3], [165, 90, 2], [125, 135, 0], [60, 120, 1], [30, 160, 3], [-40, 170, 2], [-95, 135, 0], [-110, 70, 2], [-80, 20, 1], [-40, -5, 0]],
    pads: [{ f: 0.1, lat: 0, w: 5, len: 7 }, { f: 0.45, lat: -2, w: 5, len: 7 }, { f: 0.8, lat: 2, w: 5, len: 7 }],
    trial: { gold: 96, silver: 106, bronze: 122 }, rivalGrip: [10.6, 13.3, 14.5, 9.4],
  },
};
export const TRACK_ORDER = ["harbor", "pine", "dunes"];
// Computer racers (names are original; all clearly game characters)
export const RIVALS = [
  { name: "Juno", body: "zephyr", paint: 1 },
  { name: "Tobias", body: "comet", paint: 2 },
  { name: "Mae", body: "rhino", paint: 4 },
  { name: "Ravi", body: "comet", paint: 6 },
];
