window.WS_SHEETS = {
"app": "Sheets", "dept": "Google Sheets Academy", "icon": "📗",
"lessons": [
{
 "id": "sheets-01", "n": 1, "title": "Classroom Supply Inventory", "project": "Count the classroom supplies and add them up with your first formula.", "level": 1, "minutes": 30, "xp": 30,
 "scenario": "<p>Mr. Watford needs to know how many supplies are in the classroom cabinet. Finish the inventory list, make it easy to read, and let the spreadsheet add up the total for you.</p>",
 "skills": ["Rows and columns", "Cell references", "Data entry", "Bold and fill color", "Column width", "SUM"],
 "starter": { "file": "lesson-01-supply-inventory.xlsx", "label": "Download the starter spreadsheet (.xlsx)" },
 "before": { "kind": "grid", "head": true, "cols": [120, 90], "rows": [["Supply", "Quantity"], ["Pencils", 48], ["Glue sticks", 20], ["Markers", 36], ["Scissors", 12], ["Rulers", 24], ["", ""], ["", ""]] },
 "after": { "kind": "grid", "head": true, "cols": [150, 90], "rows": [[{ "v": "Supply", "fill": "#cfe2f3" }, { "v": "Quantity", "fill": "#cfe2f3" }], ["Pencils", 48], ["Glue sticks", 20], ["Markers", 36], ["Scissors", 12], ["Rulers", 24], ["Notebooks", 30], [{ "v": "Total", "b": true }, { "v": 170, "b": true, "f": "=SUM(B2:B7)" }]] },
 "steps": [
  { "t": "Open the starter file in Google Sheets.", "how": "<p>Use the <b>Get started</b> box above to download the file and open it in Google Sheets. Notice the <b>columns</b> (A, B, C… across the top) and <b>rows</b> (1, 2, 3… down the side).</p>" },
  { "t": "Add a new supply.", "how": "<p>Click cell <b>A7</b> (column A, row 7). Type <code>Notebooks</code> and press <b>Tab</b> to move right. Type <code>30</code> and press <b>Enter</b>.</p>", "tip": "Every cell has an address made of its column letter and row number, like A7. That's its <b>cell reference</b>." },
  { "t": "Make the header row stand out.", "how": "<p>Select <b>A1:B1</b> (click A1, then drag to B1). Press <b>Ctrl+B</b> (Cmd+B on a Mac) to make it bold. Then click the paint bucket (<b>Fill color</b>) and pick a light color.</p>" },
  { "t": "Widen column A.", "how": "<p>Put your mouse on the line between the <b>A</b> and <b>B</b> column letters at the top. When the pointer changes to ↔, drag right until \"Glue sticks\" fits easily.</p>" },
  { "t": "Add a total with SUM.", "how": "<p>In <b>A8</b>, type <code>Total</code>. In <b>B8</b>, type <code>=SUM(B2:B7)</code> and press Enter. The answer should be <b>170</b>.</p>", "tip": "Every formula starts with an equals sign <code>=</code>. <code>B2:B7</code> means \"B2 through B7.\"" },
  { "t": "See why formulas are better than typing the answer.", "how": "<p>Change Pencils from 48 to <code>50</code>. Watch the total change to 172 by itself! Then change it back to 48.</p>", "tip": "If you had typed 170 by hand, it wouldn't update. That's the difference between entering a <b>number</b> and creating a <b>formula</b>." },
  { "t": "Name your file.", "how": "<p>Click the file name at the top left and change it to <code>Lesson 1 - Supply Inventory</code>.</p>" }
 ],
 "checklist": ["Notebooks (30) is in row 7.", "The header row is bold with a fill color.", "Column A is wide enough to read every supply.", "B8 uses =SUM(B2:B7) and shows 170.", "The file is named Lesson 1 - Supply Inventory."],
 "rubric": [["Data entry", "New row typed correctly in the right cells.", "Typed with one small mistake.", "Missing or in the wrong place."], ["Formatting", "Header bold + fill, column widened.", "Two of the three done.", "Little or no formatting."], ["Formula", "SUM formula gives the correct total.", "Total is correct but typed, not a formula.", "No total, or it's wrong."], ["File name", "Named exactly as asked.", "Named, but not as asked.", "Still \"Untitled\" or the starter name."]],
 "turnIn": "Share the spreadsheet with Mr. Watford or download it (File → Download → Microsoft Excel), whichever he asks for."
},
{
 "id": "sheets-02", "n": 2, "title": "Weekly School Schedule", "project": "Turn a plain grid into a colorful, easy-to-read weekly schedule.", "level": 1, "minutes": 30, "xp": 30,
 "scenario": "<p>Make a weekly class schedule. You can use your real class subjects (no names or personal details needed) or make up a schedule for a pretend student. The goal is a schedule anyone can read at a glance.</p>",
 "skills": ["Inserting rows", "Merging cells", "Fill colors", "Borders", "Alignment", "Freezing rows"],
 "starter": { "file": "lesson-02-weekly-schedule.xlsx", "label": "Download the starter spreadsheet (.xlsx)" },
 "before": { "kind": "grid", "head": true, "cols": [60, 90, 80, 80, 80, 80, 80], "rows": [["Period", "Time", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], [1, "8:00–8:50", "", "", "", "", ""], [2, "8:55–9:45", "", "", "", "", ""], [3, "9:50–10:40", "", "", "", "", ""], [4, "10:45–11:35", "", "", "", "", ""], ["Lunch", "11:40–12:10", "", "", "", "", ""], [5, "12:15–1:05", "", "", "", "", ""], [6, "1:10–2:00", "", "", "", "", ""]] },
 "after": { "kind": "grid", "cols": [60, 90, 80, 80, 80, 80, 80], "rows": [[{ "v": "My Weekly Schedule", "span": 7, "b": true, "align": "center", "fill": "#cfe2f3", "size": 15 }], [{ "v": "Period", "b": true, "align": "center", "border": true }, { "v": "Time", "b": true, "align": "center", "border": true }, { "v": "Monday", "b": true, "align": "center", "border": true }, { "v": "Tuesday", "b": true, "align": "center", "border": true }, { "v": "Wednesday", "b": true, "align": "center", "border": true }, { "v": "Thursday", "b": true, "align": "center", "border": true }, { "v": "Friday", "b": true, "align": "center", "border": true }],
   [{ "v": 1, "align": "center", "border": true }, { "v": "8:00–8:50", "border": true }, { "v": "Bible", "fill": "#fff2cc", "align": "center", "border": true }, { "v": "Bible", "fill": "#fff2cc", "align": "center", "border": true }, { "v": "Bible", "fill": "#fff2cc", "align": "center", "border": true }, { "v": "Bible", "fill": "#fff2cc", "align": "center", "border": true }, { "v": "Bible", "fill": "#fff2cc", "align": "center", "border": true }],
   [{ "v": 2, "align": "center", "border": true }, { "v": "8:55–9:45", "border": true }, { "v": "Math", "fill": "#d9ead3", "align": "center", "border": true }, { "v": "Math", "fill": "#d9ead3", "align": "center", "border": true }, { "v": "Math", "fill": "#d9ead3", "align": "center", "border": true }, { "v": "Math", "fill": "#d9ead3", "align": "center", "border": true }, { "v": "Math", "fill": "#d9ead3", "align": "center", "border": true }],
   [{ "v": 3, "align": "center", "border": true }, { "v": "9:50–10:40", "border": true }, { "v": "English", "fill": "#f4cccc", "align": "center", "border": true }, { "v": "English", "fill": "#f4cccc", "align": "center", "border": true }, { "v": "English", "fill": "#f4cccc", "align": "center", "border": true }, { "v": "English", "fill": "#f4cccc", "align": "center", "border": true }, { "v": "English", "fill": "#f4cccc", "align": "center", "border": true }],
   [{ "v": 4, "align": "center", "border": true }, { "v": "10:45–11:35", "border": true }, { "v": "Science", "fill": "#cfe2f3", "align": "center", "border": true }, { "v": "History", "fill": "#ead1dc", "align": "center", "border": true }, { "v": "Science", "fill": "#cfe2f3", "align": "center", "border": true }, { "v": "History", "fill": "#ead1dc", "align": "center", "border": true }, { "v": "Science", "fill": "#cfe2f3", "align": "center", "border": true }],
   [{ "v": "Lunch", "align": "center", "border": true, "i": true }, { "v": "11:40–12:10", "border": true }, { "v": "Lunch", "span": 5, "align": "center", "i": true, "fill": "#eeeeee", "border": true }],
   [{ "v": 5, "align": "center", "border": true }, { "v": "12:15–1:05", "border": true }, { "v": "Typing", "fill": "#d0e0e3", "align": "center", "border": true }, { "v": "Typing", "fill": "#d0e0e3", "align": "center", "border": true }, { "v": "Typing", "fill": "#d0e0e3", "align": "center", "border": true }, { "v": "Typing", "fill": "#d0e0e3", "align": "center", "border": true }, { "v": "Typing", "fill": "#d0e0e3", "align": "center", "border": true }],
   [{ "v": 6, "align": "center", "border": true }, { "v": "1:10–2:00", "border": true }, { "v": "PE", "fill": "#fce5cd", "align": "center", "border": true }, { "v": "Music", "fill": "#d9d2e9", "align": "center", "border": true }, { "v": "PE", "fill": "#fce5cd", "align": "center", "border": true }, { "v": "Music", "fill": "#d9d2e9", "align": "center", "border": true }, { "v": "PE", "fill": "#fce5cd", "align": "center", "border": true }]] },
 "steps": [
  { "t": "Open the starter file in Google Sheets.", "how": "<p>Look at the grid: periods go down column A, days go across row 1.</p>" },
  { "t": "Add a title row.", "how": "<p>Right-click the <b>1</b> at the left of row 1 and choose <b>Insert 1 row above</b>. In the new A1, type <code>My Weekly Schedule</code>.</p>" },
  { "t": "Merge the title across the table.", "how": "<p>Select <b>A1:G1</b>, then click <b>Format → Merge cells → Merge all</b>. Center it, make it bold, and make the font bigger (try 14).</p>" },
  { "t": "Fill in the classes.", "how": "<p>Type a subject in each cell for Monday through Friday. Copy repeated subjects with <b>Ctrl+C</b> and <b>Ctrl+V</b> to save time.</p>", "tip": "Select a cell and drag its little blue square (the fill handle) to the right to copy it across." },
  { "t": "Color-code each subject.", "how": "<p>Give each subject its own <b>fill color</b> (Bible always yellow, Math always green, and so on). Use light colors so the words stay readable.</p>" },
  { "t": "Add borders and center everything.", "how": "<p>Select the whole schedule (A2:G9). Click the <b>Borders</b> button and choose <b>all borders</b>. Then click <b>Align → Center</b>.</p>" },
  { "t": "Freeze the heading rows.", "how": "<p>Click <b>View → Freeze → 2 rows</b>. Now the title and days stay put when you scroll.</p>" },
  { "t": "Name your file.", "how": "<p>Rename it <code>Lesson 2 - Weekly Schedule</code>.</p>" }
 ],
 "checklist": ["A merged, bold, centered title is at the top.", "Every class period has a subject for each day.", "Each subject always uses the same light fill color.", "The schedule has borders and centered text.", "The top two rows are frozen."],
 "rubric": [["Content", "Every cell filled in sensibly.", "One or two cells missing.", "Many empty cells."], ["Title and merging", "Title merged, centered, bold, larger.", "Title present but not merged or styled.", "No title."], ["Color coding", "Consistent, readable colors for every subject.", "Colors used but not consistent.", "No color coding."], ["Borders, alignment, freeze", "All three done.", "Two done.", "One or none."]],
 "turnIn": "Share the spreadsheet with Mr. Watford, or follow the turn-in directions he gives in class."
},
{
 "id": "sheets-03", "n": 3, "title": "Grocery Store Shopping List", "project": "Multiply price × quantity, fill formulas down, and total the grocery bill.", "level": 2, "minutes": 35, "xp": 30,
 "scenario": "<p>The Lighthouse youth group is buying snacks for a service day. Figure out the cost of each item and the total bill, and format the money so it looks like money.</p>",
 "skills": ["Multiplication formulas", "Fill handle", "Relative references", "SUM", "Currency format"],
 "starter": { "file": "lesson-03-grocery-list.xlsx", "label": "Download the starter spreadsheet (.xlsx)" },
 "before": { "kind": "grid", "head": true, "cols": [110, 80, 90, 90], "rows": [["Item", "Quantity", "Price each", "Cost"], ["Apples", 6, 0.5, ""], ["Bread", 1, 2.25, ""], ["Milk", 2, 3.1, ""], ["Eggs (dozen)", 1, 2.89, ""], ["Cheese", 1, 4.75, ""], ["Bananas", 5, 0.25, ""], ["Total", "", "", ""]] },
 "after": { "kind": "grid", "head": true, "cols": [110, 80, 90, 90], "rows": [[{ "v": "Item", "fill": "#d9ead3" }, { "v": "Quantity", "fill": "#d9ead3" }, { "v": "Price each", "fill": "#d9ead3" }, { "v": "Cost", "fill": "#d9ead3" }], ["Apples", 6, { "v": 0.5, "money": true }, { "v": 3, "money": true, "f": "=B2*C2" }], ["Bread", 1, { "v": 2.25, "money": true }, { "v": 2.25, "money": true, "f": "=B3*C3" }], ["Milk", 2, { "v": 3.1, "money": true }, { "v": 6.2, "money": true, "f": "=B4*C4" }], ["Eggs (dozen)", 1, { "v": 2.89, "money": true }, { "v": 2.89, "money": true, "f": "=B5*C5" }], ["Cheese", 1, { "v": 4.75, "money": true }, { "v": 4.75, "money": true, "f": "=B6*C6" }], ["Bananas", 5, { "v": 0.25, "money": true }, { "v": 1.25, "money": true, "f": "=B7*C7" }], [{ "v": "Total", "b": true }, "", "", { "v": 20.34, "money": true, "b": true, "f": "=SUM(D2:D7)" }]] },
 "steps": [
  { "t": "Open the starter file.", "how": "<p>Columns are Item, Quantity, Price each, and Cost. Cost is empty. That's your job!</p>" },
  { "t": "Write the first cost formula.", "how": "<p>Click <b>D2</b> and type <code>=B2*C2</code>, then press Enter. The <code>*</code> means multiply. Apples should cost <b>3</b>.</p>" },
  { "t": "Fill the formula down.", "how": "<p>Click D2 again. Drag the small blue square in its bottom-right corner down to <b>D7</b>. Each row now has its own formula!</p>", "tip": "Click D5 and look at the formula bar: it says <code>=B5*C5</code>. The references moved down with the row. That's called a <b>relative reference</b>." },
  { "t": "Total the bill.", "how": "<p>In <b>D8</b>, type <code>=SUM(D2:D7)</code>. The total should be <b>20.34</b>.</p>" },
  { "t": "Format money as currency.", "how": "<p>Select <b>C2:D8</b>. Click the <b>$</b> button in the toolbar (Format as currency). Now every amount shows a dollar sign and two decimal places.</p>" },
  { "t": "Make it easy to read.", "how": "<p>Bold and color the header row, and bold the Total row.</p>" },
  { "t": "Try a change.", "how": "<p>Change Bananas to 6. The cost and total update automatically. (Change it back to 5.)</p>" },
  { "t": "Name your file.", "how": "<p>Rename it <code>Lesson 3 - Grocery List</code>.</p>" }
 ],
 "checklist": ["Every Cost cell is a formula (=B?*C?), not a typed number.", "D8 totals the costs with SUM and shows $20.34.", "Prices and costs are formatted as currency.", "Header and total rows are bold."],
 "rubric": [["Cost formulas", "All six use multiplication formulas.", "Most are formulas, or one is wrong.", "Typed by hand or missing."], ["Total", "SUM formula, correct total.", "Correct total, typed by hand.", "Missing or wrong."], ["Currency format", "All money cells formatted.", "Some formatted.", "None formatted."], ["Readability", "Header and total bold/colored, columns fit.", "Partly formatted.", "Unformatted."]],
 "turnIn": "Share the spreadsheet with Mr. Watford, or follow the turn-in directions he gives in class."
},
{
 "id": "sheets-04", "n": 4, "title": "Fictional Student Grade Calculator", "project": "Use AVERAGE, MIN, and MAX to calculate grades for a pretend class.", "level": 2, "minutes": 35, "xp": 30,
 "scenario": "<p>A pretend teacher needs help with the gradebook. Every name and score here is made up. Calculate each student's average, the class average, and the highest and lowest averages.</p>",
 "skills": ["AVERAGE", "MIN and MAX", "Filling formulas", "Decimal places"],
 "starter": { "file": "lesson-04-grade-calculator.xlsx", "label": "Download the starter spreadsheet (.xlsx)" },
 "before": { "kind": "grid", "head": true, "cols": [90, 65, 65, 65, 65, 80], "rows": [["Student", "Quiz 1", "Quiz 2", "Test 1", "Test 2", "Average"], ["Avery", 88, 92, 85, 90, ""], ["Blake", 76, 81, 79, 84, ""], ["Casey", 95, 98, 92, 96, ""], ["Dana", 68, 72, 75, 70, ""], ["Emerson", 84, 80, 88, 86, ""], ["Finley", 91, 87, 93, 89, ""], ["", "", "", "", "", ""], ["Class average", "", "", "", "", ""], ["Highest", "", "", "", "", ""], ["Lowest", "", "", "", "", ""]] },
 "after": { "kind": "grid", "head": true, "cols": [110, 65, 65, 65, 65, 80], "rows": [[{ "v": "Student", "fill": "#fff2cc" }, { "v": "Quiz 1", "fill": "#fff2cc" }, { "v": "Quiz 2", "fill": "#fff2cc" }, { "v": "Test 1", "fill": "#fff2cc" }, { "v": "Test 2", "fill": "#fff2cc" }, { "v": "Average", "fill": "#fff2cc" }], ["Avery", 88, 92, 85, 90, { "v": 88.8, "f": "=AVERAGE(B2:E2)" }], ["Blake", 76, 81, 79, 84, { "v": 80.0, "f": "=AVERAGE(B3:E3)" }], ["Casey", 95, 98, 92, 96, { "v": 95.3, "f": "=AVERAGE(B4:E4)" }], ["Dana", 68, 72, 75, 70, { "v": 71.3, "f": "=AVERAGE(B5:E5)" }], ["Emerson", 84, 80, 88, 86, { "v": 84.5, "f": "=AVERAGE(B6:E6)" }], ["Finley", 91, 87, 93, 89, { "v": 90.0, "f": "=AVERAGE(B7:E7)" }], ["", "", "", "", "", ""], [{ "v": "Class average", "b": true }, "", "", "", "", { "v": 85.0, "b": true, "f": "=AVERAGE(F2:F7)" }], [{ "v": "Highest", "b": true }, "", "", "", "", { "v": 95.3, "f": "=MAX(F2:F7)" }], [{ "v": "Lowest", "b": true }, "", "", "", "", { "v": 71.3, "f": "=MIN(F2:F7)" }]] },
 "steps": [
  { "t": "Open the starter file.", "how": "<p>Remember: these are pretend students. Real grades are private and never go in a class project.</p>" },
  { "t": "Average the first student.", "how": "<p>In <b>F2</b>, type <code>=AVERAGE(B2:E2)</code>. Avery's average is <b>88.75</b>.</p>" },
  { "t": "Fill the averages down.", "how": "<p>Drag F2's fill handle down to <b>F7</b>.</p>" },
  { "t": "Find the class average.", "how": "<p>In <b>F9</b>, type <code>=AVERAGE(F2:F7)</code>.</p>" },
  { "t": "Find the highest and lowest averages.", "how": "<p>In <b>F10</b>, type <code>=MAX(F2:F7)</code>. In <b>F11</b>, type <code>=MIN(F2:F7)</code>.</p>" },
  { "t": "Show one decimal place.", "how": "<p>Select <b>F2:F11</b>. Use the <b>.0←</b> (decrease decimal places) button until each shows one decimal, like 88.8.</p>", "tip": "Changing decimal places only changes how the number <i>looks</i>. Sheets still remembers 88.75 underneath." },
  { "t": "Format the gradebook.", "how": "<p>Bold the header and labels, add a fill to the header row, and widen column A.</p>" },
  { "t": "Name your file.", "how": "<p>Rename it <code>Lesson 4 - Grade Calculator</code>.</p>" }
 ],
 "checklist": ["F2:F7 use AVERAGE formulas.", "Class average, highest, and lowest use AVERAGE, MAX, and MIN.", "Averages show one decimal place.", "Headers and labels are bold."],
 "rubric": [["AVERAGE formulas", "All student averages correct.", "Most correct.", "Missing or typed by hand."], ["Class stats", "Class average, MAX, and MIN all correct.", "Two of three.", "One or none."], ["Number format", "One decimal place everywhere.", "Inconsistent decimals.", "Not formatted."], ["Readability", "Clear headers, labels, widths.", "Partly formatted.", "Unformatted."]],
 "turnIn": "Share the spreadsheet with Mr. Watford, or follow the turn-in directions he gives in class."
},
{
 "id": "sheets-05", "n": 5, "title": "Zoo Animal Database", "project": "Sort and filter a table to answer questions about zoo animals.", "level": 2, "minutes": 35, "xp": 30,
 "scenario": "<p>The (pretend) Gulf Coast Zoo keeps a list of its animals. Use sorting and filters to answer the zookeeper's questions, and write your answers on the sheet.</p>",
 "skills": ["Sorting", "Filtering", "Freezing the header", "Reading data"],
 "starter": { "file": "lesson-05-zoo-database.xlsx", "label": "Download the starter spreadsheet (.xlsx)" },
 "before": { "kind": "grid", "head": true, "cols": [120, 80, 90, 95, 60], "rows": [["Animal", "Type", "Diet", "Weight (lb)", "Age"], ["Lion", "Mammal", "Carnivore", 420, 8], ["Giraffe", "Mammal", "Herbivore", 1800, 12], ["Penguin", "Bird", "Carnivore", 50, 6], ["Elephant", "Mammal", "Herbivore", 9000, 30], ["Tortoise", "Reptile", "Herbivore", 500, 80], ["Flamingo", "Bird", "Omnivore", 6, 15], ["Zebra", "Mammal", "Herbivore", 770, 10], ["Komodo dragon", "Reptile", "Carnivore", 150, 20], ["Gorilla", "Mammal", "Herbivore", 400, 25], ["Snowy owl", "Bird", "Carnivore", 4, 7]] },
 "after": { "kind": "grid", "head": true, "cols": [120, 80, 90, 95, 60], "rows": [[{ "v": "Animal ▾", "fill": "#d9ead3" }, { "v": "Type ▾", "fill": "#d9ead3" }, { "v": "Diet ▾", "fill": "#d9ead3" }, { "v": "Weight (lb) ▾", "fill": "#d9ead3" }, { "v": "Age ▾", "fill": "#d9ead3" }], ["Elephant", "Mammal", "Herbivore", 9000, 30], ["Giraffe", "Mammal", "Herbivore", 1800, 12], ["Zebra", "Mammal", "Herbivore", 770, 10], ["Tortoise", "Reptile", "Herbivore", 500, 80], ["Lion", "Mammal", "Carnivore", 420, 8], ["Gorilla", "Mammal", "Herbivore", 400, 25], ["Komodo dragon", "Reptile", "Carnivore", 150, 20], ["Penguin", "Bird", "Carnivore", 50, 6], ["Flamingo", "Bird", "Omnivore", 6, 15], ["Snowy owl", "Bird", "Carnivore", 4, 7]] },
 "afterNote": "(sorted from heaviest to lightest, with filter buttons in the header).",
 "steps": [
  { "t": "Open the starter file and freeze the header.", "how": "<p>Click <b>View → Freeze → 1 row</b> so the column names stay visible.</p>" },
  { "t": "Sort A→Z by animal name.", "how": "<p>Click any cell in column A. Choose <b>Data → Sort sheet → Sort sheet by column A (A to Z)</b>.</p>", "tip": "Because row 1 is frozen, Sheets keeps the header at the top when it sorts." },
  { "t": "Sort by weight, heaviest first.", "how": "<p>Click a cell in column D. Choose <b>Data → Sort sheet → Sort sheet by column D (Z to A)</b>. Z→A puts the biggest numbers first.</p>" },
  { "t": "Turn on filters.", "how": "<p>Select the table and click <b>Data → Create a filter</b>. Filter buttons appear in each header.</p>" },
  { "t": "Show only the birds.", "how": "<p>Click the filter button on <b>Type</b>, uncheck everything except <b>Bird</b>, and click OK. How many birds are there?</p>" },
  { "t": "Answer the zookeeper's questions.", "how": "<p>In cell <b>G1</b> type <code>Answers</code>. Below it, answer: <b>(1)</b> Heaviest animal? <b>(2)</b> How many reptiles? <b>(3)</b> Oldest animal? <b>(4)</b> How many herbivores?</p>", "tip": "Use filters and sorting to find each answer. Clear a filter by choosing <b>Select all</b> again." },
  { "t": "Clear the filter and name your file.", "how": "<p>Set the Type filter back to <b>Select all</b>, keep the weight sort, and rename the file <code>Lesson 5 - Zoo Database</code>.</p>" }
 ],
 "checklist": ["Row 1 is frozen.", "The table is sorted heaviest to lightest.", "The table has filter buttons, with every row showing.", "Four answers are written in column G."],
 "rubric": [["Sorting", "Sorted correctly by weight, rows kept together.", "Sorted, but by the wrong column.", "Not sorted or rows mixed up."], ["Filtering", "Filter created and used correctly.", "Filter created but not cleared.", "No filter."], ["Answers", "All 4 answers correct.", "2–3 correct.", "0–1 correct."], ["Freeze + name", "Header frozen, file named.", "One of the two.", "Neither."]],
 "turnIn": "Share the spreadsheet with Mr. Watford, or follow the turn-in directions he gives in class."
},
{
 "id": "sheets-06", "n": 6, "title": "Science Experiment Data", "project": "Average plant-growth data and show the results in a chart.", "level": 3, "minutes": 40, "xp": 30,
 "scenario": "<p>A (pretend) science class grew bean plants in sunlight, shade, and darkness and measured them every other day. God designed plants to use light to grow. Your job is to show what the data says with averages, growth, and a chart.</p>",
 "skills": ["AVERAGE", "Subtraction formulas", "Charts", "Chart titles and labels"],
 "starter": { "file": "lesson-06-plant-experiment.xlsx", "label": "Download the starter spreadsheet (.xlsx)" },
 "before": { "kind": "grid", "head": true, "cols": [90, 95, 80, 80], "rows": [["Day", "Sunlight (cm)", "Shade (cm)", "Dark (cm)"], ["Day 1", 2.0, 2.0, 2.0], ["Day 3", 3.5, 2.8, 2.1], ["Day 5", 5.2, 3.6, 2.3], ["Day 7", 7.0, 4.3, 2.4], ["Day 9", 8.9, 5.1, 2.5], ["Average", "", "", ""], ["Total growth", "", "", ""]] },
 "after": { "kind": "grid", "head": true, "cols": [100, 95, 80, 80], "rows": [[{ "v": "Day", "fill": "#d9ead3" }, { "v": "Sunlight (cm)", "fill": "#d9ead3" }, { "v": "Shade (cm)", "fill": "#d9ead3" }, { "v": "Dark (cm)", "fill": "#d9ead3" }], ["Day 1", 2.0, 2.0, 2.0], ["Day 3", 3.5, 2.8, 2.1], ["Day 5", 5.2, 3.6, 2.3], ["Day 7", 7.0, 4.3, 2.4], ["Day 9", 8.9, 5.1, 2.5], [{ "v": "Average", "b": true }, { "v": 5.32, "f": "=AVERAGE(B2:B6)" }, { "v": 3.56, "f": "=AVERAGE(C2:C6)" }, { "v": 2.26, "f": "=AVERAGE(D2:D6)" }], [{ "v": "Total growth", "b": true }, { "v": 6.9, "f": "=B6-B2" }, { "v": 3.1, "f": "=C6-C2" }, { "v": 0.5, "f": "=D6-D2" }]], "chart": { "title": "Total growth (cm)", "labels": ["Sunlight", "Shade", "Dark"], "values": [6.9, 3.1, 0.5], "color": "#34a853" } },
 "steps": [
  { "t": "Open the starter file.", "how": "<p>Each column is one group of plants. Each row is a measuring day.</p>" },
  { "t": "Average each group.", "how": "<p>In <b>B7</b>, type <code>=AVERAGE(B2:B6)</code>, then fill it right to <b>D7</b>.</p>" },
  { "t": "Calculate total growth.", "how": "<p>In <b>B8</b>, type <code>=B6-B2</code> (last height minus first height), then fill right to <b>D8</b>.</p>" },
  { "t": "Make a line chart of growth over time.", "how": "<p>Select <b>A1:D6</b> and click <b>Insert → Chart</b>. In the Chart editor, choose <b>Line chart</b>.</p>" },
  { "t": "Label the chart.", "how": "<p>In the Chart editor, open <b>Customize → Chart & axis titles</b>. Title: <code>Bean Plant Growth</code>. Horizontal axis: <code>Day</code>. Vertical axis: <code>Height (cm)</code>.</p>", "tip": "A chart without labels is a puzzle. Always title your chart and label both axes." },
  { "t": "Make a second chart comparing total growth.", "how": "<p>Select <b>B1:D1</b>, hold Ctrl (Cmd on Mac), and also select <b>B8:D8</b>. Insert a <b>Column chart</b> and title it <code>Total Growth</code>.</p>" },
  { "t": "Write a conclusion.", "how": "<p>In <b>A11</b>, type one sentence explaining what the data shows about light and plant growth.</p>" },
  { "t": "Name your file.", "how": "<p>Rename it <code>Lesson 6 - Plant Experiment</code>.</p>" }
 ],
 "checklist": ["Row 7 averages each group with AVERAGE.", "Row 8 calculates total growth with subtraction.", "A line chart with a title and axis labels.", "A column chart comparing total growth.", "A one-sentence conclusion in A11."],
 "rubric": [["Formulas", "Averages and growth all correct formulas.", "One group wrong or typed.", "Missing."], ["Line chart", "Correct data, title, both axis labels.", "Chart missing labels.", "No chart."], ["Column chart", "Correct comparison chart with title.", "Chart present, unlabeled.", "No chart."], ["Conclusion", "Clear sentence supported by the data.", "Vague sentence.", "Missing."]],
 "turnIn": "Share the spreadsheet with Mr. Watford, or follow the turn-in directions he gives in class."
},
{
 "id": "sheets-07", "n": 7, "title": "Personal Budget (Fictional)", "project": "Plan a month of money for a pretend teen, with totals and percentages.", "level": 3, "minutes": 40, "xp": 30,
 "scenario": "<p>Meet Sam, a pretend 13-year-old who earns money from an allowance and mowing lawns. Help Sam plan the month: giving, saving, and spending, so nothing goes over. (No real family money in this project!)</p>",
 "skills": ["SUM", "Subtraction", "Percentages", "Absolute references ($B$4)", "Currency"],
 "starter": { "file": "lesson-07-personal-budget.xlsx", "label": "Download the starter spreadsheet (.xlsx)" },
 "before": { "kind": "grid", "head": true, "cols": [130, 80, 95], "rows": [["Category", "Amount", "% of income"], ["Allowance", 40, ""], ["Mowing lawns", 60, ""], ["Total income", "", ""], ["", "", ""], ["Giving", 10, ""], ["Savings", 20, ""], ["Snacks", 15, ""], ["Games", 20, ""], ["Gifts", 10, ""], ["Total expenses", "", ""], ["Left over", "", ""]] },
 "after": { "kind": "grid", "head": true, "cols": [130, 80, 95], "rows": [[{ "v": "Category", "fill": "#cfe2f3" }, { "v": "Amount", "fill": "#cfe2f3" }, { "v": "% of income", "fill": "#cfe2f3" }], ["Allowance", { "v": 40, "money": true }, ""], ["Mowing lawns", { "v": 60, "money": true }, ""], [{ "v": "Total income", "b": true }, { "v": 100, "money": true, "b": true, "f": "=SUM(B2:B3)" }, ""], ["", "", ""], ["Giving", { "v": 10, "money": true }, { "v": 0.1, "pct": true, "f": "=B6/$B$4" }], ["Savings", { "v": 20, "money": true }, { "v": 0.2, "pct": true, "f": "=B7/$B$4" }], ["Snacks", { "v": 15, "money": true }, { "v": 0.15, "pct": true, "f": "=B8/$B$4" }], ["Games", { "v": 20, "money": true }, { "v": 0.2, "pct": true, "f": "=B9/$B$4" }], ["Gifts", { "v": 10, "money": true }, { "v": 0.1, "pct": true, "f": "=B10/$B$4" }], [{ "v": "Total expenses", "b": true }, { "v": 75, "money": true, "b": true, "f": "=SUM(B6:B10)" }, { "v": 0.75, "pct": true, "f": "=B11/$B$4" }], [{ "v": "Left over", "b": true, "fill": "#d9ead3" }, { "v": 25, "money": true, "b": true, "fill": "#d9ead3", "f": "=B4-B11" }, ""]] },
 "steps": [
  { "t": "Open the starter file.", "how": "<p>Income is at the top; expenses are below.</p>" },
  { "t": "Total the income.", "how": "<p>In <b>B4</b>, type <code>=SUM(B2:B3)</code>.</p>" },
  { "t": "Total the expenses.", "how": "<p>In <b>B11</b>, type <code>=SUM(B6:B10)</code>.</p>" },
  { "t": "Find what's left over.", "how": "<p>In <b>B12</b>, type <code>=B4-B11</code>. Sam has <b>$25</b> left. Is that good planning?</p>" },
  { "t": "Calculate percent of income with an absolute reference.", "how": "<p>In <b>C6</b>, type <code>=B6/$B$4</code>. The dollar signs lock the reference to B4. Fill it down to <b>C11</b>.</p>", "tip": "Without <code>$</code>, filling down would change B4 to B5, B6… and break the math. <code>$B$4</code> is an <b>absolute reference</b>: it never moves." },
  { "t": "Format money and percents.", "how": "<p>Format <b>B2:B12</b> as currency ($). Format <b>C6:C11</b> as percent (%).</p>" },
  { "t": "Try changing the plan.", "how": "<p>Change Games to <code>30</code>. What happens to Left over? Change Savings or Snacks so Left over is at least $10, then keep your plan.</p>" },
  { "t": "Name your file.", "how": "<p>Rename it <code>Lesson 7 - Personal Budget</code>.</p>" }
 ],
 "checklist": ["Income and expenses are totaled with SUM.", "Left over uses a subtraction formula.", "Percents use $B$4 and show as %.", "Money cells are currency.", "Left over is $0 or more (Sam doesn't overspend)."],
 "rubric": [["Totals", "Both SUM totals correct.", "One correct.", "Missing."], ["Left over", "Subtraction formula, correct.", "Correct but typed.", "Missing."], ["Percentages", "Absolute reference, correct %, formatted.", "Correct % but no $ lock, or unformatted.", "Missing or wrong."], ["Formatting", "Currency + percent formats, readable.", "Some formatting.", "None."]],
 "turnIn": "Share the spreadsheet with Mr. Watford, or follow the turn-in directions he gives in class."
},
{
 "id": "sheets-08", "n": 8, "title": "Vacation Planning Budget", "project": "Plan a pretend family trip and check it against a budget.", "level": 3, "minutes": 40, "xp": 30,
 "scenario": "<p>A pretend family of four is planning a 3-day trip to the coast with a <b>$1,200</b> budget. Calculate the costs, see if they fit the budget, and find the cost per person.</p>",
 "skills": ["Multiplication", "Absolute references", "SUM", "Comparing to a budget", "Currency"],
 "starter": { "file": "lesson-08-vacation-budget.xlsx", "label": "Download the starter spreadsheet (.xlsx)" },
 "before": { "kind": "grid", "head": true, "cols": [140, 85, 85, 90], "rows": [["Expense", "Cost each", "How many", "Total"], ["Hotel (per night)", 129, 3, ""], ["Meals (per person, per meal)", 12, 36, ""], ["Gas (per gallon)", 3.25, 40, ""], ["Aquarium tickets", 25, 4, ""], ["Souvenirs (per person)", 10, 4, ""], ["Trip total", "", "", ""], ["Budget", 1200, "", ""], ["Under / over budget", "", "", ""], ["People", 4, "", ""], ["Cost per person", "", "", ""]] },
 "after": { "kind": "grid", "head": true, "cols": [190, 85, 85, 90], "rows": [[{ "v": "Expense", "fill": "#cfe2f3" }, { "v": "Cost each", "fill": "#cfe2f3" }, { "v": "How many", "fill": "#cfe2f3" }, { "v": "Total", "fill": "#cfe2f3" }], ["Hotel (per night)", { "v": 129, "money": true }, 3, { "v": 387, "money": true, "f": "=B2*C2" }], ["Meals (per person, per meal)", { "v": 12, "money": true }, 36, { "v": 432, "money": true, "f": "=B3*C3" }], ["Gas (per gallon)", { "v": 3.25, "money": true }, 40, { "v": 130, "money": true, "f": "=B4*C4" }], ["Aquarium tickets", { "v": 25, "money": true }, 4, { "v": 100, "money": true, "f": "=B5*C5" }], ["Souvenirs (per person)", { "v": 10, "money": true }, 4, { "v": 40, "money": true, "f": "=B6*C6" }], [{ "v": "Trip total", "b": true }, "", "", { "v": 1089, "money": true, "b": true, "f": "=SUM(D2:D6)" }], ["Budget", { "v": 1200, "money": true }, "", ""], [{ "v": "Under / over budget", "b": true }, "", "", { "v": 111, "money": true, "fill": "#d9ead3", "f": "=B8-D7" }], ["People", 4, "", ""], [{ "v": "Cost per person", "b": true }, "", "", { "v": 272.25, "money": true, "f": "=D7/$B$10" }]] },
 "steps": [
  { "t": "Open the starter file.", "how": "<p>Read each expense. \"How many\" tells how many nights, meals, gallons, or tickets.</p>" },
  { "t": "Calculate each total.", "how": "<p>In <b>D2</b>, type <code>=B2*C2</code> and fill down to <b>D6</b>.</p>" },
  { "t": "Add up the trip.", "how": "<p>In <b>D7</b>, type <code>=SUM(D2:D6)</code>. The trip costs <b>$1,089</b>.</p>" },
  { "t": "Compare to the budget.", "how": "<p>In <b>D9</b>, type <code>=B8-D7</code>. A positive number means you're <b>under</b> budget; negative means <b>over</b>.</p>" },
  { "t": "Find the cost per person.", "how": "<p>In <b>D11</b>, type <code>=D7/$B$10</code>.</p>", "tip": "If the family brings a friend, change B10 to 5 and every formula that uses <code>$B$10</code> updates." },
  { "t": "Format as currency and add color.", "how": "<p>Format all money as currency. Give D9 a green fill if under budget (you'll learn to make Sheets do this automatically in Lesson 11!).</p>" },
  { "t": "Plan a change.", "how": "<p>The family wants a 4th hotel night. Change C2 to 4. Are they still under budget? Write your answer in <b>A13</b>.</p>" },
  { "t": "Name your file.", "how": "<p>Rename it <code>Lesson 8 - Vacation Budget</code>.</p>" }
 ],
 "checklist": ["Each expense total is a multiplication formula.", "Trip total uses SUM.", "Under/over budget uses subtraction.", "Cost per person uses $B$10.", "Answer about the 4th night is in A13."],
 "rubric": [["Expense formulas", "All correct formulas.", "One wrong or typed.", "Missing."], ["Budget comparison", "Total and under/over correct.", "One of the two.", "Neither."], ["Absolute reference", "Cost per person with $B$10.", "Correct value, no $ lock.", "Missing."], ["Formatting + answer", "Currency, color, and answer in A13.", "Two of three.", "One or none."]],
 "turnIn": "Share the spreadsheet with Mr. Watford, or follow the turn-in directions he gives in class."
},
{
 "id": "sheets-09", "n": 9, "title": "Lemonade Stand Business", "project": "Track sales, revenue, costs, and profit for a week of lemonade.", "level": 4, "minutes": 45, "xp": 30,
 "scenario": "<p>Two pretend friends ran a lemonade stand for a week to raise money for a mission trip. Each cup sells for <b>$1.00</b> and costs <b>$0.35</b> to make. How much money did they really earn?</p>",
 "skills": ["Revenue and profit", "Absolute references", "SUM and AVERAGE", "Column charts"],
 "starter": { "file": "lesson-09-lemonade-stand.xlsx", "label": "Download the starter spreadsheet (.xlsx)" },
 "before": { "kind": "grid", "head": true, "cols": [80, 85, 90, 90, 90], "rows": [["Day", "Cups sold", "Revenue", "Cost", "Profit"], ["Monday", 24, "", "", ""], ["Tuesday", 30, "", "", ""], ["Wednesday", 18, "", "", ""], ["Thursday", 42, "", "", ""], ["Friday", 55, "", "", ""], ["Saturday", 61, "", "", ""], ["Total", "", "", "", ""], ["", "", "", "", ""], ["Price per cup", 1, "", "", ""], ["Cost per cup", 0.35, "", "", ""]] },
 "after": { "kind": "grid", "head": true, "cols": [100, 85, 90, 90, 90], "rows": [[{ "v": "Day", "fill": "#fff2cc" }, { "v": "Cups sold", "fill": "#fff2cc" }, { "v": "Revenue", "fill": "#fff2cc" }, { "v": "Cost", "fill": "#fff2cc" }, { "v": "Profit", "fill": "#fff2cc" }], ["Monday", 24, { "v": 24, "money": true, "f": "=B2*$B$10" }, { "v": 8.4, "money": true, "f": "=B2*$B$11" }, { "v": 15.6, "money": true, "f": "=C2-D2" }], ["Tuesday", 30, { "v": 30, "money": true }, { "v": 10.5, "money": true }, { "v": 19.5, "money": true }], ["Wednesday", 18, { "v": 18, "money": true }, { "v": 6.3, "money": true }, { "v": 11.7, "money": true }], ["Thursday", 42, { "v": 42, "money": true }, { "v": 14.7, "money": true }, { "v": 27.3, "money": true }], ["Friday", 55, { "v": 55, "money": true }, { "v": 19.25, "money": true }, { "v": 35.75, "money": true }], ["Saturday", 61, { "v": 61, "money": true }, { "v": 21.35, "money": true }, { "v": 39.65, "money": true }], [{ "v": "Total", "b": true }, { "v": 230, "b": true, "f": "=SUM(B2:B7)" }, { "v": 230, "money": true, "b": true, "f": "=SUM(C2:C7)" }, { "v": 80.5, "money": true, "b": true, "f": "=SUM(D2:D7)" }, { "v": 149.5, "money": true, "b": true, "f": "=SUM(E2:E7)" }], ["", "", "", "", ""], ["Price per cup", { "v": 1, "money": true }, "", "", ""], ["Cost per cup", { "v": 0.35, "money": true }, "", "", ""]], "chart": { "title": "Profit by day", "labels": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], "values": [15.6, 19.5, 11.7, 27.3, 35.75, 39.65], "color": "#f4b400" } },
 "steps": [
  { "t": "Open the starter file.", "how": "<p>The price and cost per cup are in <b>B10</b> and <b>B11</b>, so they're easy to change later.</p>" },
  { "t": "Calculate revenue.", "how": "<p><b>Revenue</b> is the money that comes in. In <b>C2</b>, type <code>=B2*$B$10</code> and fill down to C7.</p>" },
  { "t": "Calculate cost.", "how": "<p>In <b>D2</b>, type <code>=B2*$B$11</code> and fill down to D7.</p>" },
  { "t": "Calculate profit.", "how": "<p><b>Profit</b> is what's left after paying costs. In <b>E2</b>, type <code>=C2-D2</code> and fill down.</p>" },
  { "t": "Add totals.", "how": "<p>In row 8, total columns B through E with SUM. Total profit should be <b>$149.50</b>.</p>" },
  { "t": "Find the best day.", "how": "<p>In <b>A13</b> type <code>Best day profit</code> and in <b>B13</b> use <code>=MAX(E2:E7)</code>. In <b>A14</b> type <code>Average daily profit</code> and use AVERAGE in <b>B14</b>.</p>" },
  { "t": "Chart the profit.", "how": "<p>Select the days (A1:A7), hold Ctrl/Cmd, and select profit (E1:E7). Insert a <b>column chart</b> titled <code>Profit by Day</code>.</p>" },
  { "t": "What if?", "how": "<p>Change the price in B10 to <code>1.25</code>. Every revenue and profit updates! Write the new total profit in <b>A16</b>, then decide which price you'd choose and why.</p>" },
  { "t": "Format and name your file.", "how": "<p>Currency on all money, bold totals, and rename it <code>Lesson 9 - Lemonade Stand</code>.</p>" }
 ],
 "checklist": ["Revenue and cost use $B$10 and $B$11.", "Profit = revenue − cost on every day.", "Totals, best day (MAX), and average (AVERAGE) are formulas.", "A titled column chart of profit by day.", "Your what-if answer is in A16."],
 "rubric": [["Revenue/cost/profit", "All formulas correct with absolute references.", "Correct values, some typed or no $ lock.", "Missing or wrong."], ["Totals and stats", "SUM, MAX, AVERAGE all correct.", "Two of three.", "One or none."], ["Chart", "Correct, titled column chart.", "Chart unlabeled or wrong data.", "No chart."], ["What-if answer", "New profit + reasoned choice.", "Number only.", "Missing."]],
 "turnIn": "Share the spreadsheet with Mr. Watford, or follow the turn-in directions he gives in class."
},
{
 "id": "sheets-10", "n": 10, "title": "School Store Inventory", "project": "Track what's left in the school store and find what needs restocking.", "level": 4, "minutes": 45, "xp": 30,
 "scenario": "<p>You're running the (pretend) Lighthouse school store. Figure out how much of each item is left, what the leftover stock is worth, and which items need to be reordered (fewer than 10 left).</p>",
 "skills": ["Subtraction and multiplication", "SUM", "Sorting", "Filtering", "Currency"],
 "starter": { "file": "lesson-10-school-store.xlsx", "label": "Download the starter spreadsheet (.xlsx)" },
 "before": { "kind": "grid", "head": true, "cols": [100, 70, 85, 60, 75, 80], "rows": [["Item", "Price", "Started with", "Sold", "In stock", "Stock value"], ["Pencil", 0.25, 200, 145, "", ""], ["Eraser", 0.5, 120, 62, "", ""], ["Folder", 0.75, 80, 71, "", ""], ["Notebook", 1.5, 60, 22, "", ""], ["Highlighter", 1, 90, 84, "", ""], ["Ruler", 1.25, 40, 12, "", ""], ["Total", "", "", "", "", ""]] },
 "after": { "kind": "grid", "head": true, "cols": [100, 70, 85, 60, 75, 80], "rows": [[{ "v": "Item", "fill": "#d9d2e9" }, { "v": "Price", "fill": "#d9d2e9" }, { "v": "Started with", "fill": "#d9d2e9" }, { "v": "Sold", "fill": "#d9d2e9" }, { "v": "In stock", "fill": "#d9d2e9" }, { "v": "Stock value", "fill": "#d9d2e9" }], ["Highlighter", { "v": 1, "money": true }, 90, 84, { "v": 6, "f": "=C2-D2", "fill": "#f4cccc" }, { "v": 6, "money": true, "f": "=B2*E2" }], ["Folder", { "v": 0.75, "money": true }, 80, 71, { "v": 9, "f": "=C3-D3", "fill": "#f4cccc" }, { "v": 6.75, "money": true }], ["Ruler", { "v": 1.25, "money": true }, 40, 12, { "v": 28 }, { "v": 35, "money": true }], ["Notebook", { "v": 1.5, "money": true }, 60, 22, { "v": 38 }, { "v": 57, "money": true }], ["Pencil", { "v": 0.25, "money": true }, 200, 145, { "v": 55 }, { "v": 13.75, "money": true }], ["Eraser", { "v": 0.5, "money": true }, 120, 62, { "v": 58 }, { "v": 29, "money": true }], [{ "v": "Total", "b": true }, "", { "v": 590, "f": "=SUM(C2:C7)" }, { "v": 396, "f": "=SUM(D2:D7)" }, { "v": 194, "f": "=SUM(E2:E7)" }, { "v": 147.5, "money": true, "b": true, "f": "=SUM(F2:F7)" }]] },
 "afterNote": "(sorted by \"In stock\" from fewest to most, with the items to reorder highlighted).",
 "steps": [
  { "t": "Open the starter file.", "how": "<p>Look at what each column means before you start.</p>" },
  { "t": "Calculate what's in stock.", "how": "<p>In <b>E2</b>, type <code>=C2-D2</code> and fill down to E7.</p>" },
  { "t": "Calculate stock value.", "how": "<p>In <b>F2</b>, type <code>=B2*E2</code> and fill down. This is how much the leftover items are worth.</p>" },
  { "t": "Total the columns.", "how": "<p>In row 8, use SUM for columns C, D, E, and F. The stock is worth <b>$147.50</b>.</p>" },
  { "t": "Sort by what's in stock.", "how": "<p>Select <b>A1:F7</b> (not the total row!). Click <b>Data → Sort range → Advanced range sorting options</b>, check <b>Data has header row</b>, sort by <b>In stock</b>, A→Z.</p>", "tip": "Leave the Total row out of the selection, or it will get sorted into the middle of your data." },
  { "t": "Find the items to reorder.", "how": "<p>Highlight (red fill) every item with fewer than 10 in stock. Then in <b>A10</b>, list them: <code>Reorder: …</code></p>" },
  { "t": "Use a filter to double-check.", "how": "<p>Create a filter. On <b>In stock</b>, choose <b>Filter by condition → Less than → 10</b>. Then set it back to show all.</p>" },
  { "t": "Format and name your file.", "how": "<p>Currency on Price and Stock value, bold header and totals. Rename it <code>Lesson 10 - School Store</code>.</p>" }
 ],
 "checklist": ["In stock and stock value are formulas.", "Totals use SUM (stock value $147.50).", "Data rows are sorted fewest-to-most, with Total still last.", "Items under 10 are highlighted and listed in A10.", "Money is formatted as currency."],
 "rubric": [["Formulas", "In stock, value, and totals all correct.", "Mostly correct.", "Missing or typed."], ["Sorting", "Sorted correctly, header and total in place.", "Sorted but total moved.", "Not sorted."], ["Reorder list", "Both items found, highlighted, listed.", "One found.", "None."], ["Formatting", "Currency, bold, readable.", "Partly.", "None."]],
 "turnIn": "Share the spreadsheet with Mr. Watford, or follow the turn-in directions he gives in class."
},
{
 "id": "sheets-11", "n": 11, "title": "Conditional Formatting Challenge", "project": "Make Sheets color the cells for you, based on rules.", "level": 4, "minutes": 40, "xp": 30,
 "scenario": "<p>The (pretend) Reading Club goal is <b>150 minutes a week</b>. Use conditional formatting so the spreadsheet automatically shows who met the goal, who's falling behind, and who read the most.</p>",
 "skills": ["Conditional formatting", "Color scales", "Custom rules", "SUM"],
 "starter": { "file": "lesson-11-reading-club.xlsx", "label": "Download the starter spreadsheet (.xlsx)" },
 "before": { "kind": "grid", "head": true, "cols": [85, 70, 70, 70, 70, 70], "rows": [["Reader", "Week 1", "Week 2", "Week 3", "Week 4", "Total"], ["Avery", 120, 160, 140, 155, ""], ["Blake", 90, 85, 110, 95, ""], ["Casey", 180, 175, 190, 200, ""], ["Dana", 60, 95, 105, 80, ""], ["Emerson", 150, 140, 165, 150, ""], ["Finley", 110, 130, 100, 145, ""], ["Gray", 200, 150, 160, 170, ""], ["Harper", 75, 120, 90, 110, ""]] },
 "after": { "kind": "grid", "head": true, "cols": [85, 70, 70, 70, 70, 70], "rows": [[{ "v": "Reader", "fill": "#cfe2f3" }, { "v": "Week 1", "fill": "#cfe2f3" }, { "v": "Week 2", "fill": "#cfe2f3" }, { "v": "Week 3", "fill": "#cfe2f3" }, { "v": "Week 4", "fill": "#cfe2f3" }, { "v": "Total", "fill": "#cfe2f3" }],
   ["Avery", 120, { "v": 160, "fill": "#b7e1cd" }, 140, { "v": 155, "fill": "#b7e1cd" }, { "v": 575, "fill": "#cde7d4", "f": "=SUM(B2:E2)" }], ["Blake", { "v": 90, "fill": "#f4c7c3" }, { "v": 85, "fill": "#f4c7c3" }, 110, { "v": 95, "fill": "#f4c7c3" }, { "v": 380, "fill": "#fbe3e1" }], ["Casey", { "v": 180, "fill": "#b7e1cd" }, { "v": 175, "fill": "#b7e1cd" }, { "v": 190, "fill": "#b7e1cd" }, { "v": 200, "fill": "#b7e1cd" }, { "v": 745, "fill": "#57bb8a", "b": true }], ["Dana", { "v": 60, "fill": "#f4c7c3" }, { "v": 95, "fill": "#f4c7c3" }, 105, { "v": 80, "fill": "#f4c7c3" }, { "v": 340, "fill": "#f4c7c3" }], ["Emerson", { "v": 150, "fill": "#b7e1cd" }, 140, { "v": 165, "fill": "#b7e1cd" }, { "v": 150, "fill": "#b7e1cd" }, { "v": 605, "fill": "#b7e1cd" }], ["Finley", 110, 130, 100, 145, { "v": 485, "fill": "#eef7f0" }], ["Gray", { "v": 200, "fill": "#b7e1cd" }, { "v": 150, "fill": "#b7e1cd" }, { "v": 160, "fill": "#b7e1cd" }, { "v": 170, "fill": "#b7e1cd" }, { "v": 680, "fill": "#8fd1ad" }], ["Harper", { "v": 75, "fill": "#f4c7c3" }, 120, { "v": 90, "fill": "#f4c7c3" }, 110, { "v": 395, "fill": "#fbe3e1" }]] },
 "steps": [
  { "t": "Open the starter file and total each reader.", "how": "<p>In <b>F2</b>, type <code>=SUM(B2:E2)</code> and fill down to F9.</p>" },
  { "t": "Rule 1: green when the goal is met.", "how": "<p>Select <b>B2:E9</b>. Click <b>Format → Conditional formatting</b>. Under <b>Format cells if…</b> choose <b>Greater than or equal to</b> and type <code>150</code>. Pick a green fill and click <b>Done</b>.</p>" },
  { "t": "Rule 2: red when it's under 100.", "how": "<p>With B2:E9 still selected, click <b>Add another rule</b>. Choose <b>Less than</b>, type <code>100</code>, and pick a light red fill.</p>", "tip": "Each rule only changes how cells <i>look</i>. The numbers stay the same." },
  { "t": "Rule 3: a color scale on the totals.", "how": "<p>Select <b>F2:F9</b>, open Conditional formatting, and click the <b>Color scale</b> tab. Choose a scale where the highest total is darkest green.</p>" },
  { "t": "Test your rules.", "how": "<p>Change Dana's Week 1 from 60 to <code>155</code>. The cell turns green by itself! Change it back to 60.</p>" },
  { "t": "Answer the questions.", "how": "<p>In <b>A12</b>, answer: Who read the most? Who met the goal every week? Which week had the most red?</p>" },
  { "t": "Format and name your file.", "how": "<p>Bold and color the header. Rename it <code>Lesson 11 - Reading Club</code>.</p>" }
 ],
 "checklist": ["Totals use SUM.", "A rule colors 150+ green.", "A rule colors under 100 red.", "Totals have a color scale.", "Answers are in A12."],
 "rubric": [["Totals", "All SUM formulas correct.", "Most correct.", "Missing."], ["Highlight rules", "Both rules correct and readable.", "One rule correct.", "None."], ["Color scale", "Correct range, sensible colors.", "Wrong range or colors.", "None."], ["Answers", "All three correct.", "Two correct.", "One or none."]],
 "turnIn": "Share the spreadsheet with Mr. Watford, or follow the turn-in directions he gives in class."
},
{
 "id": "sheets-12", "n": 12, "title": "Final Project: Small Business Spreadsheet", "project": "Plan your own pretend business with formulas, formatting, sorting, and a chart.", "level": 5, "minutes": 90, "xp": 60,
 "scenario": "<p>Invent a small, made-up business: a bake sale, a car wash, a craft booth, a dog-walking service… Build a spreadsheet that shows your products, how much you sold, your costs, and your profit. Use everything you've learned. The starter file has a planning page to get you going.</p>",
 "skills": ["Formulas", "SUM / AVERAGE / MIN / MAX", "Absolute references", "Currency and percent", "Sorting", "Conditional formatting", "Charts", "Multiple sheet tabs"],
 "starter": { "file": "lesson-12-small-business.xlsx", "label": "Download the planning starter (.xlsx)" },
 "before": { "kind": "grid", "head": true, "cols": [110, 80, 80, 80, 80, 80], "rows": [["Product", "Price", "Cost to make", "Number sold", "Revenue", "Profit"], ["(product 1)", "", "", "", "", ""], ["(product 2)", "", "", "", "", ""], ["(product 3)", "", "", "", "", ""], ["(product 4)", "", "", "", "", ""], ["(product 5)", "", "", "", "", ""], ["Total", "", "", "", "", ""]] },
 "after": { "kind": "grid", "head": true, "cols": [120, 70, 85, 85, 80, 80], "rows": [[{ "v": "Brightside Bakery", "span": 6, "b": true, "align": "center", "fill": "#fce5cd", "size": 15 }], [{ "v": "Product", "b": true }, { "v": "Price", "b": true }, { "v": "Cost to make", "b": true }, { "v": "Number sold", "b": true }, { "v": "Revenue", "b": true }, { "v": "Profit", "b": true }], ["Cookies (dozen)", { "v": 6, "money": true }, { "v": 2.5, "money": true }, 18, { "v": 108, "money": true, "f": "=B3*D3" }, { "v": 63, "money": true, "f": "=(B3-C3)*D3", "fill": "#b7e1cd" }], ["Brownies", { "v": 2, "money": true }, { "v": 0.75, "money": true }, 30, { "v": 60, "money": true }, { "v": 37.5, "money": true }], ["Muffins", { "v": 1.5, "money": true }, { "v": 0.6, "money": true }, 25, { "v": 37.5, "money": true }, { "v": 22.5, "money": true }], ["Lemonade", { "v": 1, "money": true }, { "v": 0.35, "money": true }, 40, { "v": 40, "money": true }, { "v": 26, "money": true }], [{ "v": "Total", "b": true }, "", "", { "v": 113, "f": "=SUM(D3:D6)" }, { "v": 245.5, "money": true, "b": true, "f": "=SUM(E3:E6)" }, { "v": 149, "money": true, "b": true, "f": "=SUM(F3:F6)" }]], "chart": { "title": "Profit by product", "labels": ["Cookies", "Brownies", "Muffins", "Lemonade"], "values": [63, 37.5, 22.5, 26], "color": "#ea8600" } },
 "afterNote": "(this is one example business; yours will be different).",
 "steps": [
  { "t": "Plan your business.", "how": "<p>Choose a made-up business and 4–6 products or services. Decide a fair price and a cost to make each one. Use made-up names only.</p>" },
  { "t": "Build the products table.", "how": "<p>Add a title row with your business name (merged and styled). Fill in Product, Price, Cost to make, and Number sold.</p>" },
  { "t": "Calculate revenue and profit with formulas.", "how": "<p>Revenue = Price × Number sold. Profit = (Price − Cost) × Number sold. Fill the formulas down.</p>" },
  { "t": "Add totals and statistics.", "how": "<p>Total Number sold, Revenue, and Profit with SUM. Below the table, find the average price (AVERAGE) and the best-selling product's sales (MAX).</p>" },
  { "t": "Add a profit-margin column.", "how": "<p>Add a column \"Profit %\" with <code>=F3/E3</code> (profit ÷ revenue), formatted as a percent.</p>" },
  { "t": "Format like a professional.", "how": "<p>Currency for money, percent for Profit %, bold headers, borders, and consistent colors.</p>" },
  { "t": "Sort and highlight.", "how": "<p>Sort the products by Profit (largest first). Add conditional formatting that highlights the most profitable product(s).</p>" },
  { "t": "Chart it.", "how": "<p>Insert a titled chart comparing profit (or sales) for each product.</p>" },
  { "t": "Add a Summary tab.", "how": "<p>Click <b>+</b> at the bottom to add a second sheet named <code>Summary</code>. Write 3–4 sentences: what sold best, what made the most profit, and one change you'd make next time.</p>" },
  { "t": "Name your file.", "how": "<p>Rename it <code>Lesson 12 - Small Business</code>.</p>" }
 ],
 "checklist": ["4–6 products with price, cost, and number sold.", "Revenue, profit, and profit % are all formulas.", "SUM, AVERAGE, and MAX are used.", "Money is currency and Profit % is percent.", "Sorted by profit, with conditional formatting.", "A titled chart.", "A Summary sheet with 3–4 sentences."],
 "rubric": [["Business plan & data", "Realistic made-up business, 4–6 products, sensible numbers.", "Fewer products or odd numbers.", "Incomplete."], ["Formulas", "Revenue, profit, %, SUM, AVERAGE, MAX all correct.", "Most correct.", "Few or none."], ["Formatting & sorting", "Currency, percent, styled, sorted, conditional formatting.", "Some of these.", "Little formatting."], ["Chart", "Correct, titled, labeled.", "Chart present, unlabeled.", "None."], ["Summary", "Thoughtful 3–4 sentences backed by the data.", "Short or vague.", "Missing."]],
 "turnIn": "Share the spreadsheet with Mr. Watford, or follow the turn-in directions he gives in class."
}
]
};
