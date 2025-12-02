# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Custom additions

This project includes a small, custom homepage and smooth-scrolling integration using Lenis.

- `src/lenisInit.js` — initializes Lenis and starts the RAF loop. Use `startLenis()` and `getLenis()` to access the instance.
- `src/components/Home/Home.jsx` — a simple, animated homepage with hero, features, and CTA sections. It uses IntersectionObserver for reveal animations and the Lenis `scroll` event for a subtle parallax effect on the hero illustration.
- Small SVG assets were added to `src/assets/*` for hero and feature illustrations so the UI avoids using emoji characters.

To swap to the renamed package, run:

```bash
npm uninstall @studio-freight/lenis
npm install lenis
```

Then update the import in `src/lenisInit.js` to `import Lenis from 'lenis'`.

PWA & Assets
- Put your real app icons in `public/icons/` as `icon-192.svg` and `icon-512.svg` (or PNGs). The manifest points there.
- Replace `public/plant.png` with your real logo used for the favicon.
- Service worker is registered only in production; build and serve `dist/` to test the PWA.

Camera & Notifications
- The Add Plant form accepts camera capture on supported devices (file input includes `capture="environment"`).
- A tiny notification helper is available at `src/utils/notifications.js`. We request permission automatically when a user adds a plant and show a local notification on success. For push notifications you will need a server component (VAPID keys, push subscription flow).
