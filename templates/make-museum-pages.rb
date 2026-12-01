# Builds science/museum/*.html (lobby + wing pages) from one template.
# Run from the website folder:  ruby <this file>
OUT = "science/museum"
Dir.mkdir(OUT) unless Dir.exist?(OUT)
V = "1"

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
  <script src="../../js/site.js"></script>
  <script src="../../js/museum/museum-data.js?v=#{V}"></script>
  <script src="../../js/museum/museum-art.js?v=#{V}"></script>
  <script src="../../js/museum/activities.js?v=#{V}"></script>
  <script src="../../js/museum/museum.js?v=#{V}"></script>
H

def hero(kicker, crumbs, title, lead, caption)
  <<~H
    <section class="scene-hero wall">
      <div class="container scene-grid">
        <div class="panel title-card">
          <p class="panel-head"><span class="ic" aria-hidden="true">🏛️</span> #{kicker}</p>
          <div class="panel-body">
            <p class="breadcrumb">#{crumbs}</p>
            <h1>#{title}</h1>
            <p class="lead">#{lead}</p>
            <p class="caption"><span class="caption-tag">Mr. Watford</span>#{caption}</p>
          </div>
        </div>
        <div class="stage" aria-hidden="true">
          <svg viewBox="0 0 600 420">
            <image class="stage-teacher" href="../../images/mr-watford/explaining.png" x="170" y="71" width="430" height="349"/>
            <path d="M20 420V200h160v220" fill="#e9d6b0" stroke="#b98a52" stroke-width="6"/>
            <path d="M14 200L100 150L186 200Z" fill="#d8bd8a" stroke="#b98a52" stroke-width="6"/>
            <rect x="40" y="215" width="14" height="190" fill="#f6ead2"/><rect x="146" y="215" width="14" height="190" fill="#f6ead2"/>
            <rect x="74" y="300" width="52" height="105" rx="26" fill="#7a5530"/>
          </svg>
        </div>
      </div>
      <div class="counter-strip"></div>
    </section>
  H
end

# ---------- lobby ----------
doors = ""
xs = [18, 136, 254, 636, 754, 872]
WINGS.each_with_index do |w, i|
  id, title, icon = w
  x = xs[i]
  colors = { "dinosaurs" => "#c9772f", "space" => "#4a5fd0", "animals" => "#3f8f4f", "geology" => "#8a6a4a", "oceans" => "#1f7fa8", "plants" => "#5a9a2f" }
  short = { "dinosaurs" => "Dinosaurs", "space" => "Space", "animals" => "Animals", "geology" => "Geology", "oceans" => "Oceans", "plants" => "Plants" }[id]
  doors << %(<a href="#{id}.html" tabindex="-1"><g class="mu-door"><rect x="#{x}" y="196" width="110" height="150" rx="55" fill="#{colors[id]}"/><rect x="#{x + 10}" y="206" width="90" height="140" rx="45" fill="#2a1f14" opacity=".35"/><text x="#{x + 55}" y="268" font-size="44" text-anchor="middle">#{icon}</text><rect x="#{x + 2}" y="352" width="106" height="30" rx="8" fill="#fff8e6" stroke="#b98a52" stroke-width="2"/><text x="#{x + 55}" y="373" font-family="Fredoka, sans-serif" font-size="17" font-weight="600" fill="#3a2a16" text-anchor="middle">#{short}</text></g></a>)
end

atrium = <<~SVG
  <svg viewBox="0 0 1000 520" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="wallg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7e7c4"/><stop offset="1" stop-color="#e6c88f"/></linearGradient>
      <linearGradient id="floorg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfa977"/><stop offset="1" stop-color="#a8804e"/></linearGradient>
      <linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6ff"/><stop offset="1" stop-color="#fff6dc"/></linearGradient>
    </defs>
    <rect width="1000" height="520" fill="url(#wallg)"/>
    <path d="M300 0h400v40Q500 150 300 40Z" fill="url(#skyg)" opacity=".9"/>
    <g fill="#fff6dc" opacity=".35"><path d="M420 30L340 420H420Z"/><path d="M500 30L480 420H560Z"/><path d="M580 30L640 420H700Z"/></g>
    <g fill="#f3e2bd" stroke="#c9a46a" stroke-width="3">
      <rect x="0" y="150" width="1000" height="18"/><rect x="372" y="168" width="20" height="230"/><rect x="608" y="168" width="20" height="230"/>
    </g>
    <text x="500" y="128" font-family="Fredoka, sans-serif" font-size="30" font-weight="600" fill="#6a4a22" text-anchor="middle">Mr. Watford's Virtual Science Museum</text>
    <path d="M0 398h1000v122H0z" fill="url(#floorg)"/>
    <g stroke="#9a7444" stroke-width="2" opacity=".5"><path d="M500 398L120 520M500 398L380 520M500 398L620 520M500 398L880 520M0 440h1000M0 480h1000"/></g>
    <!-- center: fossil skeleton on a pedestal -->
    <rect x="420" y="372" width="160" height="30" rx="6" fill="#8a6a4a"/><g transform="translate(500 372) scale(1.1) translate(-511 -372)">
    <g fill="none" stroke="#fdf6e6" stroke-width="7" stroke-linecap="round">
      <path d="M430 300Q470 270 520 286Q560 296 586 262"/>
      <path d="M586 262q20-18 44-6l-6 14-18 2"/>
      <path d="M478 288v40M494 284v44M510 286v40M526 288v34M542 290v28"/>
      <path d="M520 300L512 372M540 296L548 372"/>
      <path d="M430 300Q404 308 392 330"/>
    </g></g>
    #{doors}
  </svg>
SVG

lobby = head("Virtual Science Museum", "Mr. Watford's Virtual Science Museum: dinosaurs, space, animals, rocks, oceans, and plants, with hands-on activities and a searchable exhibit directory.") +
  %(<body data-museum="lobby" data-tips="Use the search box to find any exhibit by name or topic.|Every wing has a hands-on activity and a short check at the bottom.">\n) + HEADER +
  %(  <main id="main">\n) +
  hero("Discovery &amp; Exploration", %(<a href="../../index.html">Classroom</a> › <a href="../index.html">Science Lab</a> › Museum), "Mr. Watford's Virtual Science Museum",
       "Explore six wings of science. In every exhibit: <strong>see it, try it, explain it.</strong>", "Pick a wing below, or search the directory for any exhibit!") +
  <<~H
    <section class="mu-hall" aria-labelledby="mu-wings-h">
      <div class="container">
        <div class="mu-atrium">#{atrium}</div>
        <p class="mu-atrium-note">The museum lobby (a drawing). Every doorway is also listed below.</p>
        <h2 id="mu-wings-h">Choose a wing</h2>
        <p class="mu-lead">Each wing starts with a question, has exhibits to look at, a hands-on activity, and a short check.</p>
        <ul class="mu-wing-list" id="mu-wing-list">
  #{WINGS.map { |w| %(          <li class="mu-wing-card" style="--wing: inherit"><a class="mu-wing-link" href="#{w[0]}.html"><span class="mu-wing-icon" aria-hidden="true">#{w[2]}</span><span class="mu-wing-text"><strong>#{w[1]}</strong><span>#{w[4]}</span></span></a></li>) }.join("\n")}
        </ul>

        <section class="mu-dir" id="directory" aria-labelledby="mu-dir-h">
          <h2 id="mu-dir-h">Exhibit directory</h2>
          <form class="mu-search" id="mu-search" role="search">
            <label class="mu-field">Search exhibits<input type="search" id="mu-q" name="q" maxlength="60" autocomplete="off" placeholder="Try: spider, Saturn, fossil"></label>
            <label class="mu-field">Wing<select id="mu-wing" name="wing"><option value="">All wings</option></select></label>
            <button type="submit" class="btn">Search</button>
            <button type="button" class="btn ghost" id="mu-reset">All exhibits</button>
          </form>
          <p class="mu-count" id="mu-count" aria-live="polite">Exhibit search needs JavaScript. Use the wing list above instead.</p>
          <p class="mu-empty" id="mu-empty" hidden>No matches. Search looks at exhibit names, scientific names, and topics like "fossil" or "ocean."</p>
          <ul class="mu-results" id="mu-results"></ul>
        </section>
      </div>
    </section>
    <div class="page-body">
      <div class="container">
        <section class="panel">
          <h2 class="panel-head"><span class="ic" aria-hidden="true">ℹ️</span> About this museum</h2>
          <div class="panel-body">
            <p>Every exhibit lists the sources for its facts. All pictures in the museum are drawings made for this classroom, not photographs. Dinosaur pictures are <strong>reconstructions</strong>: an artist's best picture based on fossil bones.</p>
            <p>Dinosaurs and fossils are presented from a biblical perspective, using Answers in Genesis as a source.</p>
            <p>Related: <a href="../solar-system.html">Interactive Solar System</a> • <a href="../plant-poster-project.html">Plant &amp; Tree Poster Project</a> • <a href="../fossil-record-projects.html">Fossil Record Projects</a></p>
          </div>
        </section>
      </div>
    </div>
  </main>

  H
lobby = lobby.sub(%(<ul class="mu-wing-list" id="mu-wing-list">\n), %(<ul class="mu-wing-list" id="mu-wing-list" data-static>\n))
lobby += FOOTER + "\n" + SCRIPTS + "</body>\n</html>\n"
File.write("#{OUT}/index.html", lobby)

# ---------- wing pages ----------
WINGS.each do |w|
  id, title, icon, q, summary, gloss = w
  page = head(title, summary) +
    %(<body data-museum="wing" data-wing="#{id}" data-tips="Read the exhibits first, then try the activity.|The check at the bottom lets you try again as many times as you need.">\n) + HEADER +
    %(  <main id="main">\n) +
    hero("Virtual Science Museum", %(<a href="../../index.html">Classroom</a> › <a href="../index.html">Science Lab</a> › <a href="index.html">Museum</a> › #{title}), "#{icon} #{title}",
         "Today's question: <strong>#{q}</strong>", summary) +
    <<~H
      <section class="mu-hall" aria-label="#{title} exhibits">
        <div class="container">
          <p class="mu-backbar"><a href="index.html#directory" data-back-museum>← Back to museum</a></p>
          <ol class="mu-steps">
            <li><strong>1. See it</strong>Look closely at each exhibit and read its "See it" prompt.</li>
            <li><strong>2. Try it</strong>Do the hands-on activity below the exhibits.</li>
            <li><strong>3. Explain it</strong>Answer the check questions and explain your thinking.</li>
          </ol>
          <h2>Exhibits</h2>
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
              <p>All artwork was drawn for this classroom. It is not photographic.</p>
              <p><a href="index.html#directory" data-back-museum>← Back to the museum</a></p>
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
