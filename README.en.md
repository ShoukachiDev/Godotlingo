# Godotlingo

[Deutsche Version](README.md)

Godotlingo is a German and English progressive web app for learning GDScript and Godot 4. Its seven courses include 132 lessons and 870 tasks across three difficulty levels. Pick a game under **Courses** and select the difficulty at the top of the learning path. The app saves the last lesson, solved tasks and mistakes separately for each course.

Use the **globe dropdown** to switch between Deutsch and English at any time, including offline, during tasks and inside dialogs. The app starts in German and remembers your choice on this device. Both languages share progress. Switching keeps your current task, selected answer, line order and draft code intact.

| Course | Topics | Tasks |
| --- | --- | --- |
| 2D Platformer | Movement, animation, wall jumps, object pools, saved games | 168 |
| 3D FPS | Camera, mouse look, RayCast3D, spread, spatial audio | 117 |
| 3D RPG | Inventory, dialogue choices, spells, loot, party AI | 117 |
| 3D Racing | Vehicle physics, nitro, drift, racing lines, ghost cars | 117 |
| 3D Survival | Gathering, crafting, weather, building previews, world seeds | 117 |
| 3D Tower Defense | Paths, targeting, ice towers, area damage, leading shots | 117 |
| 3D Spaceflight | Thrust, shields, orbits, docking, jump gates | 117 |

Each level has **Basics** and **Projects** sections. The counters show completed lessons. You can select any stop on the map.

Each task starts with a short explanation and a GDScript example. Open **In Godot** for scene setup or tap the book during a task to review the explanation. Some questions ask you to fill in a gap, others ask what the code does. Snippets assume the nodes and variables described in the lesson. The images illustrate the examples.

Lessons mix multiple choice with practical tasks. The order varies on replay. From Intermediate onward, writing tasks let you reveal the example yourself. The short explanation stays visible. Under **Practice**, you can train one of three formats in rounds of five tasks.

- **Order the lines** by dragging them or using the arrows.
- **Find the bug** by tapping the faulty line. After a correct answer, you see the corrected code.
- **Write code** in the editor. The keys below it insert symbols and indentation. The next line is automatically indented after a colon.

After an incorrect attempt, the open task retains your draft. You get a hint and can reveal a sample solution. The offline checker compares GDScript against accepted solutions and checks block structure. For example, it accepts both `hp -= 15` and `hp = hp - 15`. The app does not execute code in Godot, so some valid alternatives may go unrecognized.

| Level | Writing tasks per lesson | Total writing tasks | All tasks |
| --- | --- | --- | --- |
| Beginner | 1–2 | 58 | 246 |
| Intermediate | 2–3 | 102 | 290 |
| Expert | 3–4 | 148 | 334 |

Updates preserve solved tasks and your review list. Choose **Continue** to work on new tasks in a previously completed lesson.

## Try it locally

Run `node serve.mjs` from the project directory with Node.js. Open the [local preview](http://127.0.0.1:4173/godotlingo/). The server listens only on this computer. Opening index.html directly as a file does not support the service worker.

## Install on iPhone

1. Serve the contents of `docs/` over HTTPS. A subpath works too. No build step is required. If using the ZIP, extract it with index.html at the root of your chosen web directory.
2. In Safari, open the HTTPS address with a trailing slash. Tap **Share** and **Add to Home Screen**. Enable **Open as Web App** if available and tap **Add**. See [Apple's instructions](https://support.apple.com/en-us/guide/iphone/iphea86e5236/ios).
3. **Launch from the Home Screen once while online.** Tap the cloud at the top right. Wait for **Ready offline** to confirm that all seven courses in both languages are cached.
4. Solve a task, close the app, enable airplane mode and turn off Wi-Fi. Reopen from the Home Screen. The learning path shows your last lesson. Resume a partially completed lesson at its next unsolved task.

Progress and mistakes stay in local app storage. There is no account, sync or external content service. Clearing website data or changing the site address can lose progress. If offline files are missing, reopen online and check the cloud again.

## Hosting

For GitHub Pages, open Settings → Pages → Deploy from a branch. Choose the branch and the `/docs` folder. See the [GitHub guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). Anyone can open a public site. For private access, use an HTTPS host with access controls. Only the static files are required.

For each release, bump the version in `docs/sw.js` and add new static files to the list. After opening online, close all instances and reopen. The offline cache version is independent of the progress key.

## Development

- Maintain all player-facing changes in both German and English. Pair interface copy, accessible labels and checker feedback with `t(de, en)` from `docs/language.js`. For course content, pair the German source text with its English translation in `docs/english.js`. Update the key when the German wording changes. Keep code identifiers and saved IDs consistent. Match translated string literals in examples to the accepted answers.
- `docs/course.js` contains the 2D course. `docs/genres.js` holds the original 3D tasks. `docs/guides.js` adds introductions and examples. `docs/projects.js` adds project lessons. `docs/catalog.js` assigns difficulties and storage IDs and creates the English catalog. The first choice is correct before shuffling. Preserve the storage order of lessons and tasks. Display order follows `course.order`.
- `docs/challenges.js` and `docs/exercises.js` hold extra tasks in lesson storage order. The first argument selects the relevant explanation. `docs/answers.js` checks practical tasks locally.
- `docs/app.js` handles tasks, the learning path, practice and progress. Layout and icons are in `docs/style.css` and `docs/art.js`.
- The images in `docs/assets/` were made with the built-in image generator. See the [2D prompts](mockups/prompts-app.md) and [3D prompts](mockups/prompts-3d.md). Nunito Sans is bundled locally under its [license](docs/assets/OFL.txt).
- Tests require `npm install` and `npx playwright install webkit`. Run `npm test` for German and `npm run test:en` for English. Both launch WebKit at 390 × 844 pixels, check language switching, stop the test server and exercise all 870 tasks and introductions offline. For installed Microsoft Edge, run `node test.mjs edge` and `node test.mjs edge en`.

## Godot references

See the [Godot class reference links](README.md#godot-zum-nachlesen) for the classes and functions used in these lessons.
