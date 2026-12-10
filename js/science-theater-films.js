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
const scienceTheaterFilms = [
  {
    id: "coastal-seas",
    title: "Our Planet: Coastal Seas",
    url: "https://www.youtube.com/watch?v=r9PeYPHdpNo",
    poster: "https://i.ytimg.com/vi/r9PeYPHdpNo/maxresdefault.jpg",
    topic: "Marine ecosystems",
    runtime: "50 min",
    rating: "TV-PG",
    grade: "Grades 6–8",
    description: "Join David Attenborough in seagrass meadows, coral reefs, and kelp forests to see how dolphins, sharks, and sea otters shape life near the coast.",
    chapter: { label: "8th Grade · Chapter 6: A Survey of the Seas", url: "grade-8.html#chapter-6" },
    previewNote: "Reef sharks hunt fish at night (11:47–16:00). The film also discusses ocean warming, ocean acidification, coral bleaching, and marine conservation.",
    scene: {
      title: "Sea Otters and the Kelp Forest",
      url: "https://www.youtube.com/watch?v=r9PeYPHdpNo&t=1247s",
      time: "20:47–28:20",
      question: "What happens to the kelp forest when fewer sea otters are around to eat sea urchins?"
    }
  },
  {
    id: "one-planet",
    title: "Our Planet: One Planet",
    url: "https://www.youtube.com/watch?v=GfO-3Oir-qM",
    poster: "https://i.ytimg.com/vi/GfO-3Oir-qM/maxresdefault.jpg",
    topic: "Ecosystems and biodiversity",
    runtime: "50 min",
    rating: "TV-PG",
    grade: "Grades 6–8",
    description: "Follow ocean currents, seasonal rains, and migrating wildlife to see how oceans, grasslands, forests, and polar regions are connected.",
    previewNote: "Around 1:38, the narrator places the first human settlements about 10,000 years ago. The film includes animal hunts, flamingo chicks in distress, and discussion of climate change."
  },
  {
    id: "high-seas",
    title: "Our Planet: High Seas",
    url: "https://www.youtube.com/watch?v=9FqwhW0B3tY",
    poster: "https://i.ytimg.com/vi/9FqwhW0B3tY/maxresdefault.jpg",
    topic: "Open-ocean and deep-sea ecosystems",
    runtime: "49 min",
    rating: "TV-PG",
    grade: "Grades 6–8",
    description: "Follow blue whales, spinner dolphins, and deep-sea fish to see how food webs connect sunlit surface waters to the ocean depths.",
    chapter: { label: "8th Grade · Chapter 6: A Survey of the Seas", url: "grade-8.html#chapter-6" },
    previewNote: "Includes a dolphin chase, seabirds feeding on a carcass (30:29), and discussion of shark finning (around 38:00). At 24:07, the narrator describes the chimaera as an ancient relative of sharks. Discernment at 28:36: The narrator says some deep-sea reefs may be 40,000 years old. In this classroom, we take a young-earth Christian view: based on our reading of the Bible’s account, we believe Earth is no more than 10,000 years old.",
    scene: {
      title: "Life in the Deep Ocean",
      url: "https://www.youtube.com/watch?v=9FqwhW0B3tY&t=1084s",
      time: "18:04–24:05",
      question: "How do deep-sea animals find food where little or no sunlight reaches?"
    }
  }
];
