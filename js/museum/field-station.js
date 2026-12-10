(function () {
  "use strict";
  const sites = window.DigCatalog.sites;
  const query = new URLSearchParams(location.search).get("site");
  const key = Object.hasOwn(sites, query) ? query : "badlands";
  const site = sites[key];
  const state = window.MuseumProgress;
  const siteList = document.getElementById("dig-sites");
  const journal = document.getElementById("field-observation");
  const form = document.getElementById("field-notes-form");
  const status = document.getElementById("field-notes-status");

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
  document.getElementById("site-description").textContent = site.prompt;
  const setting = document.getElementById("site-setting");
  if (setting) setting.textContent = site.setting;
  const finds = document.getElementById("site-finds");
  if (finds) finds.textContent = site.finds.length + " specimens buried here";
  document.getElementById("journal-site").textContent = site.name;

  journal.value = (state.read().fieldNotes || {})[key] || "";
  form.hidden = false;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const notes = state.read().fieldNotes || {};
    status.textContent = state.save({ fieldNotes: { ...notes, [key]: journal.value.trim() } }) ?
      "Field notes saved on this browser." : "Browser storage is unavailable.";
  });

  const updateWorkshop = () => window.DigWorkshop.render(key);
  window.DigTray.mount(site, updateWorkshop);
  updateWorkshop();
})();
