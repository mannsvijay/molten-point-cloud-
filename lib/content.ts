/**
 * All editable copy for the experience lives here.
 * Change the date, venue, artists, tiers or FAQ without touching components.
 */

export const EVENT = {
  name: "Chromatic Flux",
  edition: "001",
  tagline: "An audiovisual night where liquid chrome becomes light.",
  /** ISO date with timezone — drives the live countdown. */
  startsAt: "2027-03-20T18:30:00+05:30",
  dateLabel: "Sat 20.03.2027",
  doors: "18:30",
  venue: "North Hall",
  venueNote: "Exact entry gate revealed to pass holders 48h before doors.",
  currency: "INR",
  locale: "en-IN",
};

export const NAV_LINKS = [
  { id: "manifesto", label: "Manifesto" },
  { id: "journey", label: "Journey" },
  { id: "lineup", label: "Lineup" },
  { id: "tickets", label: "Tickets" },
  { id: "faq", label: "FAQ" },
] as const;

export const MANIFESTO =
  "We built a night that *melts*. Chrome turns *liquid*, liquid fractures into *light*, and light condenses into a *crowd*. Nine hours, three rooms, one state of matter at a time. Keep scrolling and watch it happen.";

export const CHAPTERS = [
  {
    code: "01",
    title: "Liquid",
    time: "18:30 — 21:00",
    body: "Doors open into a hall of mirrors. Ambient sets, slow light, chrome surfaces that ripple when the bass breathes.",
    tags: ["Ambient", "Mirror hall", "Welcome ritual"],
  },
  {
    code: "02",
    title: "Fracture",
    time: "21:00 — 23:30",
    body: "The surface tension breaks. Breakbeat and hybrid live sets push the room apart into shards of strobe and sound.",
    tags: ["Breaks", "Live A/V", "Strobe field"],
  },
  {
    code: "03",
    title: "Cloud",
    time: "23:30 — 02:00",
    body: "Peak time. Fifty-two thousand points of light hang above the crowd and move with every kick drum.",
    tags: ["Techno", "Laser canopy", "Peak hours"],
  },
  {
    code: "04",
    title: "Reform",
    time: "02:00 — 03:30",
    body: "Energy cools back into matter. A slow closing set while the room condenses into one last, quiet orb of light.",
    tags: ["Closing set", "Sunrise tones", "Afterglow"],
  },
] as const;

export const ROOMS = ["Liquid Stage", "Fracture Room", "Cloud Deck"] as const;
export type Room = (typeof ROOMS)[number];

export type Artist = {
  id: string;
  name: string;
  room: Room;
  time: string;
  genre: string;
  bio: string;
  hue: number;
  headliner?: boolean;
};

export const LINEUP: Artist[] = [
  { id: "vanta-echo", name: "VANTA//ECHO", room: "Liquid Stage", time: "23:40", genre: "Industrial techno · live", bio: "A two-hour hardware set built around a single modular voice, stretched until it sounds like weather.", hue: 66, headliner: true },
  { id: "sulphur-choir", name: "Sulphur Choir", room: "Liquid Stage", time: "21:10", genre: "Choral electronics · A/V", bio: "Twelve voices, one granular sampler and a projection rig that turns breath into colour.", hue: 50 },
  { id: "hexa-saint", name: "Hexa Saint", room: "Liquid Stage", time: "01:30", genre: "Hard trance · laser show", bio: "Euphoric, relentless and very loud. The laser canopy is programmed live to every snare.", hue: 18 },
  { id: "mira-kessel", name: "Mira Kessel", room: "Fracture Room", time: "22:30", genre: "Breakbeat · hybrid set", bio: "Chopped breaks, live drum pads and the occasional field recording from a steel mill.", hue: 14 },
  { id: "oxide-run", name: "OXIDE.RUN", room: "Fracture Room", time: "00:50", genre: "Acid · hardware", bio: "Three 303 clones running through tape delay. Squelch at architectural scale.", hue: 28 },
  { id: "null-garden", name: "Null Garden", room: "Fracture Room", time: "02:10", genre: "Deconstructed club", bio: "Club music taken apart and rebuilt as something stranger. The late-night wildcard.", hue: 280 },
  { id: "lumen-drift", name: "Lumen Drift", room: "Cloud Deck", time: "19:20", genre: "Ambient · generative", bio: "A generative system that listens to the room and composes the opening hour in real time.", hue: 200 },
  { id: "kairo-vale", name: "Kairo Vale", room: "Cloud Deck", time: "20:40", genre: "Downtempo · cello + modular", bio: "Bowed strings fed into a wall of oscillators. Warm, slow and enormous.", hue: 240 },
];

export const STATS = [
  { value: 52000, suffix: "", label: "Particles rendered live" },
  { value: 8, suffix: "", label: "Artists across the night" },
  { value: 3, suffix: "", label: "Rooms, one per state" },
  { value: 9, suffix: "h", label: "From doors to reform" },
];

export type Tier = {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  perks: string[];
  sold: number; // 0..1, drives the availability bar
  badge?: string;
  accent: string;
};

export const TIERS: Tier[] = [
  {
    id: "liquid",
    name: "Liquid",
    subtitle: "General admission",
    price: 2499,
    perks: ["Entry to all three rooms", "Coat check", "Re-entry until 23:00"],
    sold: 0.64,
    accent: "#E4FF00",
  },
  {
    id: "fracture",
    name: "Fracture",
    subtitle: "Priority",
    price: 4999,
    perks: ["Priority entry lane", "Fracture Room mezzanine", "Limited chrome token", "Everything in Liquid"],
    sold: 0.81,
    badge: "Most chosen",
    accent: "#FF5F1F",
  },
  {
    id: "cloud",
    name: "Cloud",
    subtitle: "All access",
    price: 9999,
    perks: ["Cloud Deck lounge", "Artist meet at 03:30", "Afterparty access", "Holographic print pass", "Everything in Fracture"],
    sold: 0.92,
    badge: "Few left",
    accent: "#B9B4FF",
  },
];

export const MAX_TICKETS = 6;

export const FAQ = [
  {
    q: "Is this a real ticket checkout?",
    a: "This build ships with a demo checkout: your pass, QR code and downloadable ticket are generated in your browser and saved on this device. No payment is taken. Connect a payment provider to the checkout to go live.",
  },
  {
    q: "What is the age policy?",
    a: "18+ with a valid government ID. The name on your pass should match your ID at the door.",
  },
  {
    q: "Can I transfer my pass?",
    a: "Yes. Passes are transferable up to 24 hours before doors. The holder name is updated at the entry gate.",
  },
  {
    q: "Is the experience accessible?",
    a: "All three rooms are step-free with accessible restrooms. The Cloud Deck has a seated quiet zone. Strobe-heavy sets are marked on the lineup.",
  },
  {
    q: "What does the sound toggle on this site do?",
    a: "It starts a small generative techno loop synthesised live in your browser. The orb and particles react to every kick.",
  },
  {
    q: "Where exactly is North Hall?",
    a: "The entry gate and route are emailed to pass holders 48 hours before doors, along with transport and drop-off details.",
  },
];

export function formatPrice(n: number) {
  return new Intl.NumberFormat(EVENT.locale, {
    style: "currency",
    currency: EVENT.currency,
    maximumFractionDigits: 0,
  }).format(n);
}
