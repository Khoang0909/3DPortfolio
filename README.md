# Kenneth Hoang's portfolio

A single scroll through one 3D scene: a brain made of 40,000 glowing points that opens into a graph of projects, flies into three of them, and folds back up at the contact form.

Live at [kennethhoangportfolio.netlify.app](https://kennethhoangportfolio.netlify.app).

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
- `src/scene/Particles.jsx` blends between shapes on the graphics card.
- `src/scene/store.js` turns the scroll position into a section number. `Scene.jsx` moves the camera to match.

Phones draw fewer points. Visitors who ask their device for less motion get still shapes, and the page stays readable without WebGL.

## Built with

React, Vite, Three.js, React Three Fiber and EmailJS. The typeface is [Mona Sans](https://github.com/github/mona-sans) (SIL Open Font License).
