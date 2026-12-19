# EWOSTA

EWOSTA is a browser-based demo for coordinating e-waste drop-offs at EV charging hubs. It brings citizen drop-offs, bin capacity, pickup scheduling, partner operations, and rewards into one responsive interface.

## Demo

This fork's GitHub Pages deployment URL:

**https://noelalexiouse.github.io/Ewosta/**

Original project and demo: [hrakashchauhan/Ewosta](https://github.com/hrakashchauhan/Ewosta).

The demo starts in the partner portal. Use the navigation to switch between the partner portal, EV hub map, drop-off flow, and impact/rewards store. The reset button in the header restores the sample data.

## Run locally

Requirements: Node.js 20.19+ or 22.12+ and npm.

```bash
git clone https://github.com/Noelalexiouse/Ewosta.git
cd Ewosta
npm ci
npm run dev
```

Open the local URL printed by Vite (by default, `http://localhost:3000`).

## Demo flows

- **Partner portal:** review hub capacity and collection history, schedule pickups, mark collections, manage rewards, and register partner organizations.
- **EV hub map:** search/filter Kochi hubs and start a drop-off at a selected station.
- **Drop-off & sorting:** choose a sample e-waste item, review its recommended hazardous or non-hazardous bin, optionally attach an image to the local record, and earn demo points.
- **Impact & rewards:** review drop-off history, redeem available rewards, and see generated voucher codes.

Changes are stored in this browser's `localStorage`; no account or backend is required. Use **Reset demo data** to restore the seed state. Item sorting uses the built-in demo presets. Attaching a photo only adds it to the local demo record; image recognition, server sync, and real reward fulfillment are not implemented.

## Checks and production build

```bash
npm run lint
npm run build
npm run preview
```

`npm run lint` runs the TypeScript checker. The production output is written to `dist/`.

## Deployment

Pushing to `main` runs the GitHub Actions workflow in `.github/workflows/deploy.yml`, which checks types, builds the site with the repository's Pages path, and publishes `dist/` to GitHub Pages. The workflow can also be started manually from the Actions tab.

## Tech stack

- React 19 and TypeScript
- Vite
- Tailwind CSS 4
- Lucide icons

