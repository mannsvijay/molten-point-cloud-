<div align="center">

# Chromatic Flux — The Molten Point Cloud

**A cinematic, scroll-driven 3D event site where liquid chrome melts into 52,000 particles of light.**

[**▶ Live demo: molten-point-cloud.vercel.app**](https://molten-point-cloud.vercel.app/)

![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![three.js](https://img.shields.io/badge/three.js-r175-000000?logo=threedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?logo=vercel&logoColor=white)

![Hero: the liquid chrome orb behind the Chromatic Flux headline](docs/screenshots/hero.jpg)

</div>

## The idea

Chromatic Flux is the launch site for an audiovisual night told as a change of state, from **matter to energy and back**.
As you scroll, a mirror-chrome orb burns away from the inside. The particles it releases drift into a nebula, wind into a spiral galaxy, twist into a torus knot, open into the entry portal, and finally condense back into the orb.

| Stage | Section | What the 3D scene does |
| --- | --- | --- |
| 01 Liquid | Hero | Chrome orb ripples, reaches for the cursor, droplets orbit it |
| 02 Fracture | Manifesto | Orb burns away; particles emerge exactly where metal melts |
| 03 Orbit | Journey | Particles form a 4-arm spiral galaxy, camera rises above it |
| 04 Vortex | Lineup | Galaxy winds into a flowing torus knot |
| 05 Portal | Tickets | Knot unrolls into a glowing entry ring |
| 06 Reform | FAQ + footer | Cloud condenses back into the orb |

## Screenshots

| | |
| --- | --- |
| ![Scroll-revealed manifesto over the particle nebula](docs/screenshots/manifesto.jpg) | ![Pinned horizontal journey with glass cards](docs/screenshots/journey.jpg) |
| **Manifesto:** words ignite as you scroll | **Journey:** pinned horizontal scroll, 3D tilt cards |
| ![Lineup row expanded over the torus knot](docs/screenshots/lineup.jpg) | ![Ticket tiers inside the particle portal](docs/screenshots/tickets.jpg) |
| **Lineup:** filters, details, saved schedule | **Tickets:** holographic tiers inside the portal |
| ![Checkout success with QR pass](docs/screenshots/pass.jpg) | ![Footer with reformed orb and velocity marquee](docs/screenshots/footer.jpg) |
| **Checkout:** pass forged with a real QR code | **Footer:** the orb reforms, newsletter sign-up |

<details>
<summary><b>Mobile</b></summary>

![Mobile views: hero, manifesto, journey and tickets](docs/screenshots/mobile.jpg)

</details>

<details>
<summary><b>Downloadable pass (PNG)</b></summary>

![Generated ticket PNG with QR code](docs/screenshots/pass-download.jpg)

</details>

## Features

### 3D scene: `components/canvas/`
- **Liquid chrome orb:** `MeshPhysicalMaterial` (clearcoat and thin-film iridescence) with an injected vertex stage. Domain-warped simplex noise drives the warp, the surface pulls toward the cursor, and normals are re-derived analytically so the reflections follow the molten surface.
- **Burn dissolve:** the surface melts along a noise field, with a white-hot rim and a glowing molten core visible through the holes.
- **Shared burn field:** the particle shader evaluates the *same* field, so every particle is released at the exact spot where the metal burned.
- **GPU morphing particles:** 52k points (20k on mobile) carry five formations each and blend on the GPU, with staggered timing, turbulence while moving, cursor repulsion and audio pulses.
- **Chrome droplets:** orbiting satellites with a small spring simulation. Bat them with the cursor and they glide back.
- **Procedural studio lighting:** an animated Lightformer environment, so there are no HDR downloads. Also a stage-tinted backdrop dome and a starfield.
- **Post-processing:** bloom, velocity-driven chromatic aberration, AgX tone mapping, film grain and a vignette.
- **Camera director:** one damped camera path keyed to the scroll stages, with pointer parallax and automatic re-framing on portrait screens.

### Site: `components/sections/`, `components/ui/`
- **Preloader:** waits for the fonts and the first WebGL frame, then splits open.
- **Hero:** kinetic type, a live countdown to doors, a magnetic CTA, and a headline that colour-inverts against the orb.
- **Lineup:** room filters, expandable artist rows, artwork previews that follow the cursor, and a ★ "My schedule" list saved on the device.
- **Tickets:** holographic tilt cards leading to a checkout with validation, a quantity picker and fee calculation.
- **Passes:** each pass gets a unique **QR code**, downloads as a PNG and is kept in a **My passes** wallet.
- **Generative soundtrack:** a WebAudio techno loop with no audio files. The orb and particles hit on every kick.
- **Navigation and polish:** custom cursor, Lenis smooth scroll, a nav that hides on scroll, a full-screen mobile menu, HUD telemetry, FAQ accordion, a velocity-reactive marquee and a newsletter sign-up.
- **Accessibility and performance:** reduced-motion support, keyboard-friendly modals, and automatic quality tiers (particle count, mesh detail, DPR) with a performance monitor.

## Getting started

```bash
git clone https://github.com/mannsvijay/molten-point-cloud-.git
cd molten-point-cloud-
npm install
npm run dev          # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint checks |

Requires **Node 18.18+**. Fonts are self-hosted via `@fontsource`, so builds also work offline.

## Deployment

The site is deployed on **Vercel** at [molten-point-cloud.vercel.app](https://molten-point-cloud.vercel.app/).
Every push to `main` deploys to production automatically, and other branches get preview URLs.

To deploy your own copy: import the repo at [vercel.com/new](https://vercel.com/new) and keep the defaults (Next.js preset, root `./`, no environment variables).

## Customise

| What | Where |
| --- | --- |
| Event name, date, venue, lineup, tiers, prices, FAQ | `lib/content.ts` |
| Scroll choreography (dissolve timing, camera keys, tints) | `components/canvas/timeline.ts` |
| Particle formations | `lib/shapes.ts` |
| Orb material and motion | `components/canvas/TheFlux.tsx` |
| Colours and fonts | `tailwind.config.ts`, `app/globals.css` |

Sections declare their scene stage with `data-stage="n"`. `components/ui/ScrollManager.tsx` converts the scroll position into a continuous stage value that the whole scene reads.

## Project structure

```
app/                 layout, global styles, favicon
components/
  canvas/            3D scene: orb, particles, droplets, atmosphere, post FX, camera
    shaders/         GLSL noise + particle morph shaders
  sections/          Hero, Manifesto, Journey, Lineup, Stats, Tickets, FAQ, Footer
  ui/                Nav, cursor, preloader, HUD, checkout, wallet, buttons, cards
hooks/               scroll helpers
lib/                 content, particle shapes, audio engine, ticket/QR utilities
store/               Zustand UI store + per-frame runtime values
docs/screenshots/    README images
```

## Going live with real tickets

Checkout is a **demo**: passes are generated in the browser, stored in `localStorage`, and **no payment is taken**.
To sell real tickets, replace the `submit` handler in `components/ui/CheckoutModal.tsx` with your payment provider (for example Razorpay or Stripe), then issue pass IDs and QR payloads from your server.

## Tech stack

Next.js 15 · React 19 · TypeScript · Tailwind CSS · three.js · React Three Fiber · drei · postprocessing · Framer Motion · Lenis · Zustand · qrcode

## License

This project is for demo and creative development purposes. Artist names and event details are fictional.
