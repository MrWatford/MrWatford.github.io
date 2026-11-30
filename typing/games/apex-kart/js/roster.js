// Apex Kart Racing — drivers and vehicles (data only). Add a driver or vehicle by adding an entry here.
// Character differences are cosmetic; vehicle classes (config.js CLASSES) change handling a little.

// hair styles available in kart-model.js: spiky, swept, ponytail, bob, curly, mohawk, helmet, robot, hood
export const DRIVERS = [
  { id: "watford", name: "Mr. Watford", title: "The Teacher", skin: "#f3cfa8", eyes: "#2f7be0", hair: "swept", hairColor: "#f1cf63", brow: "#c9a040",
    suit: "#1f5fd8", suit2: "#ffffff", accent: "#ffc23a", band: "#1440a8", goggles: true, number: 1, kart: "classic", paint: ["#1f6bff", "#ffffff", "#ffc23a"], unlocked: true,
    bio: "Blonde hair, blue eyes, and a blue racing jacket. Always ready with a lesson about racing lines." },
  { id: "axel", name: "Axel Blaze", title: "Speed Specialist", skin: "#efc39a", eyes: "#3a2a1a", hair: "spiky", hairColor: "#5a3418", brow: "#3a2210",
    suit: "#d81f26", suit2: "#ffffff", accent: "#ffcf3a", band: "#c01018", headband: true, number: 7, kart: "rocket", paint: ["#e3121c", "#ffffff", "#1b1b1b"], unlocked: true,
    bio: "Fearless and fast. Wears a red headband and never lifts off the gas." },
  { id: "nova", name: "Nova Spark", title: "Tech Specialist", skin: "#f5d2b5", eyes: "#7a3ad8", hair: "ponytail", hairColor: "#a43be8", brow: "#6a2a98",
    suit: "#7b2fd6", suit2: "#2ee6ff", accent: "#2ee6ff", band: "#5a1fb0", headband: true, number: 11, kart: "neon", paint: ["#8a2be2", "#22e0ff", "#141020"], unlocked: true,
    bio: "Builds her own gadgets and tunes her kart with a tablet between races." },
  { id: "rex", name: "Rex Boulder", title: "Off-road Champ", skin: "#c98f62", eyes: "#3a2a1a", hair: "helmet", hairColor: "#ffb020", brow: "#2a1a10",
    suit: "#e08a12", suit2: "#3a2a16", accent: "#ffd23a", band: "#000", number: 4, kart: "sandstorm", paint: ["#ffb81c", "#2b2b2b", "#e05a12"], unlocked: true,
    bio: "Strong, steady and happiest when the road turns to dirt." },
  { id: "luna", name: "Luna Frost", title: "Precision Driver", skin: "#f6dccb", eyes: "#3ab0e8", hair: "bob", hairColor: "#dfeeff", brow: "#9ab4cc",
    suit: "#3ab6e8", suit2: "#ffffff", accent: "#bff0ff", band: "#1a7fb0", number: 9, kart: "frostbite", paint: ["#7fd8ff", "#ffffff", "#1a5a9a"], unlocked: true,
    bio: "Calm as ice. Never misses an apex." },
  { id: "dash", name: "Dash Sterling", title: "Pro Racer", skin: "#f0c9a2", eyes: "#2a5a9a", hair: "helmet", hairColor: "#1d3f9e", brow: "#3a2a10",
    suit: "#1d3f9e", suit2: "#ffcc22", accent: "#ffcc22", band: "#000", number: 22, kart: "champion", paint: ["#1d3f9e", "#ffcc22", "#ffffff"], unlocked: true,
    bio: "A polished motorsport professional with a helmet full of trophies." },
  { id: "jack", name: "Jungle Jack", title: "Explorer", skin: "#d9a273", eyes: "#2a5a2a", hair: "curly", hairColor: "#3a2414", brow: "#2a1a0a",
    suit: "#2f8a3a", suit2: "#d8c48a", accent: "#ffd23a", band: "#6a4a20", goggles: true, number: 15, kart: "viper", paint: ["#2fa84a", "#d8c48a", "#1a1a1a"], unlocked: true,
    bio: "Map in one hand, steering wheel in the other." },
  { id: "crest", name: "Captain Crest", title: "Nautical Adventurer", skin: "#eac09a", eyes: "#1a4a7a", hair: "swept", hairColor: "#ffffff", brow: "#cccccc",
    suit: "#14306a", suit2: "#ffffff", accent: "#d82a2a", band: "#14306a", number: 3, kart: "ocean", paint: ["#14306a", "#ffffff", "#d82a2a"], unlocked: true,
    bio: "Sails the seven seas and races on the weekends." },
  { id: "bolt", name: "Bolt", title: "Racing Robot", skin: "#c8d2de", eyes: "#38e8ff", hair: "robot", hairColor: "#9aa8b8", brow: "#38e8ff",
    suit: "#8a98aa", suit2: "#38e8ff", accent: "#38e8ff", band: "#000", number: 0, kart: "volt", paint: ["#b8c4d2", "#38e8ff", "#2a3240"], unlocked: true,
    bio: "A friendly robot who computes the perfect line, then waves at the crowd." },
  { id: "ember", name: "Ember", title: "Volcano Racer", skin: "#f1c6a0", eyes: "#e05a12", hair: "mohawk", hairColor: "#ff5a1a", brow: "#a8300a",
    suit: "#2a1a1a", suit2: "#ff5a1a", accent: "#ffb020", band: "#ff5a1a", number: 13, kart: "inferno", paint: ["#2a1616", "#ff5a1a", "#ffb020"], unlocked: true,
    bio: "Born near a volcano. Her drifts throw sparks like lava." },
  { id: "professor", name: "Professor Apex", title: "Inventor", skin: "#efc8a8", eyes: "#2a3a2a", hair: "curly", hairColor: "#e8e8e8", brow: "#bbbbbb",
    suit: "#6a4a2a", suit2: "#f0e6d0", accent: "#ffcc22", band: "#000", number: 42, kart: "solar", paint: ["#e8a01c", "#6a4a2a", "#ffffff"], unlocked: true,
    bio: "Invented half the parts in the Apex Garage, including the coffee machine." },
  { id: "phantom", name: "The Phantom", title: "Mystery Rival", skin: "#2a2a34", eyes: "#b84cff", hair: "hood", hairColor: "#141418", brow: "#b84cff",
    suit: "#141418", suit2: "#b84cff", accent: "#b84cff", band: "#000", number: 99, kart: "midnight", paint: ["#121216", "#b84cff", "#3a3a48"], unlocked: false,
    bio: "Nobody knows who drives the black kart. Beat the championship to find out." },
];

// The 16 vehicles. Each has its own body shape (built in kart-model.js BODIES) and a class (config.js CLASSES)
// that changes handling a little. paint = [main colour, second colour, trim colour] for that vehicle's own look.
export const VEHICLES = [
  { id: "classic", name: "Apex Classic", body: "classic", cls: "classic", paint: ["#1f6bff", "#ffffff", "#ffc23a"], desc: "The all-round kart. Open wheels, rear wing, easy to drive." },
  { id: "lightning", name: "Blue Lightning", body: "speedster", cls: "speedster", paint: ["#1d3f9e", "#ffcc22", "#ffffff"], desc: "Low arrow nose and a big front wing. Fastest on long straights." },
  { id: "trailbreaker", name: "Trailbreaker", body: "offroad", cls: "offroad", paint: ["#ffb81c", "#2b2b2b", "#e05a12"], desc: "Roll cage and chunky tires. Grips well and shrugs off grass." },
  { id: "titan", name: "Titan XL", body: "heavy", cls: "heavy", paint: ["#14306a", "#ffffff", "#d82a2a"], desc: "Covered wheels and a heavy body. Wins every shoving match." },
  { id: "inferno", name: "Inferno GT", body: "inferno", cls: "speedster", paint: ["#d4140c", "#ff7a12", "#ffd23a"], desc: "A sharp wedge with flames down both sides. Loves long straights." },
  { id: "thunderbug", name: "Thunderbug", body: "thunderbug", cls: "heavy", paint: ["#ffcc00", "#1a1a1a", "#36d6ff"], desc: "A round beetle with bug-eye lamps. Small, tough and hard to push around." },
  { id: "frostbite", name: "Frostbite", body: "frostbite", cls: "classic", paint: ["#a8e6ff", "#2a6fd4", "#ffffff"], desc: "Carved from ice crystals. Smooth and steady through every corner." },
  { id: "sandstorm", name: "Sandstorm", body: "sandstorm", cls: "offroad", paint: ["#d9a54a", "#5a3a1c", "#ff6a1a"], desc: "A tall desert rally buggy with a light bar and a spare tire. Dirt is no problem." },
  { id: "neon", name: "Neon Phantom", body: "neon", cls: "experimental", paint: ["#1c1230", "#ff2bd6", "#2ee6ff"], desc: "A dark blade outlined in neon light. Quick to turn and quick to boost." },
  { id: "rocket", name: "Rocket Sprint", body: "rocket", cls: "speedster", paint: ["#f2f2f2", "#e3121c", "#1b2a4a"], desc: "A rocket on wheels with two side boosters. Built for top speed." },
  { id: "ocean", name: "Ocean Runner", body: "ocean", cls: "heavy", paint: ["#0a6fb8", "#ffffff", "#ff7a1a"], desc: "A speed-boat hull on wheels with a windscreen and outboard motor. Heavy and steady." },
  { id: "viper", name: "Jungle Viper", body: "viper", cls: "classic", paint: ["#2fa84a", "#c8ff3a", "#1a1a1a"], desc: "A long, low snake with a cobra hood. Slithers through tight turns." },
  { id: "volt", name: "Volt X", body: "volt", cls: "experimental", paint: ["#e8eef6", "#2a3240", "#ffe11a"], desc: "Glowing batteries and lightning-bolt fins. Charges up big boosts." },
  { id: "midnight", name: "Midnight Racer", body: "midnight", cls: "speedster", paint: ["#15171f", "#5865ff", "#c8ced8"], desc: "A sleek dark coupe with a glass windscreen. Fast and smooth, day or night." },
  { id: "solar", name: "Solar Falcon", body: "solar", cls: "experimental", paint: ["#ff9a1a", "#ffffff", "#2a4ab8"], desc: "A falcon with solar-panel wings and tail feathers. Light and nimble." },
  { id: "champion", name: "Apex Championship Edition", body: "champion", cls: "classic", paint: ["#b0101c", "#ffffff", "#ffc83a"], desc: "The flagship kart with gold trim and a triple rear wing. Great at everything." },
];
export const driverById = (id) => DRIVERS.find((d) => d.id === id) || DRIVERS[0];
export const vehicleFor = (kartId) => VEHICLES.find((v) => v.id === kartId || v.body === kartId) || VEHICLES[0];
