# Chromatic Flux — The Molten Point Cloud

A cinematic, scroll-driven event site built with Next.js and React Three Fiber.
A liquid-chrome orb burns away into 52,000 particles that morph through a nebula, a spiral galaxy, a torus knot and an entry portal, then condense back into the orb as you reach the end of the page.

## What's inside

**3D scene (`components/canvas/`)**
- **The Flux orb**: a physically based chrome material (clearcoat and thin-film iridescence) with a custom vertex warp. Domain-warped simplex noise drives the warp, the surface reaches toward the cursor, and normals are re-derived analytically so the reflections follow the molten surface.
- **Burn dissolve**: the orb melts along a noise field, with a white-hot rim and a glowing molten core. The particle shader uses the same noise field, so particles are released exactly where the metal burns away.
- **Morphing particle field**: 52k points (20k on mobile) that blend between five formations on the GPU, with staggered timing, turbulence while moving, cursor repulsion and audio-reactive pulses.
- **Chrome droplets**: orbiting satellites with a small spring simulation. Bat them with the cursor and they glide back.
- **Procedural studio lighting**: animated Lightformer environment, so there are no HDR downloads. Also a stage-tinted backdrop dome and a starfield.
- **Post FX**: bloom, velocity-driven chromatic aberration, AgX tone mapping, film grain and a vignette.
- **Director**: a damped camera path keyed to each scroll stage, with pointer parallax and adaptive framing on portrait screens.

**Site (`components/sections/`, `components/ui/`)**
- **Preloader**: waits for the fonts and the first WebGL frame.
- **Hero**: kinetic type, a live countdown to doors, a magnetic CTA, and a sulphur headline that inverts against the orb.
- **Manifesto**: words ignite as you scroll past them.
- **Journey**: a pinned horizontal scroller with 3D-tilt glass cards and animated glyphs.
- **Lineup**: room filters, expandable artist rows, a "My schedule" star list that persists on the device, and artwork previews that follow the cursor.
- **Stats**: animated counters and a marquee.
- **Tickets**: holographic tilt cards leading to a checkout with validation, a quantity picker and fee calculation. The "forging" animation ends in a pass with a real QR code that can be downloaded as a PNG.
- **My passes**: a wallet drawer that keeps passes in `localStorage`.
- **FAQ** accordion, plus a footer with a velocity-reactive marquee and a newsletter sign-up.
- **Generative soundtrack**: a WebAudio techno loop with no audio files. The orb and the particles hit on every kick.
- **Navigation and polish**: custom cursor, smooth scrolling with Lenis, a nav that hides on scroll, a full-screen mobile menu and HUD telemetry.
- **Accessibility and performance**: reduced-motion support and automatic quality tiers (particle count, mesh detail and DPR, with a performance monitor).

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

Requires Node 18.18+. Fonts are self-hosted via `@fontsource`, so builds work offline.

## Customise

| What | Where |
| --- | --- |
| Event name, date, venue, lineup, tiers, prices, FAQ | `lib/content.ts` |
| Scroll choreography (dissolve timing, camera keys, tints) | `components/canvas/timeline.ts` |
| Particle formations | `lib/shapes.ts` |
| Orb look | `components/canvas/TheFlux.tsx` |
| Colours / fonts | `tailwind.config.ts`, `app/globals.css` |

Sections declare their scene stage with `data-stage="n"`. `ScrollManager` turns the scroll position into a continuous stage value that the whole scene reads.

## Going live with tickets

Checkout is a **demo**: passes are generated client-side and no payment is taken. To sell real tickets, replace the `submit` handler in `components/ui/CheckoutModal.tsx` with a call to your payment provider and issue the pass ID from your server.

## Tech

Next.js 15 · React 19 · TypeScript · Tailwind CSS · three.js · React Three Fiber · drei · postprocessing · Framer Motion · Lenis · Zustand · qrcode
