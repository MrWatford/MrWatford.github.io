/* Add films inside the array in the order they should appear. The first film
   is featured. Only id, title, and url are required.

   Use a short, unique id with lowercase letters, numbers, and hyphens.
   To link to a film from a chapter, use movie-theater.html#film-your-id.
   Use the publisher's viewing link. For scene.url, use the publisher's
   timestamped share link. Students use scene.time to see when to stop.
   Local poster and chapter paths are relative to science/movie-theater.html.

   Entry format:
   {
     id: "your-id",
     title: "Film title",
     url: "https://...",
     poster: "../images/science/your-poster.jpg",
     topic: "Science topic",
     runtime: "50 min",
     rating: "TV-PG",
     grade: "Grades 6–8",
     description: "A short description for students.",
     chapter: { label: "8th Grade · Chapter 6", url: "grade-8.html#chapter-6" },
     previewNote: "Anything students or families should know before watching.",
     scene: {
       title: "Scene title",
       url: "https://...",
       time: "12:30–19:15",
       question: "One question students can answer from the scene."
     }
   },
*/
const scienceTheaterFilms = [];
