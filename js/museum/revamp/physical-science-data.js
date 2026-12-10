/* Physical Science Laboratory wing data: the Physics Playground rooms, the
   lab-log pages (real photos + facts), the photo gallery, and the extra
   photos and sources this wing uses.
   Facts are written in our own words from the listed sources (checked December 9, 2026).
   The activity itself is in js/museum/revamp/physical-science-playground.js. */
(function () {
  "use strict";
  const P = window.MUSEUM_PHOTOS = window.MUSEUM_PHOTOS || {};
  const S = window.MUSEUM_SOURCES = window.MUSEUM_SOURCES || {};

  /* ---- new photos (all real photographs from Wikimedia Commons) ---- */
  const photos = {
    "phys-bouncing-ball": ["Bouncing ball, strobe photo", "A basketball photographed many times in one picture by a flashing strobe light, making two arcs as it bounces lower each time", "MichaelMaggs, edit by Richard Bartz", "https://commons.wikimedia.org/wiki/File:Bouncing_ball_strobe_edit.jpg", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0"],
    "phys-tire-tread": ["Tire tread", "Close-up of the grooved rubber tread of a car tire", "Paul Heaberlin", "https://commons.wikimedia.org/wiki/File:Tire_Tread_(4045722669).jpg", "CC BY-SA 2.0", "https://creativecommons.org/licenses/by-sa/2.0"],
    "phys-coaster": ["Roller coaster lift hill", "A teal steel roller coaster with a very tall first hill and long swooping drops beside a lake", "ThrillZing", "https://commons.wikimedia.org/wiki/File:Mako%27s_teal_hypercoaster_track_and_200-foot_lift_hill_across_the_lake_with_Kraken%27s_loop_at_left,_SeaWorld_Orlando,_March_2021_-_ThrillZing.jpg", "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0"],
    "phys-newtons-cradle": ["Newton's cradle", "A Newton's cradle: five shiny steel balls hanging on strings, with one ball lifted on each end", "Sheila Sund", "https://commons.wikimedia.org/wiki/File:Newton%27s_Cradle_(15221366308).jpg", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0"],
    "phys-seesaw": ["Playground seesaw", "A red and silver playground seesaw on springs in a grassy park", "Killarnee", "https://commons.wikimedia.org/wiki/File:Playground_seesaw.jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"],
    "phys-pulley-block": ["Block and tackle", "Two wooden pulley blocks threaded with one blue rope, hanging from a metal arm against the sky", "Ludovic Péron", "https://commons.wikimedia.org/wiki/File:Palans.jpg", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0"],
    "phys-foucault": ["Foucault pendulum", "A brass pendulum bob swinging over a compass-rose floor ringed with small colored pegs in a science museum", "Stephen Rahn", "https://commons.wikimedia.org/wiki/File:Foucault_pendulum_in_Tellus_Science_Museum,_2013.jpg", "CC0 1.0", "https://creativecommons.org/publicdomain/zero/1.0/"],
    "phys-iron-filings": ["Iron filings around a bar magnet", "Thousands of tiny iron filings on paper forming curved lines around a bar magnet labeled S and N", "MikeRun, Vera Wurmsdobler", "https://commons.wikimedia.org/wiki/File:Bar-magnet-iron-filings_max.jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"]
  };
  Object.keys(photos).forEach(function (id) {
    const p = photos[id];
    P[id] = { file: id + ".jpg", name: p[0], alt: p[1], author: p[2], source: p[3], license: p[4], licenseUrl: p[5], changes: p[6] || "resized" };
  });

  /* ---- new sources ---- */
  const sources = {
    "nasa-gravity": ["What Is Gravity?", "NASA Space Place", "https://spaceplace.nasa.gov/what-is-gravity/en/"],
    "nasa-feather": ["The Apollo 15 Hammer-Feather Drop", "NASA Space Science Data Coordinated Archive", "https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo_15_feather_drop.html"],
    "openstax-friction": ["5.1 Friction", "OpenStax College Physics 2e (Rice University)", "https://openstax.org/books/college-physics-2e/pages/5-1-friction"],
    "openstax-pe": ["7.3 Gravitational Potential Energy", "OpenStax College Physics 2e (Rice University)", "https://openstax.org/books/college-physics-2e/pages/7-3-gravitational-potential-energy"],
    "openstax-energy": ["7.6 Conservation of Energy", "OpenStax College Physics 2e (Rice University)", "https://openstax.org/books/college-physics-2e/pages/7-6-conservation-of-energy"],
    "openstax-momentum": ["8.1 Linear Momentum and Force", "OpenStax College Physics 2e (Rice University)", "https://openstax.org/books/college-physics-2e/pages/8-1-linear-momentum-and-force"],
    "openstax-collisions": ["8.5 Inelastic Collisions in One Dimension", "OpenStax College Physics 2e (Rice University)", "https://openstax.org/books/college-physics-2e/pages/8-5-inelastic-collisions-in-one-dimension"],
    "vt-newtons-cradle": ["Newton's Cradle", "Virginia Tech Department of Physics", "https://www.phys.vt.edu/outreach/projects-and-demos/demonstrations-wiki/mechanics/newtons-cradle.html"],
    "openstax-machines": ["9.5 Simple Machines", "OpenStax College Physics 2e (Rice University)", "https://openstax.org/books/college-physics-2e/pages/9-5-simple-machines"],
    "pantheon-foucault": ["Foucault's Pendulum", "Panthéon, Centre des monuments nationaux", "https://www.paris-pantheon.fr/en/discover/foucault-s-pendulum"],
    "openstax-magnets": ["22.1 Magnets", "OpenStax College Physics 2e (Rice University)", "https://openstax.org/books/college-physics-2e/pages/22-1-magnets"],
    "openstax-field-lines": ["22.3 Magnetic Fields and Magnetic Field Lines", "OpenStax College Physics 2e (Rice University)", "https://openstax.org/books/college-physics-2e/pages/22-3-magnetic-fields-and-magnetic-field-lines"]
  };
  Object.keys(sources).forEach(function (id) {
    const s = sources[id];
    S[id] = { title: s[0], publisher: s[1], url: s[2] };
  });

  /* ---- the puzzle rooms (in order) ---- */
  const rooms = [
    { id: "gravity", num: 1, name: "Drop Shaft", idea: "Gravity and falling", color: "#3b6fd1",
      goal: "Get the steel ball AND the feather into the cup before the gate closes.",
      intro: "Gravity pulls everything down. Drag the planks to make a path to the cup, then press Run. Watch the feather!",
      hints: ["The feather floats down slowly because air pushes against it. Look for a way to take the air out of the shaft.",
        "Flip the air pump switch on the wall to pump the air out. Then the feather falls just like the steel ball.",
        "Both things drop down the left side. Put one plank under the drop, tilted down toward the right, and a second one to steer them into the cup."],
      solved: "Without air in the way, the feather fell right beside the steel ball! Gravity pulls on both the same way.",
      photo: "phys-bouncing-ball", logTitle: "Gravity",
      facts: ["Gravity is the pull that draws things toward the center of a planet. It keeps your feet on the ground and makes dropped things fall.",
        "Everything with mass has gravity. More mass means a stronger pull, and the pull gets weaker the farther apart two things are.",
        "On the Moon, Apollo 15 commander David Scott dropped a hammer and a feather at the same moment. There is almost no air on the Moon, so they hit the ground together.",
        "In this strobe photo, a flashing light caught one bouncing ball many times. The balls are closer together near the top of each arc, where it moves slowest."],
      sources: ["nasa-gravity", "nasa-feather"] },
    { id: "friction", num: 2, name: "Slide Test", idea: "Friction on different surfaces", color: "#c0612b",
      goal: "Make the crate stop on the yellow parking pad. Too short or too far won't work.",
      intro: "The crate slides down the ramp and across three floor sections. Drag floor tiles (ice, wood, rubber) into the empty spots to control where it stops.",
      hints: ["Ice is very slippery, so the crate keeps going. Rubber grips hard and stops it fast.",
        "The pad is a long way out. The crate needs slippery floor at first, then grippy floor right before the pad.",
        "Try ice in the first spot, wood in the middle, and rubber in the last spot, and see where it lands."],
      solved: "Parked! Slippery ice let the crate glide, and grippy rubber stopped it. Friction depends on which surfaces touch.",
      photo: "phys-tire-tread", logTitle: "Friction",
      facts: ["Friction is a force that pushes back against sliding whenever two surfaces touch.",
        "How much friction there is depends on the two materials. Rubber sliding on dry concrete has many times more friction than ice sliding on ice.",
        "Getting something to START sliding usually takes more force than keeping it sliding.",
        "Water and oil make surfaces slipperier. Rubber tires grip a wet road less than a dry one."],
      sources: ["openstax-friction"] },
    { id: "energy", num: 3, name: "Coaster Hill", idea: "Potential energy to kinetic energy", color: "#1f9a8a",
      goal: "Launch the ball over the hill and off the ski jump into the basket.",
      intro: "Drag the release clamp up or down the starting slope. Higher means more stored energy. Watch the energy meters swap as it rolls.",
      hints: ["The ball can never climb higher than where it started. Some energy turns into heat and sound along the way.",
        "If it rolls back, start it higher. If it flies past the basket, start it a little lower.",
        "The clamp needs to be a bit higher than the top of the hill, but not all the way at the top."],
      solved: "Swish! The energy stored by height turned into speed, then back into height, then into a perfect jump.",
      photo: "phys-coaster", logTitle: "Energy on a ramp",
      facts: ["Lifting something higher stores energy called gravitational potential energy. As it rolls down, that stored energy turns into kinetic energy, the energy of motion.",
        "When friction is very small, how fast something is going at the bottom of a drop depends on how high it started, not on its mass or the shape of the track.",
        "Energy is never used up. It only changes form. Some always turns into heat, which is why a ball on a real track never quite climbs back to its starting height."],
      sources: ["openstax-pe", "openstax-energy"] },
    { id: "momentum", num: 4, name: "Crash Lab", idea: "Momentum in collisions", color: "#b8323b",
      goal: "Knock the red ball up the ramp to ring the bell, without smashing the glass jar at the very top.",
      intro: "Drag a striker ball from the shelf onto the swing arm, pull the arm back, and let go. It crashes into the red ball. Heavier and faster means more momentum.",
      hints: ["A light ball barely moves the red ball, even when it swings fast. Try a heavier striker.",
        "Pull back farther to swing faster. If the red ball smashes the jar, pull back less.",
        "The steel ball weighs the same as the red ball. Try it with a medium pull-back and watch what the striker does."],
      solved: "Ding! Momentum passed from the striker to the red ball. When the two balls weigh the same, the striker stops dead, just like a Newton's cradle.",
      photo: "phys-newtons-cradle", logTitle: "Momentum",
      facts: ["Momentum is mass times velocity. Something heavy or something fast carries a lot of it.",
        "A 110 kg football player running 8 meters per second has about 85 times the momentum of a thrown football, even though the ball is faster.",
        "In a crash, the total momentum before equals the total momentum after, as long as nothing from outside pushes on the objects.",
        "In a Newton's cradle, one ball swinging in sends one ball flying out the far end at about the same speed. Two in sends two out."],
      sources: ["openstax-momentum", "openstax-collisions", "vt-newtons-cradle"] },
    { id: "lever", num: 5, name: "Seesaw Lift", idea: "Levers", color: "#7a4fb5",
      goal: "Lift the heavy crate high enough to ring the bell, using only the small sandbags.",
      intro: "The crate is heavy and the sandbags are light. Drag the triangle fulcrum along the floor, drag sandbags onto the right end, then press Run.",
      hints: ["Two small sandbags on a seesaw with the fulcrum in the middle can't lift a heavy crate.",
        "Slide the fulcrum closer to the crate. That gives the sandbags a longer arm to push on.",
        "Move the fulcrum close to the crate's end and use all the sandbags."],
      solved: "Up it goes! A long arm on the sandbag side let a small weight lift a big one.",
      photo: "phys-seesaw", logTitle: "Levers",
      facts: ["A lever is a stiff bar that turns on a fixed point called the fulcrum.",
        "Push far from the fulcrum and a small force can lift a big load. Seesaws, crowbars, and wheelbarrows all work this way.",
        "A lever's mechanical advantage is the length of the push side divided by the length of the load side.",
        "There is a trade-off: the small force has to move a longer distance than the load does."],
      sources: ["openstax-machines"] },
    { id: "pulley", num: 6, name: "Crane Rig", idea: "Pulleys", color: "#2e7d4a",
      goal: "Raise the piano crate to the balcony before the weight bucket hits the floor.",
      intro: "Drag pulley wheels into the rig and weights into the bucket, then press Run. More rope strands make lifting easier, but the bucket has to fall farther.",
      hints: ["One pulley only changes the direction of the pull. The bucket must be heavier than the crate.",
        "Each extra strand of rope holding the crate makes it easier to lift, but the rope must be pulled farther.",
        "Too many strands and the bucket runs out of room before the crate gets up. Find the number of strands that is just enough."],
      solved: "Delivered! The pulleys shared the crate's weight across several strands of rope.",
      photo: "phys-pulley-block", logTitle: "Pulleys",
      facts: ["A single fixed pulley doesn't make a load easier to lift. It only changes the direction you pull.",
        "When pulleys are combined, the number of rope strands holding up the load is about the mechanical advantage. Four strands means about one quarter of the pull (if there is no friction).",
        "The trade-off: you pull the rope much farther than the load rises.",
        "A block and tackle, like the one in this photo, threads one rope back and forth through two sets of pulley wheels."],
      sources: ["openstax-machines"] },
    { id: "pendulum", num: 7, name: "Clock Tower", idea: "The pendulum", color: "#a77a12",
      goal: "Make the pendulum swing in time with the tower beat: one full swing every 2 seconds, 3 times in a row.",
      intro: "Drag the bob up or down to change the string length. Pull it to the side and let go. Swap bobs from the shelf to compare heavy and light.",
      hints: ["The timer shows how long each full swing takes. The tower beat is 2.0 seconds.",
        "A longer string swings slower. A shorter string swings faster.",
        "Try a heavy bob and a light bob at the same length. The timer tells the story."],
      solved: "Tick... tock... perfect time! The length set the rhythm, and the bob's weight didn't matter.",
      photo: "phys-foucault", logTitle: "Pendulums",
      facts: ["A pendulum's period is the time for one full swing over and back. It depends on the string's length and on gravity.",
        "The mass of the bob does not change the period. For small swings, a heavy bob and a light bob on the same length keep the same beat.",
        "A longer pendulum swings more slowly. Grandfather clocks use a pendulum to keep time.",
        "In 1851, Léon Foucault hung a 28 kg ball from 67 m of steel wire in the Panthéon in Paris. Its swing seemed to slowly turn, because the Earth was turning underneath it."],
      sources: ["openstax-pendulum", "pantheon-foucault"] },
    { id: "magnet", num: 8, name: "Magnet Sorter", idea: "Magnets", color: "#c2335f",
      goal: "Sort the balls: catch all 3 steel balls with the magnets, and let all 3 wooden balls fall into the wood bin.",
      intro: "Steel and wooden balls roll off the chute and drop. Drag a magnet off the shelf to catch the steel ones. Tap a magnet to flip it, and try putting two magnets side by side!",
      hints: ["A magnet pulls on the steel balls but does nothing to the wooden ones.",
        "Magnets pull harder when things are closer. Put a magnet near the path where the balls fall off the chute.",
        "Try a magnet a little above and to the right of where the balls land, so the steel ones swing over and stick."],
      solved: "Sorted! The magnet grabbed every steel ball, and the wooden balls fell right past it.",
      photo: "phys-iron-filings", logTitle: "Magnets",
      facts: ["Every magnet has a north pole and a south pole. Like poles push apart, and opposite poles pull together.",
        "Cut a magnet in half and you get two smaller magnets, each with its own north and south pole.",
        "Magnets attract iron. The Earth itself acts like a giant bar magnet, which is why a compass needle points north.",
        "Outside a magnet, its field lines run from the north pole to the south pole, and where the lines bunch together the field is stronger. The iron filings in this photo line up along those lines."],
      sources: ["openstax-magnets", "openstax-field-lines"] }
  ];

  /* ---- photo gallery (old exhibit id "pendulum-period" kept for search links) ---- */
  const gallery = [
    { id: "gravity-falling", room: "gravity" },
    { id: "friction-surfaces", room: "friction" },
    { id: "energy-ramps", room: "energy" },
    { id: "momentum-collisions", room: "momentum" },
    { id: "levers", room: "lever" },
    { id: "pulleys", room: "pulley" },
    { id: "pendulum-period", room: "pendulum" },
    { id: "magnets", room: "magnet" }
  ];

  window.PHYSICS_PLAYGROUND = { rooms, gallery };
}());
