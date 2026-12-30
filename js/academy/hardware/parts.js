/* Watford PC Building Lab — the parts shelf.
   Every brand, model, and price here is MADE UP for class. The standards (DDR4/DDR5, ATX, SATA, M.2, 8-pin) are real.
   The numbers are what build.js uses to decide what fits, so nothing about a "right answer" is typed in by hand.
   lengths are millimeters, power is watts, prices are pretend classroom dollars. perf is a simple 1–10 classroom score. */
(function () {
  "use strict";
  var PB = window.PB = window.PB || {};
  var list = [
    /* cases */
    { id: "case-mini", type: "case", name: "Acorn Mini", price: 55, forms: ["Mini-ITX"], gpuMax: 220, coolerMax: 70, fans: 1, fanMax: 1, bays: 1 },
    { id: "case-mid", type: "case", name: "Maple Micro", price: 60, forms: ["Micro-ATX", "Mini-ITX"], gpuMax: 300, coolerMax: 155, fans: 1, fanMax: 2, bays: 2 },
    { id: "case-tower", type: "case", name: "Oak Tower", price: 95, forms: ["ATX", "Micro-ATX", "Mini-ITX"], gpuMax: 360, coolerMax: 170, fans: 2, fanMax: 3, bays: 2 },
    { id: "case-air", type: "case", name: "Cedar Airflow", price: 130, forms: ["ATX", "Micro-ATX", "Mini-ITX"], gpuMax: 380, coolerMax: 175, fans: 3, fanMax: 3, bays: 2 },
    /* motherboards */
    { id: "mb-h1", type: "board", name: "Harbor H1 Micro", price: 70, form: "Micro-ATX", socket: "W1", chipset: "H1", series: [1], ram: "DDR4", slots: 2, m2: 1, sata: 4, wifi: false },
    { id: "mb-b1", type: "board", name: "Harbor B1", price: 110, form: "ATX", socket: "W1", chipset: "B1", series: [1, 2], ram: "DDR4", slots: 4, m2: 2, sata: 4, wifi: true },
    { id: "mb-i2", type: "board", name: "Summit I2 Mini", price: 150, form: "Mini-ITX", socket: "W2", chipset: "B2", series: [3], ram: "DDR5", slots: 2, m2: 1, sata: 2, wifi: true },
    { id: "mb-b2", type: "board", name: "Summit B2 Micro", price: 130, form: "Micro-ATX", socket: "W2", chipset: "B2", series: [3], ram: "DDR5", slots: 2, m2: 2, sata: 4, wifi: true },
    { id: "mb-x2", type: "board", name: "Summit X2", price: 210, form: "ATX", socket: "W2", chipset: "X2", series: [3], ram: "DDR5", slots: 4, m2: 2, sata: 4, wifi: true },
    /* processors */
    { id: "cpu-1100", type: "cpu", name: "Sparrow 1100", price: 80, socket: "W1", series: 1, cores: 4, watts: 45, perf: 3, igpu: 2 },
    { id: "cpu-1400", type: "cpu", name: "Robin 1400", price: 130, socket: "W1", series: 1, cores: 6, watts: 65, perf: 5, igpu: 2 },
    { id: "cpu-2400", type: "cpu", name: "Robin 2400F", price: 120, socket: "W1", series: 2, cores: 6, watts: 65, perf: 6, igpu: 0 },
    { id: "cpu-3400", type: "cpu", name: "Hawk 3400", price: 190, socket: "W2", series: 3, cores: 6, watts: 65, perf: 7, igpu: 3 },
    { id: "cpu-3700", type: "cpu", name: "Hawk 3700", price: 290, socket: "W2", series: 3, cores: 8, watts: 105, perf: 8, igpu: 3 },
    { id: "cpu-3900", type: "cpu", name: "Eagle 3900", price: 450, socket: "W2", series: 3, cores: 16, watts: 170, perf: 10, igpu: 3 },
    /* coolers */
    { id: "cool-slim", type: "cooler", name: "Breeze Low", price: 20, max: 65, height: 55, look: "low" },
    { id: "cool-tower", type: "cooler", name: "Breeze Tower", price: 40, max: 130, height: 150, look: "tower" },
    { id: "cool-dual", type: "cooler", name: "Breeze Dual", price: 80, max: 200, height: 165, look: "dual" },
    /* memory kits */
    { id: "ram4-8", type: "ram", name: "Swift DDR4 8 GB", price: 22, ram: "DDR4", sticks: 1, gb: 8 },
    { id: "ram4-16", type: "ram", name: "Swift DDR4 16 GB", price: 40, ram: "DDR4", sticks: 2, gb: 16 },
    { id: "ram4-32", type: "ram", name: "Swift DDR4 32 GB", price: 70, ram: "DDR4", sticks: 2, gb: 32 },
    { id: "ram5-16", type: "ram", name: "Swift DDR5 16 GB", price: 60, ram: "DDR5", sticks: 2, gb: 16 },
    { id: "ram5-32", type: "ram", name: "Swift DDR5 32 GB", price: 105, ram: "DDR5", sticks: 2, gb: 32 },
    { id: "ram5-64", type: "ram", name: "Swift DDR5 64 GB", price: 200, ram: "DDR5", sticks: 2, gb: 64 },
    /* storage */
    { id: "hdd-1", type: "storage", name: "Vault HDD 1 TB", price: 40, bus: "SATA", kind: "HDD", gb: 1000, speed: 1 },
    { id: "hdd-4", type: "storage", name: "Vault HDD 4 TB", price: 85, bus: "SATA", kind: "HDD", gb: 4000, speed: 1 },
    { id: "ssd-500", type: "storage", name: "Dash SATA SSD 500 GB", price: 38, bus: "SATA", kind: "SSD", gb: 500, speed: 3 },
    { id: "ssd-1", type: "storage", name: "Dash SATA SSD 1 TB", price: 65, bus: "SATA", kind: "SSD", gb: 1000, speed: 3 },
    { id: "nv-500", type: "storage", name: "Bolt NVMe 500 GB", price: 45, bus: "M.2", kind: "SSD", gb: 500, speed: 5 },
    { id: "nv-1", type: "storage", name: "Bolt NVMe 1 TB", price: 75, bus: "M.2", kind: "SSD", gb: 1000, speed: 5 },
    { id: "nv-2", type: "storage", name: "Bolt NVMe 2 TB", price: 135, bus: "M.2", kind: "SSD", gb: 2000, speed: 5 },
    /* graphics cards */
    { id: "gpu-100", type: "gpu", name: "Comet 100", price: 130, len: 170, watts: 75, pins: 0, perf: 4 },
    { id: "gpu-300", type: "gpu", name: "Comet 300", price: 260, len: 240, watts: 160, pins: 1, perf: 6 },
    { id: "gpu-500", type: "gpu", name: "Nova 500", price: 430, len: 300, watts: 220, pins: 2, perf: 8 },
    { id: "gpu-900", type: "gpu", name: "Nova 900", price: 850, len: 345, watts: 320, pins: 3, perf: 10 },
    /* power supplies */
    { id: "psu-300", type: "psu", name: "Steady 300", price: 32, watts: 300, pcie: 0 },
    { id: "psu-450", type: "psu", name: "Steady 450", price: 45, watts: 450, pcie: 1 },
    { id: "psu-650", type: "psu", name: "Steady 650", price: 75, watts: 650, pcie: 2 },
    { id: "psu-850", type: "psu", name: "Steady 850", price: 115, watts: 850, pcie: 4 },
    /* extra fan */
    { id: "fan-120", type: "fan", name: "Drift Case Fan", price: 10 }
  ];
  PB.parts = {}; list.forEach(function (p) { PB.parts[p.id] = p; });
  PB.list = list;
  PB.TYPES = [["case", "Cases"], ["board", "Motherboards"], ["cpu", "Processors"], ["cooler", "CPU coolers"], ["ram", "Memory"], ["storage", "Storage"], ["gpu", "Graphics cards"], ["psu", "Power supplies"], ["fan", "Case fans"]];
  PB.size = function (gb) { return gb >= 1000 ? gb / 1000 + " TB" : gb + " GB"; };
  /* the short facts shown on each shelf card: [label, value] */
  PB.facts = function (p) {
    switch (p.type) {
      case "case": return [["Fits", p.forms.join(", ")], ["Longest graphics card", p.gpuMax + " mm"], ["Tallest cooler", p.coolerMax + " mm"], ["Fans", p.fans + " included, room for " + p.fanMax]];
      case "board": return [["Size", p.form], ["Socket", p.socket], ["Chipset", p.chipset + " (runs series " + p.series.join(" and ") + ")"], ["Memory", p.ram + ", " + p.slots + " slots"], ["Storage", p.m2 + " M.2, " + p.sata + " SATA"], ["Wi-Fi", p.wifi ? "Yes" : "No"]];
      case "cpu": return [["Socket", p.socket + ", series " + p.series], ["Cores", p.cores], ["Speed score", p.perf + " of 10"], ["Heat", p.watts + " W"], ["Built-in graphics", p.igpu ? "Yes" : "No"]];
      case "cooler": return [["Cools up to", p.max + " W"], ["Height", p.height + " mm"]];
      case "ram": return [["Type", p.ram], ["Size", p.gb + " GB (" + p.sticks + (p.sticks > 1 ? " sticks)" : " stick)")]];
      case "storage": return [["Holds", PB.size(p.gb)], ["Kind", p.kind === "HDD" ? "Hard drive" : "Solid state"], ["Connects by", p.bus], ["Speed", p.speed === 1 ? "Slow" : p.speed === 3 ? "Fast" : "Very fast"]];
      case "gpu": return [["Graphics score", p.perf + " of 10"], ["Length", p.len + " mm"], ["Power", p.watts + " W"], ["8-pin plugs needed", p.pins]];
      case "psu": return [["Power", p.watts + " W"], ["Graphics plugs", p.pcie]];
      default: return [["Job", "Moves cool air through the case"]];
    }
  };
})();
