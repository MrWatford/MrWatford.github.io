(() => {
  const films = scienceTheaterFilms.filter(({ id, title, url }) =>
    typeof id === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) &&
    title && typeof url === "string" && url.startsWith("https://")
  );
  if (films.length === 0) return;

  const template = document.querySelector("#theater-film-template");
  const featuredFilm = document.querySelector("#theater-feature");
  const filmGrid = document.querySelector("#theater-films");

  films.forEach((film, index) => {
    const card = template.content.firstElementChild.cloneNode(true);
    const isFeatured = index === 0;
    const title = card.querySelector("h3");
    const watch = card.querySelector(".theater-watch");
    const poster = card.querySelector(".theater-poster");

    card.id = `film-${film.id}`;
    title.textContent = film.title;
    watch.href = film.url;
    watch.setAttribute("aria-label", `Watch full film: ${film.title}`);
    card.querySelector(".theater-feature-label").hidden = !isFeatured;

    function showText(selector, value) {
      if (!value) return;
      const field = card.querySelector(selector);
      field.textContent = value;
      field.hidden = false;
    }

    showText(".theater-meta", [film.topic, film.runtime, film.rating, film.grade].filter(Boolean).join(" · "));
    showText(".theater-description", film.description);

    if (film.poster) {
      const image = poster.querySelector("img");
      image.addEventListener("error", () => { poster.hidden = true; }, { once: true });
      image.src = film.poster;
      poster.hidden = false;
    }

    if (film.chapter?.label && film.chapter.url) {
      const chapter = card.querySelector(".theater-chapter");
      const link = chapter.querySelector("a");
      link.href = film.chapter.url;
      link.textContent = film.chapter.label;
      chapter.hidden = false;
    }

    if (film.previewNote) {
      const note = card.querySelector(".theater-preview");
      note.querySelector("span").textContent = film.previewNote;
      note.hidden = false;
    }

    if (film.scene?.title && film.scene.url?.startsWith("https://")) {
      const scene = card.querySelector(".theater-scene");
      const link = scene.querySelector(".theater-scene-link");
      link.href = film.scene.url;
      link.textContent = film.scene.title;
      showText(".theater-scene-time", film.scene.time);
      if (film.scene.question) {
        const question = scene.querySelector(".theater-question");
        question.querySelector("span").textContent = film.scene.question;
        question.hidden = false;
      }
      scene.hidden = false;
    }

    (isFeatured ? featuredFilm : filmGrid).append(card);
  });

  document.querySelector("#theater-empty").hidden = true;
  featuredFilm.hidden = false;
  filmGrid.hidden = films.length < 2;

  const target = document.getElementById(location.hash.slice(1));
  if (target?.classList.contains("theater-film")) {
    requestAnimationFrame(() => target.scrollIntoView({ behavior: "instant" }));
  }
})();
