import QRCode from "qrcode";
import type { Pass } from "@/store/useStore";
import { EVENT, formatPrice } from "./content";

export function createPassId() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint32Array(8);
  crypto.getRandomValues(bytes);
  const body = Array.from(bytes, (b) => chars[b % chars.length]).join("");
  return `CF${EVENT.edition}-${body.slice(0, 4)}-${body.slice(4)}`;
}

export function passPayload(p: Pass) {
  return JSON.stringify({ e: "chromatic-flux", id: p.id, t: p.tierId, n: p.holder, q: p.quantity });
}

export function makeQR(p: Pass, size = 240) {
  return QRCode.toDataURL(passPayload(p), {
    width: size,
    margin: 1,
    errorCorrectionLevel: "M",
    color: { dark: "#0A0A0C", light: "#E4FF00" },
  });
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** Renders the pass to a 1600×700 PNG and triggers a download. */
export async function downloadPass(p: Pass) {
  const W = 1600;
  const H = 700;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  if (!g) return;

  await Promise.all([
    document.fonts.load('120px "Anton"'),
    document.fonts.load('28px "JetBrains Mono Variable"'),
    document.fonts.load('28px "Inter Variable"'),
  ]).catch(() => undefined);

  // Background
  g.fillStyle = "#0A0A0C";
  g.fillRect(0, 0, W, H);
  const glow = g.createRadialGradient(W * 0.3, H * 0.4, 20, W * 0.3, H * 0.4, W * 0.7);
  glow.addColorStop(0, "rgba(255,95,31,0.35)");
  glow.addColorStop(0.5, "rgba(228,255,0,0.08)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, W, H);

  // Holographic band
  const holo = g.createLinearGradient(0, 0, W, H);
  ["#E4FF00", "#FF5F1F", "#B9B4FF", "#7BFFE1", "#E4FF00"].forEach((col, i, arr) => holo.addColorStop(i / (arr.length - 1), col));
  g.globalAlpha = 0.9;
  g.fillStyle = holo;
  g.fillRect(0, 0, W, 14);
  g.fillRect(0, H - 14, W, 14);
  g.globalAlpha = 1;

  // Perforation
  const cut = W - 520;
  g.strokeStyle = "rgba(255,255,255,0.25)";
  g.setLineDash([10, 14]);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(cut, 50);
  g.lineTo(cut, H - 50);
  g.stroke();
  g.setLineDash([]);

  const mono = '"JetBrains Mono Variable", ui-monospace, monospace';
  g.fillStyle = "rgba(255,255,255,0.55)";
  g.font = `500 24px ${mono}`;
  g.fillText(`ADMIT ${p.quantity} · EDITION ${EVENT.edition}`, 80, 110);

  g.fillStyle = "#E4FF00";
  g.font = '170px "Anton", Impact, sans-serif';
  g.fillText("CHROMATIC", 72, 290);
  g.fillStyle = "#FFFFFF";
  g.fillText("FLUX", 72, 450);

  const fluxW = g.measureText("FLUX").width;
  g.fillStyle = "#FF5F1F";
  g.font = '170px "Anton", Impact, sans-serif';
  g.fillText("·", 72 + fluxW + 24, 450);
  g.fillText(p.tierName.toUpperCase(), 72 + fluxW + 90, 450);

  const rows: [string, string][] = [
    ["HOLDER", p.holder],
    ["DATE", EVENT.dateLabel],
    ["VENUE", `${EVENT.venue} · Doors ${EVENT.doors}`],
    ["TOTAL", formatPrice(p.total)],
  ];
  rows.forEach(([k, v], i) => {
    const x = 80 + (i % 2) * 460;
    const y = 540 + Math.floor(i / 2) * 70;
    g.fillStyle = "rgba(255,255,255,0.4)";
    g.font = `500 18px ${mono}`;
    g.fillText(k, x, y);
    g.fillStyle = "#FFFFFF";
    g.font = '600 28px "Inter Variable", system-ui, sans-serif';
    g.fillText(v.length > 30 ? v.slice(0, 29) + "…" : v, x, y + 34);
  });

  const qr = await loadImage(await makeQR(p, 360));
  const qx = cut + 80;
  g.fillStyle = "#E4FF00";
  g.beginPath();
  g.roundRect(qx - 16, 104, 392, 392, 24);
  g.fill();
  g.drawImage(qr, qx, 120, 360, 360);
  g.fillStyle = "rgba(255,255,255,0.75)";
  g.font = `600 26px ${mono}`;
  g.fillText(p.id, qx, 560);
  g.fillStyle = "rgba(255,255,255,0.35)";
  g.font = `500 16px ${mono}`;
  g.fillText("SCAN AT ENTRY · NON-REFUNDABLE", qx, 600);

  const a = document.createElement("a");
  a.download = `${p.id}.png`;
  a.href = c.toDataURL("image/png");
  a.click();
}
