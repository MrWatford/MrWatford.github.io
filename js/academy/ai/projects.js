/* Original, classroom-safe starter content. Data never contains executable source. */
(function(){
"use strict";
const mk=(id,type,title,subtitle,body,sections,theme="#1f5131",background="#fbf8f1",extra={})=>({id,type,title,subtitle,body,sections,theme,background,nav:type==="website",button:"Explore",layout:"cards",...extra});
const data=[
mk("portfolio","website","Personal Portfolio","Build a creative portfolio","Present fictional projects and skills with a clear navigation.",["About","Projects","Skills"],"#153e69","#fffdf5"),
mk("solar","website","Interactive Solar System","Journey through our solar system","Explore eight planets. Start with the four terrestrial planets, then discover the giant planets.",["Mercury","Venus","Earth","Mars","Jupiter","Saturn","Uranus","Neptune"],"#172b4e","#e8eff8"),
mk("club","website","School Club Website","Welcome to the robotics club","Discover our fictional club, learn when we meet, and explore our projects.",["Our club","Meeting schedule","Build projects"],"#236c65","#f1f7f3"),
mk("restaurant","website","Restaurant Website","The Corner Cafe","A fictional cafe with a simple menu, welcoming dining area, and opening hours.",["Breakfast","Lunch","About the cafe"],"#a85a35","#fff3e1"),
mk("museum","website","Digital Museum","Museum of Discoveries","Enter a virtual museum and explore exhibits about fossils, ecosystems, and invention.",["Fossils","Ecosystems","Inventions"],"#685326","#fdf6e6"),
mk("space","website","Space Exploration Encyclopedia","Explore missions beyond Earth","Create a reference for important milestones in space exploration.",["Moon exploration","Space stations","Telescopes"],"#263165","#edf2ff"),
mk("platformer","game","2D Platformer","Jump to the finish","Use arrow keys or touch controls to collect the stars and reach the goal.",["Jump","Collect","Finish"],"#1f5131","#d7efec",{game:"platformer",difficulty:2}),
mk("dodger","game","Space Dodger","Pilot a tiny spacecraft","Move your spacecraft away from falling meteoroids. Survive and beat your score.",["Steer","Dodge","Survive"],"#243d6c","#e4edfa",{game:"dodger",difficulty:2}),
mk("trivia","game","Trivia Game","Quick knowledge challenge","Answer science and technology questions correctly.",["Planets","Computer basics","Science"],"#236c65","#eef8ef",{game:"trivia",difficulty:2}),
mk("maze","game","Maze Adventure","Find your way to the gold flag","Move through the maze, avoid walls, and find the exit.",["Navigate","Explore","Finish"],"#775226","#fff5dc",{game:"maze",difficulty:2}),
mk("typing-race","game","Typing Racing Game","Type to reach the finish","Type each shown word correctly to move your race car.",["Accuracy","Speed","Finish"],"#153e69","#e7eefc",{game:"typing",difficulty:2}),
mk("poster","poster","Science Fair Poster","Every discovery starts with a question","Plan a project. Test your idea. Present what you learn.",["Observe","Test","Discover"],"#1f5131","#fbf8f1"),
mk("flyer","poster","School Event Flyer","Family STEM Night","Friday at 6 PM • Join the fictional event for hands-on experiments.",["Science demos","Design booth","Innovation"],"#1e6a75","#fff8df"),
mk("branding","poster","Business Logo and Branding","Green Leaf Studio","An original fictional brand for eco-friendly school supplies.",["Simple shapes","Fresh green","Clear identity"],"#2e7d4a","#edf8ea"),
mk("sports","poster","Sports Team Promotional Graphic","Go, Bay Hawks!","Support our fictional team at its next home game.",["Team spirit","Friday night","Home court"],"#9e2936","#fcefe9"),
mk("planet-slides","slides","Planet Exploration Presentation","Explore planet Earth","Describe what makes Earth suitable for life using verified information.",["Earth from space","Water and atmosphere","Protect our home"],"#1f5131","#eff9f2"),
mk("history-slides","slides","Historical Figure Report","Explore a historical figure","Organize biographical research, discoveries, and reliable sources.",["Early life","Major accomplishments","Legacy and evidence"],"#73552d","#f9f3e8"),
mk("pitch","slides","Business Pitch","A fictional business idea","Introduce a useful product, its audience, and an affordable plan.",["The problem","Our solution","Costs and next steps"],"#133e58","#e7f5fa"),
mk("technology-slides","slides","Technology Education Presentation","Use technology wisely","Explain a digital skill, demonstrate it, and summarize safe use.",["What it is","How it works","Use it responsibly"],"#493e75","#f4f1fb"),
mk("letter","document","Professional Business Letter","Dear fictional client,","Thank you for contacting our practice company. We would like to explain the next steps clearly.",["Greeting","Main message","Closing"],"#1f5131","#ffffff"),
mk("newsletter","document","School Newsletter","This month in our fictional classroom","Read the latest events, student activities, and helpful reminders.",["Class news","Upcoming events","Helpful tips"],"#1f5131","#fffdf4"),
mk("manual","document","Instruction Manual","How to organize digital files","Follow clear steps, use meaningful folder names, and check your work.",["Before you start","Step-by-step instructions","Troubleshooting"],"#235985","#f7fafc"),
mk("homework","productivity","Homework Planner","Plan your week","Create a small list of fictional assignments and mark them complete.",["Science: read the chapter","Math: practice problems","English: outline paragraph"],"#1f5131","#fbf8f1"),
mk("flashcards","productivity","Interactive Flashcard Creator","Review key science words","Click a card to reveal its definition.",["Habitat|A place where an organism lives","Gravity|An attractive force between masses","Variable|A factor that can change"],"#5a3976","#f6f1fb",{tool:"flashcards"}),
mk("organizer","productivity","Digital Classroom Organizer","Organize a fictional classroom","Track equipment and practice tasks without entering student information.",["Return microscopes","Organize books","Check computer cables"],"#236c65","#eef7f1"),
mk("budget","data","Personal Budget","Plan a fictional monthly budget","Compare spending categories and calculate the total and average.",["Food|80","Supplies|35","Savings|50","Travel|25"],"#1f5131","#f2f8ee",{unit:"USD"}),
mk("experiment","data","Science Experiment Data Analyzer","Investigate seedling growth","Practice using fictional sample measurements. Input your own actual observations instead of inventing results.",["Day 1|2","Day 2|3","Day 3|5","Day 4|7"],"#236c65","#e8f4ed",{unit:"cm"}),
mk("sports-data","data","Sports Statistics Dashboard","Analyze a fictional basketball team","Compare practice scores by game with a bar chart.",["Game 1|14","Game 2|18","Game 3|12","Game 4|21"],"#9e2936","#fcf2e9",{unit:"points"}),
mk("business-team","agent","Launch a Fictional Business","Plan a reusable water bottle startup","Build a fictional brief and divide work into clearly defined tasks.",["Research customer needs","Design a brand","Write a product page","Review the proposal"],"#2e7d4a","#f0f7ed"),
mk("educational-team","agent","Create an Educational Web Application","Build a study companion","Describe an age-appropriate learning app, create its interface, and test the requirements.",["Plan the application","Design the interface","Develop a prototype","Test the result"],"#315b8a","#ecf4fb")
];
const science=mk("science","website","Science Explorers","Discover the world around you","Start with a question, investigate carefully, and share what you learn.",["Discover","Experiment","Share"],"#1f5131","#fbf8f1");
data.forEach(p=>{let d=window.AILabContent?.content[p.id];if(d)p.details=d.slice();p.objective=window.AILabContent?.objectives[p.id]||p.subtitle});
science.details=["Choose a clear scientific question and identify useful evidence.","Use a fair test: change one variable, record observations, repeat trials when possible.","Present what the evidence shows and credit your sources."];
window.AILabProjects={data,science,types:["website","game","poster","slides","document","productivity","data","agent"]};
})();
