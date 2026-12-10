# Builds the museum wing pages. The lobby and Dig Kit are authored separately.
# Run from the website folder:  ruby <this file>
OUT = "science/museum"
Dir.mkdir(OUT) unless Dir.exist?(OUT)
V = "2"

WINGS = [
  ["dinosaurs", "Dinosaur Discovery Center", "🦖", "What can fossil bones tell us about animals no one has ever seen alive?",
   "Dig for fossils, read the clues in bones and teeth, and learn which ancient reptiles were dinosaurs and which were not.",
   [["Fossil", "The remains or traces of a plant or animal preserved in rock."], ["Trace fossil", "A fossil that shows what a creature did, like a footprint or burrow."], ["Reconstruction", "A scientist's or artist's best picture of a creature, based on its bones."], ["Pterosaur", "A flying reptile. Pterosaurs were not dinosaurs."]]],
  ["space", "Space Exploration Center", "🚀", "How do scientists study worlds they can't visit?",
   "Meet the rocky and giant planets, interesting moons, space telescopes, and the spacecraft that explore them.",
   [["Orbiter", "A spacecraft that circles a planet or moon to study it for a long time."], ["Flyby", "A spacecraft that zooms past its target and keeps going."], ["Rover", "A robot that lands and drives across a surface."], ["Infrared", "A kind of light our eyes can't see, but some telescopes can."]]],
  ["animals", "Animal Kingdom Gateway", "🐾", "What clues do scientists use to sort animals into groups?",
   "Sort animals into groups using real evidence, browse by habitat or adaptation, and compare any two animals side by side.",
   [["Vertebrate", "An animal with a backbone."], ["Invertebrate", "An animal without a backbone."], ["Exoskeleton", "A hard skeleton on the outside of the body."], ["Adaptation", "A feature that helps a living thing survive where it lives."], ["Metamorphosis", "A big change in body form as an animal grows, like a tadpole becoming a frog."]]],
  ["geology", "Geology & Earth Science Hall", "🪨", "How can one kind of rock become another?",
   "Explore the three kinds of rock, follow a rock through the rock cycle, test mineral hardness, and see how Earth's plates meet.",
   [["Igneous rock", "Rock formed when melted rock cools and hardens."], ["Sedimentary rock", "Rock formed from bits of other rock pressed and cemented together."], ["Metamorphic rock", "Rock changed by heat and pressure."], ["Mineral", "A natural, solid building block of rocks."], ["Plate", "A huge piece of Earth's outer layer."]]],
  ["oceans", "Ocean Discovery Center", "🌊", "How does life change as you go deeper into the ocean?",
   "Ride a virtual submersible from the sunny surface to the deepest trench and meet the life of reefs, kelp forests, and deep-sea vents.",
   [["Submersible", "A small underwater vehicle for exploring the deep ocean."], ["Bioluminescence", "Light made by living things."], ["Algae", "Simple living things that make food from sunlight, like kelp."], ["Hydrothermal vent", "A hot spring on the sea floor."]]],
  ["plants", "Plant & Botany Gallery", "🌱", "How do different plants make new plants?",
   "Label the parts of a pea plant, compare plants that make seeds with plants that make spores, and follow a flower from pollen to seed.",
   [["Seed", "A baby plant with stored food inside a protective coat."], ["Spore", "A tiny cell that can grow into a new plant, like a fern."], ["Pollination", "Moving pollen to a flower so seeds can form."], ["Tendril", "A thin, curling part that helps a climbing plant hold on."]]]
]

WINGS.concat([
  ["insects", "Insects &amp; Arachnids", "", "What can legs and antennae tell you about an animal?",
   "Compare body plans and investigate a specimen before you classify it.",
   [["Thorax", "The middle region of an insect."], ["Arachnid", "A group that includes spiders and scorpions."]]],
  ["birds", "Birds &amp; Aviary", "", "How do wings, feet, and beaks help birds live in different places?",
   "Compare birds by wingspan, beak shape, and how they move.",
   [["Wingspan", "The distance from one wingtip to the other when the wings are spread."], ["Talon", "A curved claw used by a bird of prey."]]],
  ["fossils", "Fossil Gallery", "", "How do you tell a body fossil from a trace fossil?",
   "Read evidence preserved in shells, footprints, and other remains.",
   [["Body fossil", "A preserved part of an organism, such as a bone or shell."], ["Trace fossil", "Evidence of an organism’s activity, such as a track."]]],
  ["microscope", "Microscope Lab", "", "What becomes visible when you change the field of view?",
   "Choose from ten prepared specimens and practice using light, focus, and magnification.",
   [["Field of view", "The area visible through the microscope at one time."], ["Objective", "The lens closest to the specimen."]]],
  ["physical-science", "Physical Science Laboratory", "", "What changes how long a pendulum takes to swing?",
   "Test length and mass in a model pendulum. Explore classroom experiments on matter and energy.",
   [["Period", "Time for one complete back-and-forth swing."], ["Variable", "A quantity you can change during an experiment."]]],
  ["cheeto", "Cheeto’s Reptile Habitat", "", "What should a classroom reptile be able to do in its habitat?",
   "Meet Cheeto, our classroom leopard gecko since September 11, 2025.",
   [["Shelter", "A place an animal can retreat to."], ["Ectotherm", "An animal whose body temperature depends strongly on its surroundings."]]]
])

GALLERY_TITLES = {
  "dinosaurs" => "Dinosaur Hall",
  "space" => "Space &amp; Planetarium",
  "animals" => "Animal Kingdom",
  "geology" => "Geology &amp; Earth Science",
  "oceans" => "Aquatic Life",
  "plants" => "Botanical Garden"
}.freeze

EXTRAS = {
  "dinosaurs" => ["dig.html", "Virtual Dig Kit"],
  "space" => ["../solar-system.html", "Interactive Solar System"],
  "animals" => ["cheeto.html", "Meet Cheeto"],
  "geology" => ["../volcano-eruption.html", "Volcano experiment"],
  "oceans" => ["../ocean-floor-in-a-box.html", "Ocean-floor project"],
  "plants" => ["../plant-poster-project.html", "Classroom plant project"],
  "fossils" => ["dig.html", "Virtual Dig Kit"],
  "microscope" => ["../grade-7.html#chapter-11", "Classroom microscope lesson"],
  "physical-science" => ["../density-column.html", "Density column experiment"],
  "cheeto" => ["../../typing/cheeto-care-chart.html", "Cheeto’s classroom care chart"]
}.freeze

def head(title, desc)
  <<~H
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>#{title} | Mr. Watford</title>
    <meta name="description" content="#{desc}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Nunito+Sans:wght@400;600;700;800&family=Patrick+Hand+SC&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="../../css/style.css?v=df1">
    <link rel="stylesheet" href="../../css/museum.css?v=#{V}">
    <link rel="stylesheet" href="../../css/grand-museum.css?v=#{V}">
    <link rel="stylesheet" href="../../css/museum-extension.css?v=3">
    <link rel="stylesheet" href="../../css/museum-wings.css?v=2">
  </head>
  H
end

HEADER = <<~H
  <a class="skip-link" href="#main">Skip to content</a>

  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="../../index.html">
        <span class="brand-avatar"><img src="../../images/mr-watford/face.png" alt=""></span>
        <span class="brand-text"><strong>Mr. Watford</strong><small>Typing • Science • Pre-Algebra</small></span>
      </a>
      <nav class="site-nav" aria-label="Main">
        <ul>
          <li><a href="../../index.html">Home</a></li>
          <li><a href="../../typing/index.html">Typing</a></li>
          <li><a href="../index.html" aria-current="page">Science</a></li>
          <li><a href="../../math/index.html">Pre-Algebra</a></li>
          <li><a href="../../arcade/index.html">Arcade</a></li>
          <li><a href="../../ai-helper.html">AI Helper</a></li>
        </ul>
      </nav>
    </div>
  </header>
H

FOOTER = <<~H
  <footer class="site-footer">
    <div class="container footer-grid">
      <div>
        <a class="brand" href="../../index.html">
          <span class="brand-avatar"><img src="../../images/mr-watford/face.png" alt=""></span>
          <span class="brand-text"><strong>Mr. Watford</strong><small>Typing • Science • Pre-Algebra</small></span>
        </a>
        <p class="footer-about">Typing, science, and Pre-Algebra resources for my students and their families.</p>
      </div>
      <nav aria-label="Footer">
        <h2>Explore</h2>
        <ul>
          <li><a href="../../typing/index.html">Typing Games</a></li>
          <li><a href="../index.html">Science Experiments</a></li>
          <li><a href="../../math/index.html">Pre-Algebra Help</a></li>
          <li><a href="../../arcade/index.html">Arcade</a></li>
          <li><a href="../../ai-helper.html">AI Study Helper</a></li>
        </ul>
      </nav>
      <div>
        <h2>Good to know</h2>
        <p>No logins or accounts, and no student information collected. Questions typed into the AI Study Helper are sent to an AI service to answer them. Playing Blockhaven together or Turbo League online sends game moves through a server to the other players, and nothing is saved.</p>
      </div>
    </div>
    <div class="footer-bottom">Lighthouse Baptist Academy • Mr. Watford</div>
  </footer>
H

SCRIPTS = <<~H
  <script src="../../js/site.js?v=museum-hints"></script>
  <script src="../../js/museum/museum-data.js?v=3"></script>
  <script src="../../js/museum/museum-photos.js?v=1"></script>
  <script src="../../js/museum/expansion-data.js?v=5"></script>
  <script src="../../js/museum/museum-art.js?v=#{V}"></script>
  <script src="../../js/museum/activities.js?v=3"></script>
  <script src="../../js/museum/expansion-activities.js?v=3"></script>
  <script src="../../js/museum/museum.js?v=4"></script>
  <script src="../../js/museum/grand-museum.js?v=#{V}"></script>
  <script src="../../js/museum/museum-extension.js?v=3"></script>
H

HERO_PHOTOS = {
  "animals" => "penguin",
  "birds" => "bald-eagle",
  "insects" => "garden-spider",
  "oceans" => "ocean-header"
}.freeze

def hero(id, title, caption)
  link = EXTRAS[id]
  photo = HERO_PHOTOS[id]
  image = photo ? "photos/#{photo}.jpg" : "environments/#{id}.jpg"
  photo_attribute = photo ? %( data-hero-photo="#{photo}") : ""
  <<~H
    <section class="museum-wing-hero" aria-labelledby="wing-title"#{photo_attribute}>
      <img src="../../images/science/museum/#{image}" alt="" fetchpriority="high">
      <div class="container museum-wing-heading">
        <nav class="museum-hero-actions" aria-label="Museum navigation">
          <a href="index.html">Return to Museum</a>
          <a href="index.html#directory" data-back-museum>Museum directory</a>
        </nav>
        <h1 id="wing-title">#{GALLERY_TITLES.fetch(id, title)}</h1>
        <p>#{caption}</p>
        <div class="museum-hero-actions">
          <a href="#mu-activity">Try the activity</a>
          #{link ? %(<a href="#{link[0]}">#{link[1]}</a>) : ""}
        </div>
      </div>
    </section>
  H
end

# ---------- wing pages ----------
# Revamped wings are hand-built pages (activity + real-photo gallery) and must not be overwritten.
REVAMPED = %w[oceans space geology insects animals birds plants microscope dinosaurs fossils physical-science]
WINGS.each do |w|
  id, title, icon, q, summary, gloss = w
  next if REVAMPED.include?(id)
  page = head(title, summary) +
    %(<body data-museum="wing" data-wing="#{id}" data-tips="Read the exhibits first, then try the activity.|The check at the bottom lets you try again as many times as you need.">\n) + HEADER +
    %(  <main id="main" class="museum-main">\n) +
    hero(id, title, summary) +
    <<~H
      <section class="mu-hall" aria-label="#{title} exhibits">
        <div class="container">
          <h2>Exhibits</h2>
          <p class="mu-lead">#{q}</p>
          <noscript><p class="mu-lead">The exhibits and activities need JavaScript. #{summary}</p></noscript>
          <div class="mu-exhibits" id="mu-exhibits"></div>
          <section class="mu-activity" id="mu-activity" aria-label="Try it: activity"></section>
          <section class="mu-check-box" aria-labelledby="mu-check-h">
            <h2 id="mu-check-h">Explain it: quick check</h2>
            <p class="mu-act-intro">Pick an answer and press Check. Wrong answers get a hint, and you can try again.</p>
            <div id="mu-check"></div>
          </section>
        </div>
      </section>
      <div class="page-body">
        <div class="container grid-2">
          <section class="panel">
            <h2 class="panel-head"><span class="ic" aria-hidden="true">📖</span> Glossary</h2>
            <div class="panel-body"><dl class="ss-glossary mu-gloss">
    #{gloss.map { |g| %(          <dt><strong>#{g[0]}</strong></dt><dd>#{g[1]}</dd>) }.join("\n")}
            </dl></div>
          </section>
          <section class="panel">
            <h2 class="panel-head"><span class="ic" aria-hidden="true">📚</span> Sources &amp; credits</h2>
            <div class="panel-body">
              <p>Facts in this wing come from these sources (checked December 1, 2026):</p>
              <ul class="mu-credits" id="mu-credits"></ul>
              <p>Specimen images carry their own credits. Illustrated rooms and practice models are part of the virtual museum.</p>
              <p><a href="index.html#directory" data-back-museum>Museum directory</a></p>
            </div>
          </section>
        </div>
      </div>
    </main>

    H
  page += FOOTER + "\n" + SCRIPTS + "</body>\n</html>\n"
  File.write("#{OUT}/#{id}.html", page)
end
puts Dir["#{OUT}/*.html"].sort
