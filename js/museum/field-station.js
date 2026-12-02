(function () {
  "use strict";
  const sites = window.DigCatalog.sites;
  const query = new URLSearchParams(location.search).get("site");
  const key = Object.hasOwn(sites, query) ? query : "badlands";
  const site = sites[key];
  const state = window.MuseumProgress;
  const siteList = document.getElementById("dig-sites");
  const list = document.getElementById("field-records");
  const journal = document.getElementById("field-observation");
  const form = document.getElementById("field-notes-form");
  const status = document.getElementById("field-notes-status");
  const practice = document.getElementById("dig-original");

  Object.values(sites).forEach((entry) => {
    const a = document.createElement("a");
    a.href = "?site=" + entry.key + "#site-briefing";
    if (entry.key === key) a.setAttribute("aria-current", "page");
    const thumbnail = document.createElement("img");
    thumbnail.alt = "";
    thumbnail.src = entry.image;
    thumbnail.width = 108; thumbnail.height = 38;
    const label = document.createElement("span");
    label.textContent = entry.name;
    a.append(thumbnail, label);
    siteList.append(a);
  });
  const current = siteList.querySelector('[aria-current="page"]');
  if (current && current.offsetLeft + current.offsetWidth > siteList.clientWidth) {
    siteList.scrollLeft = current.offsetLeft;
  }
  document.getElementById("site-name").textContent = site.name;
  document.getElementById("site-description").textContent = site.setting + " · " + site.prompt;
  document.getElementById("journal-site").textContent = site.name;

  journal.value = (state.read().fieldNotes || {})[key] || "";
  form.hidden = false;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const notes = state.read().fieldNotes || {};
    status.textContent = state.save({ fieldNotes: { ...notes, [key]: journal.value.trim() } }) ?
      "Field note saved on this browser." : "Browser storage is unavailable.";
  });

  function renderPracticeFinds() {
    const finds = state.read().practiceFinds || [];
    list.replaceChildren(...(finds.length ? finds : ["Complete an original practice dig to add an entry here."])
      .map((name) => window.MuseumUI.el("li", "", name)));
  }
  window.MuseumActivities.dinosaurs(practice);
  if (query && Number.isInteger(site.practice)) practice.querySelectorAll(".mu-btn-row button")[site.practice]?.click();
  practice.addEventListener("museum-discovery", (event) => {
    const finds = state.read().practiceFinds || [];
    if (!finds.includes(event.detail.name)) state.save({ practiceFinds: [...finds, event.detail.name] });
    renderPracticeFinds();
  });
  renderPracticeFinds();
  window.addEventListener("pageshow", renderPracticeFinds);
  const updateWorkshop = () => window.DigWorkshop.render(key);
  window.DigTray.mount(site, updateWorkshop);
  updateWorkshop();
})();
