/* Watford Creative Studio — picture library.
   photos:   real photos, all public domain or CC0 (credits are shown on the Creative Studio page)
   art:      drawings made for this site
   icons:    simple one-color shapes made for this site (24 x 24)
   practice: damaged or altered copies of the photos, made by code in the browser for the lessons
   There is no internet picture search on purpose. */
(function () {
  "use strict";
  var A = window.WCSAssets = {};

  A.photos = {
    lake: { name: "Mountain lake", alt: "A still blue lake below snowy peaks", by: "Gorgo", lic: "Public domain", page: "https://commons.wikimedia.org/wiki/File:Moraine_Lake_17092005.jpg", w: 960, h: 720 },
    waterfall: { name: "Waterfall", alt: "A tall thin waterfall dropping into a green gorge", by: "BagelBelt", lic: "Public domain", page: "https://commons.wikimedia.org/wiki/File:Maletsunyanefalls.JPG", w: 960, h: 720 },
    beach: { name: "Palm beach", alt: "Palm trees leaning over a clear blue lagoon", by: "Emeseee", lic: "Public domain", page: "https://commons.wikimedia.org/wiki/File:Aitutaki-Motu_Tapuaetai.jpg", w: 960, h: 720 },
    castle: { name: "Hill castle", alt: "A castle on a hill above a harbor", by: "Man vyi", lic: "Public domain", page: "https://commons.wikimedia.org/wiki/File:L%C3%A9_Vi%C3%A8r_Ch%C3%A2t%C3%A9_Septembre_2009.jpg", w: 960, h: 544 },
    train: { name: "Steam train", alt: "A steam train puffing smoke on a mountain railway", by: "Peter Crook", lic: "CC0", page: "https://commons.wikimedia.org/wiki/File:Train_Asmara_Eritrea.jpg", w: 960, h: 641 },
    canyon: { name: "Red canyon", alt: "A path through a canyon of red rock", by: "Bgag", lic: "CC0", page: "https://commons.wikimedia.org/wiki/File:Charyn_Canyon,_Kazakhstan_03.jpg", w: 960, h: 615 },
    island: { name: "Green islands", alt: "Steep green islands rising from blue sea", by: "Tavita Togia, National Park Service", lic: "Public domain", page: "https://commons.wikimedia.org/wiki/File:Pola_Islands_Tutuila_NPS.jpg", w: 960, h: 720 },
    reef: { name: "Island from space", alt: "A green island inside a ring of reef, seen from space", by: "NASA Johnson Space Center", lic: "Public domain", page: "https://commons.wikimedia.org/wiki/File:Bora_Bora_ISS006.jpg", w: 960, h: 768 },
    harbor: { name: "Harbor castle", alt: "A stone castle on a small island by a harbor", by: "TheKaphox", lic: "CC0", page: "https://commons.wikimedia.org/wiki/File:Castle_Cornet,_Guernsey.jpg", w: 960, h: 545 },
    crater: { name: "Crater lake", alt: "A lake inside a steep volcano crater", by: "Annom", lic: "Public domain", page: "https://commons.wikimedia.org/wiki/File:Panorama_quilotoa_crater_lake_ecuador.jpg", w: 960, h: 715 },
    gecko: { name: "Leopard gecko", alt: "A spotted leopard gecko with a thick tail", by: "George Chernilevsky", lic: "Public domain", page: "https://commons.wikimedia.org/wiki/File:Eublepharis_macularius_2009_G6.jpg", w: 960, h: 540 },
    "gecko-face": { name: "Gecko close-up", alt: "Close-up of a leopard gecko's face with one eye partly closed", by: "ProtoBit", lic: "CC0", page: "https://commons.wikimedia.org/wiki/File:Leopard_gecko_wink.jpg", w: 960, h: 829 }
  };

  /* ---------- drawings ---------- */
  function spots(list, c) { return '<g fill="' + c + '">' + list.map(function (p) { return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="' + p[2] + '" ry="' + (p[3] || p[2] * .8) + '"/>'; }).join("") + "</g>"; }
  function planet(a, b, extra) { return '<defs><radialGradient id="g" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="' + a + '"/><stop offset=".7" stop-color="' + b + '"/><stop offset="1" stop-color="#0d1020"/></radialGradient><clipPath id="k"><circle cx="100" cy="100" r="92"/></clipPath></defs><circle cx="100" cy="100" r="92" fill="url(#g)"/><g clip-path="url(#k)">' + (extra || "") + "</g>"; }
  function bands(list) { return list.map(function (b) { return '<path d="M0 ' + b[0] + "Q100 " + (b[0] + 12) + " 200 " + b[0] + "v" + b[1] + "Q100 " + (b[0] + b[1] + 12) + " 0 " + (b[0] + b[1]) + 'z" fill="' + b[2] + '" opacity="' + (b[3] || .5) + '"/>'; }).join(""); }
  var ROBOT = '<defs><linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f8fd"/><stop offset="1" stop-color="#9fb3cc"/></linearGradient><linearGradient id="o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb04a"/><stop offset="1" stop-color="#e06a14"/></linearGradient></defs>' +
    '<path d="M150 62V36" stroke="#51627a" stroke-width="8"/><circle cx="150" cy="28" r="14" fill="#e5383b"/><circle cx="145" cy="23" r="4" fill="#ffb3b3"/>' +
    '<rect x="78" y="60" width="144" height="104" rx="28" fill="url(#m)" stroke="#33425a" stroke-width="6"/><rect x="96" y="80" width="108" height="60" rx="20" fill="#16233a"/><circle cx="127" cy="108" r="13" fill="#5ee0ff"/><circle cx="173" cy="108" r="13" fill="#5ee0ff"/><circle cx="131" cy="104" r="4" fill="#fff"/><circle cx="177" cy="104" r="4" fill="#fff"/><path d="M134 128q16 9 32 0" stroke="#5ee0ff" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    '<rect x="62" y="96" width="18" height="34" rx="8" fill="#51627a"/><rect x="220" y="96" width="18" height="34" rx="8" fill="#51627a"/><rect x="134" y="162" width="32" height="18" fill="#51627a"/>' +
    '<rect x="88" y="178" width="124" height="112" rx="22" fill="url(#o)" stroke="#33425a" stroke-width="6"/><rect x="112" y="200" width="76" height="44" rx="9" fill="#fff4e0"/><path d="M120 232l12-18 12 10 14-20 20 28" stroke="#c2185b" stroke-width="5" fill="none" stroke-linejoin="round"/><circle cx="122" cy="266" r="8" fill="#fff4e0"/><circle cx="150" cy="266" r="8" fill="#5ee0ff"/><circle cx="178" cy="266" r="8" fill="#ffe066"/>' +
    '<path d="M88 200c-34 4-46 30-42 62" stroke="#33425a" stroke-width="24" fill="none" stroke-linecap="round"/><path d="M88 200c-34 4-46 30-42 62" stroke="#b8c7da" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M212 200c36-6 44-34 40-60" stroke="#33425a" stroke-width="24" fill="none" stroke-linecap="round"/><path d="M212 200c36-6 44-34 40-60" stroke="#b8c7da" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="46" cy="268" r="17" fill="#51627a"/><circle cx="252" cy="132" r="17" fill="#51627a"/>' +
    '<rect x="106" y="288" width="30" height="44" fill="#51627a"/><rect x="164" y="288" width="30" height="44" fill="#51627a"/><rect x="90" y="328" width="56" height="26" rx="12" fill="#33425a"/><rect x="154" y="328" width="56" height="26" rx="12" fill="#33425a"/>';
  var GECKO = '<defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd968"/><stop offset="1" stop-color="#f0a92e"/></linearGradient></defs>' +
    '<path d="M196 128C150 118 96 116 60 92 34 74 22 46 40 26c4 26 26 44 58 54 40 12 80 20 104 22z" fill="url(#b)" stroke="#8a5a10" stroke-width="4"/>' +
    '<g fill="none" stroke="#8a5a10" stroke-width="22" stroke-linecap="round"><path d="M218 138l-22 34 20 10"/><path d="M312 138l20 34 24 2"/></g><g fill="none" stroke="#f7bf45" stroke-width="14" stroke-linecap="round"><path d="M218 138l-22 34 20 10"/><path d="M312 138l20 34 24 2"/></g>' +
    '<path d="M176 116c10-40 60-58 110-52 36 4 56 22 60 44-8 34-52 48-98 46-38-2-66-14-72-38z" fill="url(#b)" stroke="#8a5a10" stroke-width="4"/><path d="M196 138c30 16 90 16 128-4-22 18-54 22-80 20-22-2-38-8-48-16z" fill="#fff0c4"/>' +
    '<path d="M326 82c10-30 50-42 82-30 26 10 38 30 32 48-10 24-44 34-76 28-24-4-40-20-38-46z" fill="url(#b)" stroke="#8a5a10" stroke-width="4"/><path d="M370 116c24 8 50 2 64-12" stroke="#8a5a10" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="392" cy="74" rx="15" ry="16" fill="#fff" stroke="#8a5a10" stroke-width="3"/><ellipse cx="395" cy="75" rx="6" ry="12" fill="#1c1c1c"/><circle cx="398" cy="69" r="3" fill="#fff"/><circle cx="430" cy="84" r="2.6" fill="#8a5a10"/>' +
    spots([[62, 74, 6], [90, 88, 6], [118, 97, 7], [148, 106, 7], [44, 52, 5], [204, 96, 9], [230, 82, 8], [256, 92, 10], [282, 78, 8], [306, 96, 9], [232, 112, 8], [272, 116, 8], [304, 120, 6], [348, 72, 6], [364, 60, 6], [354, 92, 6], [376, 98, 5], [206, 118, 6]], "#6b4210");
  var ROCKET = '<defs><linearGradient id="r" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#b9c4d6"/></linearGradient></defs>' +
    '<path d="M76 246q24 84 24 84t24-84z" fill="#ff9d1c"/><path d="M86 246q14 54 14 54t14-54z" fill="#ffe37a"/><path d="M62 160l-44 62v34l50-22z" fill="#e5383b" stroke="#7a1518" stroke-width="4" stroke-linejoin="round"/><path d="M138 160l44 62v34l-50-22z" fill="#c22a2d" stroke="#7a1518" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M100 10c44 44 56 120 34 226H66C44 130 56 54 100 10z" fill="url(#r)" stroke="#2b3a55" stroke-width="5"/><path d="M100 10c20 20 33 46 39 74H61c6-28 19-54 39-74z" fill="#e5383b" stroke="#2b3a55" stroke-width="5"/>';
  A.WINDOW = '<circle cx="100" cy="126" r="23" fill="#6fc3ff" stroke="#2b3a55" stroke-width="8"/>';
  A.art = {
    gecko: { name: "Cheeto-style gecko", w: 460, h: 200, svg: GECKO },
    robot: { name: "Robot", w: 300, h: 370, svg: ROBOT },
    rocket: { name: "Rocket", w: 200, h: 340, svg: ROCKET + A.WINDOW + '<path d="M66 206h68" stroke="#2b3a55" stroke-width="5"/>' },
    dino: { name: "Long-neck dinosaur", w: 440, h: 300, svg: '<defs><linearGradient id="d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fc46b"/><stop offset="1" stop-color="#3f8a4a"/></linearGradient></defs><g stroke="#245430" stroke-width="5" stroke-linejoin="round"><path d="M150 210v68h34v-60M282 200v78h34v-86" fill="#357a40"/><path d="M8 232c60-6 86-60 142-78 60-20 116-14 146-34 26-18 30-52 38-76 8-26 40-38 66-26 16 8 24 20 20 32-6 12-26 14-42 12-10 40-12 92-42 124-34 38-116 50-178 34-52-14-88 30-150 12z" fill="url(#d)"/><path d="M190 220v60h36v-58M240 220v60h36v-62" fill="url(#d)"/></g><circle cx="388" cy="38" r="6" fill="#142b1a"/><path d="M396 56q12 2 20-4" stroke="#245430" stroke-width="4" fill="none" stroke-linecap="round"/>' + spots([[160, 176, 10], [196, 160, 12], [236, 158, 10], [274, 154, 11], [312, 130, 9], [330, 96, 7], [120, 192, 8]], "#2f7040") },
    volcano: { name: "Volcano", w: 400, h: 300, svg: '<path d="M150 90q-30-40 10-60 10-30 44-18 40-14 46 20 34 18 2 56z" fill="#8d94a3"/><path d="M160 84q-10-30 20-40 24-14 46 6 26 8 12 36z" fill="#b9bfca"/><path d="M20 290L148 92q52 20 104 0l128 198z" fill="#6b4a3e"/><path d="M200 102q24 0 52-10l128 198H210z" fill="#523730"/><path d="M148 92q52 20 104 0l12 20-20 60-14-34-18 82-16-70-18 42-16-60-22 6z" fill="#ff6b1a"/><path d="M160 98q42 12 82 0l-12 30-20 40-14-40-14 14z" fill="#ffc53d"/>' },
    tree: { name: "Tree", w: 220, h: 280, svg: '<path d="M96 170h30l8 104H88z" fill="#7a4f2a"/><path d="M112 190l34-28" stroke="#7a4f2a" stroke-width="10"/><g fill="#2f8f4e"><circle cx="66" cy="126" r="50"/><circle cx="156" cy="122" r="52"/><circle cx="110" cy="70" r="60"/></g><g fill="#48b068"><circle cx="88" cy="56" r="26"/><circle cx="50" cy="112" r="20"/><circle cx="142" cy="102" r="22"/></g>' },
    pine: { name: "Pine tree", w: 160, h: 280, svg: '<rect x="68" y="230" width="24" height="46" fill="#6b4423"/><path d="M80 6l46 78h-22l38 66h-24l38 82H4l38-82H18l38-66H34z" fill="#1f6b45"/><path d="M80 6l46 78h-22l38 66h-24l38 82H80z" fill="#175438"/>' },
    hills: { name: "Green hills", w: 1000, h: 300, svg: '<path d="M0 300V150Q160 40 340 130T700 110 1000 90V300z" fill="#5fb36a"/><path d="M0 300V220Q200 120 420 210T820 190 1000 210V300z" fill="#3f9150"/>' },
    mountains: { name: "Mountains", w: 1000, h: 420, svg: '<path d="M0 420L180 120l90 130L430 30l170 240 110-130 290 280z" fill="#5f7396"/><path d="M430 30l170 240 40 150H380z" fill="#4c5f80"/><path d="M430 30l62 88-34-12-26 30-28-26-30 20zM180 120l40 58-24-8-18 20-20-16-18 12zM710 140l52 50-28-4-22 18-22-14-20 10z" fill="#fff"/>' },
    sun: { name: "Smiling Sun", w: 240, h: 240, svg: '<g fill="#ffb01f">' + [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(function (a) { return '<path d="M108 40L120 4l12 36z" transform="rotate(' + a + ' 120 120)"/>'; }).join("") + '</g><circle cx="120" cy="120" r="74" fill="#ffd23f"/><circle cx="96" cy="108" r="8" fill="#5b3a00"/><circle cx="144" cy="108" r="8" fill="#5b3a00"/><path d="M90 136q30 28 60 0" stroke="#5b3a00" stroke-width="7" fill="none" stroke-linecap="round"/>' },
    cloud: { name: "Cloud", w: 300, h: 170, svg: '<g fill="#fff"><circle cx="90" cy="106" r="50"/><circle cx="150" cy="70" r="60"/><circle cx="214" cy="104" r="50"/><rect x="80" y="100" width="150" height="56" rx="28"/></g><path d="M50 128q50 30 200 6-10 22-36 22H86q-26 0-36-28z" fill="#d5e4f2"/>' },
    school: { name: "School", w: 400, h: 280, svg: '<rect x="20" y="110" width="360" height="160" fill="#c4574a"/><path d="M130 270V80l70-56 70 56v190z" fill="#d96b5b"/><path d="M118 86l82-66 82 66-10 12-72-58-72 58z" fill="#7c2f27"/><rect x="12" y="100" width="118" height="16" fill="#7c2f27"/><rect x="270" y="100" width="118" height="16" fill="#7c2f27"/><g fill="#cfeaff" stroke="#fff" stroke-width="6"><rect x="40" y="136" width="70" height="44"/><rect x="40" y="202" width="70" height="44"/><rect x="290" y="136" width="70" height="44"/><rect x="290" y="202" width="70" height="44"/></g><circle cx="200" cy="104" r="22" fill="#fff" stroke="#7c2f27" stroke-width="5"/><path d="M200 92v12l9 6" stroke="#222" stroke-width="4" fill="none"/><path d="M168 270v-74a32 32 0 0 1 64 0v74z" fill="#5b3b22"/><path d="M200 170v100" stroke="#3a2412" stroke-width="4"/>' },
    laptop: { name: "Laptop", w: 360, h: 240, svg: '<rect x="50" y="10" width="260" height="176" rx="14" fill="#26324a"/><rect x="64" y="24" width="232" height="146" rx="4" fill="#2f8fd6"/><path d="M64 120l60-50 44 34 40-46 88 70v42H64z" fill="#7fd1ff"/><circle cx="256" cy="56" r="16" fill="#ffe37a"/><path d="M10 206h340l-14 24H24z" fill="#8fa0ba"/><path d="M34 186h292l24 22H10z" fill="#b9c6d9"/><rect x="146" y="194" width="68" height="8" rx="4" fill="#8fa0ba"/>' },
    microscope: { name: "Microscope", w: 240, h: 300, svg: '<path d="M60 284h150v-24H60z" fill="#2b3a55"/><path d="M150 262c50-20 64-90 20-130l-20 20c26 26 20 72-12 88H90v22z" fill="#3f5a85"/><g transform="rotate(-24 120 100)"><rect x="96" y="20" width="44" height="120" rx="8" fill="#e8eef6" stroke="#2b3a55" stroke-width="6"/><rect x="102" y="0" width="32" height="26" rx="5" fill="#2b3a55"/><rect x="104" y="138" width="28" height="30" fill="#51627a"/><path d="M108 168h20l-6 18h-8z" fill="#2b3a55"/></g><rect x="70" y="204" width="110" height="12" rx="4" fill="#2b3a55"/><rect x="110" y="198" width="42" height="7" fill="#7fd1ff"/><circle cx="172" cy="150" r="14" fill="#f5c431" stroke="#2b3a55" stroke-width="5"/>' },
    trophy: { name: "Trophy", w: 240, h: 280, svg: '<path d="M60 40H20c0 60 24 86 60 90M180 40h40c0 60-24 86-60 90" stroke="#c98a10" stroke-width="14" fill="none"/><path d="M56 16h128c4 90-20 136-64 146-44-10-68-56-64-146z" fill="#ffcf3f" stroke="#c98a10" stroke-width="6"/><path d="M120 54l11 24 26 3-19 18 5 26-23-13-23 13 5-26-19-18 26-3z" fill="#fff3c2"/><path d="M106 160h28l6 44h-40z" fill="#e0a915"/><rect x="70" y="204" width="100" height="24" rx="6" fill="#c98a10"/><rect x="54" y="228" width="132" height="42" rx="8" fill="#5b3b22"/>' },
    popcorn: { name: "Popcorn", w: 220, h: 290, svg: '<g fill="#fff3cf" stroke="#e3bb63" stroke-width="4"><circle cx="60" cy="86" r="28"/><circle cx="104" cy="62" r="32"/><circle cx="152" cy="74" r="30"/><circle cx="128" cy="38" r="24"/><circle cx="82" cy="34" r="20"/><circle cx="172" cy="100" r="20"/><circle cx="110" cy="96" r="26"/></g><path d="M30 104h160l-20 176H50z" fill="#fff"/><path d="M30 104h32l6 176H50zM94 104h32v176H98zM158 104h32l-20 176h-18z" fill="#d93025"/><path d="M30 104h160" stroke="#a81f16" stroke-width="6"/>' },
    books: { name: "Books", w: 300, h: 200, svg: '<rect x="30" y="140" width="240" height="44" rx="6" fill="#2f6fc4"/><rect x="250" y="146" width="20" height="32" fill="#fff"/><rect x="50" y="96" width="210" height="44" rx="6" fill="#d93025"/><rect x="50" y="102" width="18" height="32" fill="#fff"/><rect x="36" y="52" width="200" height="44" rx="6" fill="#2e7d4a"/><rect x="218" y="58" width="18" height="32" fill="#fff"/><path d="M70 74h110M96 118h110M70 162h120" stroke="#f5c431" stroke-width="6"/>' },
    flask: { name: "Bubbling flask", w: 220, h: 290, svg: '<path d="M84 20h52v92l64 130c10 24-4 38-24 38H44c-20 0-34-14-24-38l64-130z" fill="#e6f4ff" stroke="#33425a" stroke-width="8" stroke-linejoin="round"/><path d="M58 174h104l32 68c6 18-2 30-18 30H44c-16 0-24-12-18-30z" fill="#4fd18b"/><circle cx="88" cy="222" r="12" fill="#b8f5d2"/><circle cx="128" cy="198" r="8" fill="#b8f5d2"/><circle cx="142" cy="240" r="15" fill="#b8f5d2"/><circle cx="108" cy="140" r="7" fill="#4fd18b"/><rect x="72" y="8" width="76" height="18" rx="8" fill="#33425a"/>' },
    stars: { name: "Night sky", w: 1000, h: 700, svg: '<defs><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b1f"/><stop offset="1" stop-color="#26306b"/></linearGradient></defs><rect width="1000" height="700" fill="url(#n)"/>' + (function () { var r = 7, o = ""; function n() { r = (r * 16807) % 2147483647; return r / 2147483647; } for (var i = 0; i < 150; i++) o += '<circle cx="' + (n() * 1000).toFixed(0) + '" cy="' + (n() * 700).toFixed(0) + '" r="' + (.8 + n() * 2.4).toFixed(1) + '" fill="' + (i % 6 ? "#fff" : "#ffe9a8") + '" opacity="' + (.4 + n() * .6).toFixed(2) + '"/>'; return o; })() },
    solarsun: { name: "The Sun", w: 200, h: 200, svg: '<defs><radialGradient id="s"><stop offset="0" stop-color="#fff6b8"/><stop offset=".6" stop-color="#ffc52e"/><stop offset=".78" stop-color="#ff8a12"/><stop offset="1" stop-color="#ff8a12" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="100" r="100" fill="url(#s)"/>' },
    mercury: { name: "Mercury", w: 200, h: 200, svg: planet("#c9c2b8", "#8a827a", spots([[70, 80, 14], [120, 60, 10], [130, 120, 18], [80, 140, 12]], "#6f6861")) },
    venus: { name: "Venus", w: 200, h: 200, svg: planet("#fff0c2", "#d9a24a", bands([[40, 18, "#f3d391"], [90, 22, "#c98d3a"], [140, 16, "#f3d391"]])) },
    earth: { name: "Earth", w: 200, h: 200, svg: planet("#6fc0ff", "#1f64b8", '<path d="M30 60q30-34 66-26 12 20-8 34-4 22-24 26-6 20-18 14-20-16-16-48zM84 118q26-8 34 14 0 26-20 48-18-20-14-62zM130 50q36-10 56 20l4 50q-22 10-32-10-22-2-30-24-4-20 2-36z" fill="#4caf50"/><path d="M10 96q50-18 90-4t96-8M40 160q50 10 100-4" stroke="#fff" stroke-width="8" fill="none" opacity=".6" stroke-linecap="round"/>') },
    mars: { name: "Mars", w: 200, h: 200, svg: planet("#ff9a6b", "#b5431f", '<ellipse cx="100" cy="14" rx="36" ry="10" fill="#fff"/><path d="M30 110q60-24 140 4-50 26-140-4z" fill="#8a2f14" opacity=".55"/>') },
    jupiter: { name: "Jupiter", w: 200, h: 200, svg: planet("#ffe8c9", "#cf9a67", bands([[34, 16, "#b87945"], [66, 12, "#fff1dc"], [88, 24, "#a96638"], [130, 14, "#fff1dc"], [152, 14, "#b87945"]]) + '<ellipse cx="136" cy="126" rx="22" ry="12" fill="#c4472a"/>') },
    saturn: { name: "Saturn", w: 340, h: 200, svg: '<defs><radialGradient id="g" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff2cc"/><stop offset=".7" stop-color="#d8b36a"/><stop offset="1" stop-color="#2a2010"/></radialGradient></defs><g transform="rotate(-14 170 100)"><path d="M20 100a150 34 0 0 1 300 0" stroke="#bfa16a" stroke-width="16" fill="none"/><circle cx="170" cy="100" r="74" fill="url(#g)"/><path d="M98 84q72 12 144 0M100 118q70 12 140 0" stroke="#b98f48" stroke-width="7" fill="none" opacity=".6"/><path d="M20 100a150 34 0 0 0 300 0" stroke="#e3cb95" stroke-width="16" fill="none"/></g>' },
    uranus: { name: "Uranus", w: 200, h: 200, svg: planet("#d6fbff", "#66c2cf") },
    neptune: { name: "Neptune", w: 200, h: 200, svg: planet("#7fa8ff", "#2342b8", bands([[60, 10, "#9dbcff"], [126, 8, "#9dbcff"]]) + '<ellipse cx="76" cy="104" rx="18" ry="10" fill="#162d85"/>') }
  };

  /* ---------- one-color icons ---------- */
  A.icons = {
    heart: { name: "Heart", d: "M12 21C5 15.6 2 12.2 2 8.4 2 5.4 4.3 3 7.2 3 9.2 3 11 4.1 12 5.8 13 4.1 14.8 3 16.8 3 19.7 3 22 5.4 22 8.4c0 3.8-3 7.2-10 12.6z" },
    leaf: { name: "Leaf", d: "M21 3C10 2 3 7 3 14c0 1.6.4 3 1 4l-2 3 1.6 1 2-2.8C7 20.300 8.800 21 11 21c8 0 11-8 10-18zM6.800 17.200C9 13 12.500 10 17 8c-3.500 3-6.300 6-8 10.200-.8-.2-1.600-.5-2.200-1z" },
    bolt: { name: "Lightning", d: "M13.500 1L4 14h6.500L9 23l10.500-13.500H13z" },
    mail: { name: "Envelope", d: "M2 5h20l-10 8zM2 7.500l10 8 10-8V19H2z" },
    phone: { name: "Phone", d: "M6 2l4 1 1 5-2.500 1.800c1 2.300 3 4.300 5.700 5.700L16 13l5 1 1 4c0 2-2 4-4 4C9.500 21.500 2.500 14.500 2 6c0-2 2-4 4-4z" },
    pin: { name: "Map pin", d: "M12 1.500c4.200 0 7.500 3.200 7.500 7.400 0 5-7.500 13.600-7.500 13.600S4.500 13.900 4.500 8.900c0-4.200 3.300-7.400 7.500-7.400zM12 6a3 3 0 1 0 0 6 3 3 0 1 0 0-6z" },
    clock: { name: "Clock", d: "M12 1.500a10.500 10.500 0 1 0 0 21 10.500 10.500 0 1 0 0-21zM11 6h2v5.400l4 2.400-1 1.700-5-3z" },
    calendar: { name: "Calendar", d: "M6 1.500h2.500V4h7V1.500H18V4h4v18H2V4h4zM4.200 9.500v10.300h15.600V9.500zM6.500 12H10v3H6.500zM14 12h3.500v3H14z" },
    chip: { name: "Computer chip", d: "M7 1.500h2V5h2V1.500h2V5h2V1.500h2V5h2v2h3.500v2H19v2h3.500v2H19v2h3.500v2H19v2h-2v3.500h-2V19h-2v3.500h-2V19H9v3.500H7V19H5v-2H1.500v-2H5v-2H1.500v-2H5V9H1.500V7H5V5h2zM9 9v6h6V9z" },
    monitor: { name: "Monitor", d: "M2 3h20v14h-8l.8 3H17v1.800H7V20h2.200l.8-3H2zM4 5v10h16V5z" },
    gear: { name: "Gear", d: "M10 1.500h4l.6 3 2 .9 2.600-1.700 2.800 2.800-1.700 2.600.9 2 3 .6v4l-3 .6-.9 2 1.700 2.600-2.800 2.800-2.600-1.700-2 .9-.6 3h-4l-.6-3-2-.9-2.600 1.700L2 18.900l1.700-2.600-.9-2-1.300-.3V10l1.300-.3.900-2L2 5.100l2.800-2.800 2.600 1.700 2-.9zM12 8.200a3.800 3.800 0 1 0 0 7.600 3.800 3.800 0 1 0 0-7.600z" },
    check: { name: "Check mark", d: "M9 20.500L1.500 13l3-3L9 14.500 19.500 4l3 3z" },
    paw: { name: "Paw print", d: "M12 11c3.600 0 7 4 7 7.200 0 2-1.500 3.300-3.300 3.300-1.400 0-2.300-.6-3.700-.6s-2.300.6-3.700.6C6.500 21.500 5 20.200 5 18.200 5 15 8.400 11 12 11zM8.500 2.500c1.500 0 2.500 1.700 2.500 3.700S10 9.800 8.500 9.800 6 8.200 6 6.200s1-3.700 2.500-3.700zM15.500 2.500c1.500 0 2.500 1.700 2.500 3.700s-1 3.600-2.500 3.600S13 8.200 13 6.200s1-3.700 2.500-3.700zM3.500 8.500c1.400 0 2.300 1.400 2.300 3.100s-.9 3-2.300 3-2.300-1.300-2.300-3 .9-3.100 2.300-3.100zM20.500 8.500c1.400 0 2.300 1.400 2.300 3.100s-.9 3-2.300 3-2.300-1.300-2.300-3 .9-3.100 2.300-3.100z" },
    camera: { name: "Camera", d: "M8 4l1.500-2h5L16 4h6v16H2V4zM12 7a5 5 0 1 0 0 10 5 5 0 1 0 0-10zM12 9.200a2.800 2.800 0 1 0 0 5.600 2.800 2.800 0 1 0 0-5.600z" },
    play: { name: "Play button", d: "M12 1.500a10.500 10.500 0 1 0 0 21 10.500 10.500 0 1 0 0-21zM9.500 7l8 5-8 5z" },
    cross: { name: "Cross", d: "M10 1.500h4V7h5.500v4H14v11.500h-4V11H4.500V7H10z" },
    music: { name: "Music note", d: "M8 4l13-2.500V16a3.500 3 0 1 1-2.500-2.900V7L10.500 8.500V19A3.500 3 0 1 1 8 16.100z" }
  };

  A.SHAPES = [["rect", "Rectangle"], ["round", "Rounded box"], ["pill", "Pill"], ["circle", "Circle"], ["triangle", "Triangle"], ["diamond", "Diamond"], ["star", "Star"], ["burst", "Badge"], ["arrow", "Arrow"], ["ribbon", "Ribbon"], ["bubble", "Speech bubble"]];
  A.DECOR = [["rays", "Sun rays"], ["dots", "Dots"], ["confetti", "Confetti"], ["film", "Film strip"], ["frame", "Frame"], ["corners", "Corner marks"]];

  /* ---------- practice pictures ---------- */
  var E = window.WCS;
  function tone(c, fn) { var x = E.c2d(c), im = x.getImageData(0, 0, c.width, c.height), d = im.data; for (var i = 0; i < d.length; i += 4) { var o = fn(d[i], d[i + 1], d[i + 2]); d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2]; } x.putImageData(im, 0, 0); return c; }
  function gray(r, g, b) { return .299 * r + .587 * g + .114 * b; }
  function mix(a, b, t) { return a + (b - a) * t; }
  /* Spots are listed so the lesson can check that each one was fixed: [x, y, size] in picture pixels. */
  var CASTLE_SPOTS = [[160, 90, 15], [700, 70, 17], [330, 150, 12], [850, 180, 16]], HARBOR_SPOTS = [[120, 60, 15], [420, 90, 17], [800, 70, 14], [560, 330, 16], [880, 290, 14]];
  function blots(c, list, col) { var x = E.c2d(c); list.forEach(function (s, i) { x.fillStyle = col; x.beginPath(); x.ellipse(s[0], s[1], s[2] * .72, s[2] * .6, i, 0, 7); x.fill(); x.beginPath(); x.arc(s[0] + s[2] * .4, s[1] - s[2] * .3, s[2] * .3, 0, 7); x.fill(); }); }
  function torn(c, m) {
    var x = E.c2d(c), W = c.width, H = c.height, R = E.seeded(41), pts = [], i;
    for (i = 0; i <= 40; i++) pts.push([W * i / 40, m * (.25 + R() * .7)]);
    for (i = 0; i <= 24; i++) pts.push([W - m * (.25 + R() * .7), H * i / 24]);
    for (i = 40; i >= 0; i--) pts.push([W * i / 40, H - m * (.25 + R() * .7)]);
    for (i = 24; i >= 0; i--) pts.push([m * (.25 + R() * .7), H * i / 24]);
    var t = E.canvas(W, H), y = E.c2d(t); y.fillStyle = "#e9e0cc"; y.fillRect(0, 0, W, H);
    y.save(); y.beginPath(); pts.forEach(function (p, k) { y[k ? "lineTo" : "moveTo"](p[0], p[1]); }); y.closePath(); y.clip(); y.drawImage(c, 0, 0); y.restore();
    y.strokeStyle = "rgba(90,70,40,.35)"; y.lineWidth = 3; y.stroke();
    return t;
  }
  function backdrop(c, a, b, seed) {       // a studio backdrop that is not perfectly even, like a real one
    var o = E.canvas(c.width * 1.35, c.height * 1.12), x = E.c2d(o), g = x.createLinearGradient(0, 0, o.width, o.height);
    g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, o.width, o.height);
    var im = x.getImageData(0, 0, o.width, o.height), d = im.data, R = E.seeded(seed);
    for (var i = 0; i < d.length; i += 4) { var n = (R() - .5) * 9; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    x.putImageData(im, 0, 0); x.drawImage(c, (o.width - c.width) / 2, (o.height - c.height) / 2);
    return o;
  }
  A.practice = {
    "dark-lake": { name: "Dark lake photo", from: "photo:lake", w: 960, h: 720, make: function (c) { return tone(c, function (r, g, b) { return [r * .33, g * .33, b * .35]; }); } },
    "dim-train": { name: "Dim train photo", from: "photo:train", w: 960, h: 641, make: function (c) { return tone(c, function (r, g, b) { return [34 + r * .24, 34 + g * .24, 38 + b * .25]; }); } },
    "dull-falls": { name: "Dull waterfall photo", from: "photo:waterfall", w: 960, h: 720, make: function (c) { return tone(c, function (r, g, b) { var y = gray(r, g, b); return [58 + mix(y, r, .4) * .5, 60 + mix(y, g, .4) * .5, 66 + mix(y, b, .4) * .5]; }); } },
    "dull-island": { name: "Dull island photo", from: "photo:island", w: 960, h: 720, make: function (c) { return tone(c, function (r, g, b) { var y = gray(r, g, b); return [50 + mix(y, r, .42) * .52, 52 + mix(y, g, .42) * .52, 60 + mix(y, b, .42) * .52]; }); } },
    "old-castle": { name: "Old castle photo", from: "photo:castle", w: 960, h: 544, spots: CASTLE_SPOTS, make: function (c) { tone(c, function (r, g, b) { var y = gray(r, g, b); return [92 + mix(y, r, .5) * .46, 88 + mix(y, g, .5) * .46, 84 + mix(y, b, .5) * .46]; }); blots(c, CASTLE_SPOTS, "rgba(74,52,30,.9)"); return c; } },
    "old-harbor": { name: "Old torn photo", from: "photo:harbor", w: 960, h: 545, spots: HARBOR_SPOTS, edge: 34, make: function (c) { tone(c, function (r, g, b) { var y = gray(r, g, b); return [112 + mix(y, r, .45) * .42, 94 + mix(y, g, .45) * .42, 52 + mix(y, b, .45) * .4]; }); blots(c, HARBOR_SPOTS, "rgba(66,44,22,.9)"); return torn(c, 34); } },
    "green-robot": { name: "Robot on a green screen", from: "art:robot", w: 766, h: 784, truth: "art:robot", make: function (c) { return backdrop(c, "#3ecb5e", "#33b552", 5); } },
    "blue-rocket": { name: "Rocket on a blue backdrop", from: "art:rocket", w: 556, h: 784, truth: "art:rocket", make: function (c) { return backdrop(c, "#7ac9ff", "#66bcfa", 9); } }
  };

  /* ---------- simple templates (every word gets replaced by the student) ---------- */
  function T(o) { return E.text(Object.assign({ ph: true }, o)); }
  function S(o) { return E.shape(o); }
  function P(src, o) { return E.image(Object.assign({ src: src }, o)); }
  A.templates = [
    { id: "poster", name: "Movie poster", w: 800, h: 1200, make: function () { return E.doc({ w: 800, h: 1200, bg: "#101528", layers: [
      P("art:stars", { name: "Sky", x: 400, y: 420, w: 1200, h: 840 }), P("art:mountains", { name: "Mountains", x: 400, y: 800, w: 1000, h: 420 }), S({ name: "Dark fade", x: 400, y: 1050, w: 800, h: 300, fill: "#101528" }),
      T({ text: "MOVIE TITLE", font: "Anton", size: 120, color: "#ffffff", bold: false, x: 400, y: 980, w: 740 }), T({ text: "A short, exciting tagline goes here", font: "Nunito Sans", size: 30, color: "#ffd25e", x: 400, y: 1090, w: 680 }) ] }); } },
    { id: "flyer", name: "Event flyer", w: 816, h: 1056, make: function () { return E.doc({ w: 816, h: 1056, bg: "#fff8e6", layers: [
      S({ name: "Top band", x: 408, y: 130, w: 816, h: 260, fill: "#1f5131" }), T({ text: "EVENT NAME", font: "Fredoka", size: 92, color: "#ffffff", x: 408, y: 130, w: 740 }),
      P("art:school", { name: "Picture", x: 408, y: 470, w: 460, h: 322 }), T({ text: "Date and time", font: "Fredoka", size: 44, color: "#1f5131", x: 408, y: 720, w: 700 }), T({ text: "Place", font: "Fredoka", size: 44, color: "#1f5131", x: 408, y: 790, w: 700 }), T({ text: "One more detail people need to know", size: 30, bold: false, color: "#3a2f1c", x: 408, y: 890, w: 660 }) ] }); } },
    { id: "thumb", name: "Video thumbnail", w: 1280, h: 720, make: function () { return E.doc({ w: 1280, h: 720, bg: "#0c3c78", bg2: "#1a8fd1", layers: [
      S({ name: "Rays", shape: "rays", x: 940, y: 360, w: 1300, h: 1300, fill: "#ffffff", opacity: 14 }), P("art:volcano", { name: "Picture", x: 940, y: 400, w: 640, h: 480 }), T({ text: "BIG IDEA", font: "Anton", size: 170, bold: false, color: "#ffe14d", outline: 9, outlineColor: "#0a1c38", align: "left", x: 340, y: 340, w: 620 }) ] }); } },
    { id: "mag", name: "Magazine cover", w: 900, h: 1200, make: function () { return E.doc({ w: 900, h: 1200, bg: "#0f2b46", layers: [
      P("photo:lake", { name: "Cover photo", x: 450, y: 600, w: 1600, h: 1200 }), T({ text: "MAGAZINE", font: "Playfair Display", size: 150, color: "#ffffff", shadow: true, x: 450, y: 130, w: 880 }), T({ text: "Main story headline", font: "Playfair Display", size: 58, color: "#ffffff", shadow: true, align: "left", x: 330, y: 900, w: 540 }), T({ text: "Another story inside", size: 32, color: "#ffffff", shadow: true, align: "left", x: 330, y: 1060, w: 540 }) ] }); } },
    { id: "ad", name: "Square ad", w: 1080, h: 1080, make: function () { return E.doc({ w: 1080, h: 1080, bg: "#fff2d8", layers: [
      S({ name: "Badge", shape: "burst", x: 850, y: 230, w: 300, h: 300, fill: "#d93025" }), T({ text: "SALE", font: "Fredoka", size: 74, color: "#ffffff", x: 850, y: 230, w: 260, rot: -8 }), T({ text: "Business name", font: "Fredoka", size: 86, color: "#22304a", align: "left", x: 380, y: 200, w: 640 }), P("art:laptop", { name: "Product", x: 540, y: 580, w: 660, h: 440 }), T({ text: "Slogan", size: 54, color: "#22304a", x: 540, y: 900, w: 900 }) ] }); } },
    { id: "info", name: "Infographic", w: 800, h: 1200, make: function () { var L = [S({ name: "Title band", x: 400, y: 100, w: 800, h: 200, fill: "#22304a" }), T({ text: "Topic title", font: "Fredoka", size: 74, color: "#ffffff", x: 400, y: 100, w: 740 })]; for (var i = 0; i < 4; i++) { L.push(S({ name: "Box " + (i + 1), shape: "round", x: 400, y: 320 + i * 230, w: 720, h: 190, fill: i % 2 ? "#ffe9c7" : "#d9ecff" })); L.push(T({ text: "Fact " + (i + 1), size: 36, color: "#22304a", align: "left", x: 500, y: 320 + i * 230, w: 460 })); } return E.doc({ w: 800, h: 1200, bg: "#ffffff", layers: L }); } }
  ];
  A.SIZES = [["Movie poster", 800, 1200], ["Flyer (letter paper)", 816, 1056], ["Video thumbnail", 1280, 720], ["Magazine cover", 900, 1200], ["Square", 1080, 1080], ["Wide invitation", 1050, 750]];
})();
