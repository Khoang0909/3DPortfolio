# Kenneth Hoang's portfolio

**See it live: [kennethhoangportfolio.netlify.app](https://kennethhoangportfolio.netlify.app)**

[![Scrolling through the site: a glowing brain opens into a graph of projects, then flies into three of them](docs/tour.webp)](https://kennethhoangportfolio.netlify.app)

A single scroll through one 3D scene. A brain made of 40,000 glowing points opens into a graph of my projects, flies into three of them, and folds back up at the contact form.

## Projects on the site

Each featured project has its own shape, made from the same points as the brain.

| AI Study Buddy | Cleatbook | UGA Job Tracker |
| --- | --- | --- |
| ![AI Study Buddy beside a glowing sound wave](docs/ai-study-buddy.webp) | ![Cleatbook beside a glowing order book](docs/cleatbook.webp) | ![UGA Job Tracker beside a glowing board of cards](docs/uga-job-tracker.webp) |
| A study assistant you can type or talk to. | A play-money sports prediction market, with a matching engine being written in C++20. | Job and internship search for UGA students. |
| [Open the app](https://ai-study-buddy.pages.dev) or [see the code](https://github.com/Khoang0909/AI-Study-Buddy) | [Try the mockup](https://khoang0909.github.io/cleatbook/) or [see the code](https://github.com/Khoang0909/cleatbook) | [See the code](https://github.com/Khoang0909/job-tracker) |

## The project graph

Drag to turn it, or choose a name to see which projects, roles and skills it connects to.

![The project graph, linking projects and roles to the skills they use](docs/graph.webp)

## Change what the site says

Projects, roles, skills and the links between them are all in [`src/content.js`](src/content.js). The page and the 3D graph both read from it. Screenshots go in `public/shots/`.

## Run it

```bash
npm install
npm run dev
```

The contact form uses [EmailJS](https://www.emailjs.com). Put your keys in a `.env` file, and in the host's environment variables when you deploy:

```env
VITE_SERVICE_ID=...
VITE_TEMPLATE_ID=...
VITE_PUBLIC_KEY=...
```

## How the 3D works

- `src/scene/formations.js` works out where every point sits in each shape. The brain comes from noise functions, so there is no model file to download.
- `src/scene/Particles.jsx` blends between shapes on the graphics card. It also blurs points that are off the camera's focus, which gives the scene its depth.
- `public/portrait.webp` holds a photo beside its depth map. `fillFace` in `formations.js` turns the pair into the 3D portrait.
- `src/sections/Deck.jsx` redraws each project's screen as layers that pull apart as you scroll.
- `src/scene/store.js` turns the scroll position into a section number. `Scene.jsx` moves the camera to match.
- `src/scene/Galaxy.jsx` paints the sky once at load, then adds twinkling stars and a turning spiral galaxy.

Phones draw fewer points. Visitors who ask their device for less motion get still shapes, and the page stays readable without WebGL.

## Built with

React, Vite, Three.js, React Three Fiber and EmailJS. The typeface is [Mona Sans](https://github.com/github/mona-sans) (SIL Open Font License).
