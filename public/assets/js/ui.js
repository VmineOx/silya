import { CONFIG } from "./config.js";

// ── Meta Pixel: loaded once on every page (this module runs before any
//    page code calls track(), so early events are queued, not lost). ──
if (CONFIG.metaPixelId && !window.fbq) {
  const q = function () { q.callMethod ? q.callMethod.apply(q, arguments) : q.queue.push(arguments); };
  window.fbq = q; if (!window._fbq) window._fbq = q;
  q.push = q; q.loaded = true; q.version = "2.0"; q.queue = [];
  const s = document.createElement("script");
  s.async = true; s.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(s);
  q("init", CONFIG.metaPixelId);
  q("track", "PageView");
}

// ── TikTok Pixel: same idea (TikTok's own loader, calls queued until it loads). ──
if (CONFIG.tiktokPixelId && !window.ttq) {
  const t = "ttq", ttq = (window[t] = []);
  window.TiktokAnalyticsObject = t;
  ttq.methods = ["page", "track", "identify", "instances", "debug", "on", "off", "once", "ready", "alias", "group", "enableCookie", "disableCookie", "holdConsent", "revokeConsent", "grantConsent"];
  ttq.setAndDefer = (o, m) => { o[m] = function () { o.push([m].concat(Array.prototype.slice.call(arguments, 0))); }; };
  ttq.methods.forEach((m) => ttq.setAndDefer(ttq, m));
  ttq.instance = (id) => { const e = ttq._i[id] || []; ttq.methods.forEach((m) => ttq.setAndDefer(e, m)); return e; };
  ttq.load = (id, opts) => {
    const src = "https://analytics.tiktok.com/i18n/pixel/events.js";
    ttq._i = ttq._i || {}; ttq._i[id] = []; ttq._i[id]._u = src;
    ttq._t = ttq._t || {}; ttq._t[id] = +new Date();
    ttq._o = ttq._o || {}; ttq._o[id] = opts || {};
    const s = document.createElement("script");
    s.async = true; s.src = `${src}?sdkid=${id}&lib=${t}`;
    document.head.appendChild(s);
  };
  ttq.load(CONFIG.tiktokPixelId);
  ttq.page();
}

// Our event names → TikTok's standard event names
const TIKTOK_EVENTS = {
  ViewContent: "ViewContent",
  CustomizeProduct: "AddToCart",
  InitiateCheckout: "InitiateCheckout",
  Lead: "PlaceAnOrder",
  Purchase: "Purchase",
  CompleteRegistration: "CompleteRegistration",
  Contact: "Contact",
};

// ── Helpers ──────────────────────────────────────────────────
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export const price = (n) => `${Number(n).toFixed(2).replace(".", ",")} ${CONFIG.currency}`;
export const productUrl = (p) => `/produits/${p.slug}`;
export const categoryUrl = (slug) => `/collections/${slug}`;

// ── Icons (Lucide, 24×24, stroke) ────────────────────────────
const ICONS = {
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  search: '<circle cx="11" cy="11" r="7.5"/><path d="m21 21-4.3-4.3"/>',
  "chevron-left": '<path d="m15 18-6-6 6-6"/>',
  "chevron-right": '<path d="m9 18 6-6-6-6"/>',
  "chevron-down": '<path d="m6 9 6 6 6-6"/>',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  cash: '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
  tiktok: '<path d="M9 12a4 4 0 1 0 4 4V2c.5 3 2.8 5.2 6 5.5"/>',
  instagram: '<rect width="20" height="20" x="2" y="2" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  package: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  "arrow-up": '<path d="m5 12 7-7 7 7M12 19V5"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  pin: '<path d="M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  city: '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2M10 6h4M10 10h4M10 14h4M10 18h4"/>',
  tag: '<path d="M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.41l8.7 8.7a2.43 2.43 0 0 0 3.42 0l6.58-6.58a2.43 2.43 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
};

export const icon = (name, size = 20, extra = "") =>
  `<svg class="icon ${extra}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ""}</svg>`;

// ── Placeholder product images (until real photos are added) ─
const SHAPES = {
  top: "M110 70 L135 62 Q150 78 165 62 L190 70 L236 112 L252 232 L228 236 L212 138 L208 302 L92 302 L88 138 L72 236 L48 232 L64 112 Z",
  tank: "M118 62 L131 62 Q150 108 169 62 L182 62 L186 124 Q200 136 204 160 L206 318 L94 318 L96 160 Q100 136 114 124 Z",
  legging: "M100 58 L200 58 L207 122 L197 354 L167 354 L152 146 L148 146 L133 354 L103 354 L93 122 Z",
  shorts: "M98 110 L202 110 L210 164 L208 266 L162 266 L152 174 L148 174 L138 266 L92 266 L90 164 Z",
  culotte: "M64 150 L236 150 L231 176 Q192 192 170 252 L130 252 Q108 192 69 176 Z",
};

const lighten = (hex) => {
  const h = hex.replace("#", "");
  const n = parseInt(h, 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 235;
};

function garment(type, fill, transform = "") {
  const stroke = lighten(fill) ? "#d9cccb" : "rgba(0,0,0,.08)";
  const t = transform ? ` transform="${transform}"` : "";
  if (type === "set")
    return `<path d="${SHAPES.legging}" fill="${fill}" stroke="${stroke}" stroke-width="2" transform="translate(76 168) scale(.5)"/>` +
      `<path d="${SHAPES.top}" fill="${fill}" stroke="${stroke}" stroke-width="2" transform="translate(60 18) scale(.6)"/>`;
  return `<path d="${SHAPES[type] || SHAPES.top}" fill="${fill}" stroke="${stroke}" stroke-width="2"${t}/>`;
}

export function placeholder(product, colorIndex = 0, view = 0) {
  const color = product.colors[colorIndex] || product.colors[0];
  const hexes = Array.isArray(color.hex) ? color.hex : [color.hex];
  const bgs = [["#F1E6E4", "#E6D6D4"], ["#EEE8E3", "#E2D8D0"], ["#F4ECEA", "#EADCD9"]][view % 3];
  let art;
  if (product.type === "pack") {
    const inner = product.category === "culottes" ? "culotte" : product.slug.includes("ensemble") || product.slug.includes("famille") ? "set" : "top";
    const n = Math.min(hexes.length, 3);
    art = hexes.slice(0, n).map((h, i) => {
      const x = n === 1 ? 0 : (i - (n - 1) / 2) * 78;
      return `<g transform="translate(${75 + x} ${70 + (i % 2) * 14}) scale(.5)">${garment(inner, h)}</g>`;
    }).join("");
    if (hexes.length > 3) art += `<text x="150" y="372" text-anchor="middle" font-family="Manrope, sans-serif" font-size="15" fill="#7a6a6d">+${hexes.length - 3} couleurs</text>`;
  } else {
    const s = view === 1 ? "translate(-30 -40) scale(1.2)" : view === 2 ? "translate(15 20) scale(.9)" : "";
    art = `<g transform="${s}">${garment(product.type, hexes[0])}</g>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bgs[0]}"/><stop offset="1" stop-color="${bgs[1]}"/></linearGradient></defs><rect width="300" height="400" fill="url(#g)"/><ellipse cx="150" cy="372" rx="92" ry="9" fill="rgba(60,30,35,.07)"/>${art}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// Gallery: real photos if provided, otherwise one placeholder per color (+ 2 extra views)
export function gallery(product) {
  if (product.images?.length) return product.images.map((src) => ({ src, color: null }));
  const list = product.colors.map((c, i) => ({ src: placeholder(product, i, 0), color: i }));
  list.push({ src: placeholder(product, 0, 1), color: 0 }, { src: placeholder(product, 0, 2), color: 0 });
  return list;
}

export const coverImage = (p) => (p.images?.length ? p.images[0] : placeholder(p, 0, 0));
export const hoverImage = (p) => (p.images?.length > 1 ? p.images[1] : p.images?.length ? null : placeholder(p, Math.min(1, p.colors.length - 1), p.colors.length > 1 ? 0 : 1));

export const swatchBg = (color) =>
  Array.isArray(color.hex)
    ? `conic-gradient(${color.hex.map((h, i, a) => `${h} ${(i / a.length) * 100}% ${((i + 1) / a.length) * 100}%`).join(",")})`
    : color.hex;

// ── Product card ─────────────────────────────────────────────
export function productCard(p, { eager = false } = {}) {
  const hover = hoverImage(p);
  const discount = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  return `
  <article class="card">
    <a class="card__media" href="${productUrl(p)}" aria-label="${esc(p.name)}">
      <img src="${coverImage(p)}" alt="${esc(p.name)}" width="300" height="400" ${eager ? "" : 'loading="lazy"'} decoding="async">
      ${hover ? `<img class="card__alt" src="${hover}" alt="" width="300" height="400" loading="lazy" decoding="async">` : ""}
      ${p.badge ? `<span class="badge ${p.badge === "Nouveau" ? "badge--new" : "badge--best"}">${esc(p.badge)}</span>` : ""}
    </a>
    <div class="card__body">
      <h3 class="card__title"><a href="${productUrl(p)}">${esc(p.name)}</a></h3>
      <p class="card__price">
        <span class="price">${price(p.price)}</span>
        ${p.oldPrice ? `<s class="price-old"><span class="sr-only">Prix d'origine </span>${price(p.oldPrice)}</s> <span class="price-off">-${discount}%</span>` : ""}
      </p>
      ${p.colors.length > 1 ? `<div class="card__swatches" aria-label="${p.colors.length} couleurs">${p.colors.slice(0, 5).map((c) => `<span style="background:${swatchBg(c)}" title="${esc(c.name)}"></span>`).join("")}${p.colors.length > 5 ? `<small>+${p.colors.length - 5}</small>` : ""}</div>` : ""}
    </div>
  </article>`;
}

// ── Carousel: arrows + mouse drag for a .scroller ────────────
export function carousel(scroller) {
  const wrap = document.createElement("div");
  wrap.className = "carousel";
  scroller.before(wrap);
  wrap.append(scroller);
  wrap.insertAdjacentHTML("beforeend",
    `<button class="carousel__btn carousel__btn--prev" type="button" aria-label="Produits précédents">${icon("chevron-left", 20)}</button>
     <button class="carousel__btn carousel__btn--next" type="button" aria-label="Produits suivants">${icon("chevron-right", 20)}</button>`);
  const prev = $(".carousel__btn--prev", wrap), next = $(".carousel__btn--next", wrap);
  const step = () => scroller.clientWidth * 0.8;
  prev.addEventListener("click", () => scroller.scrollBy({ left: -step() }));
  next.addEventListener("click", () => scroller.scrollBy({ left: step() }));

  const update = () => {
    const max = scroller.scrollWidth - scroller.clientWidth - 2;
    prev.disabled = scroller.scrollLeft <= 2;
    next.disabled = scroller.scrollLeft >= max;
  };
  scroller.addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  update();

  // Drag with the mouse (touch already scrolls natively)
  let startX = 0, startLeft = 0, moved = false, down = false;
  scroller.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    down = true; moved = false; startX = e.clientX; startLeft = scroller.scrollLeft;
  });
  addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) > 5) { moved = true; scroller.classList.add("is-dragging"); }
    if (moved) scroller.scrollLeft = startLeft - dx;
  });
  addEventListener("pointerup", () => {
    if (!down) return;
    down = false;
    if (!moved) return;
    // re-enable snapping, then settle on the nearest card
    const left = scroller.scrollLeft;
    scroller.classList.remove("is-dragging");
    scroller.scrollLeft = left;
    const card = scroller.firstElementChild;
    const w = card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(scroller).columnGap || 0) : 1;
    scroller.scrollTo({ left: Math.round(left / w) * w });
  });
  scroller.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  scroller.addEventListener("dragstart", (e) => e.preventDefault());
}

// ── Tracking hook (Meta / TikTok pixel later) ────────────────
// eventId (optional): same id for the same action, so Meta/TikTok never count it twice.
export function track(event, data = {}, eventId) {
  try {
    window.fbq?.("track", event, data, eventId ? { eventID: eventId } : undefined);
    const tt = TIKTOK_EVENTS[event];
    if (tt && window.ttq?.track) {
      const ids = data.content_ids || [];
      window.ttq.track(tt, {
        ...(data.value != null ? { value: data.value, currency: data.currency || "MAD" } : {}),
        ...(data.content_name ? { content_name: data.content_name } : {}),
        ...(ids.length ? { content_type: "product", contents: ids.map((id) => ({ content_id: id, quantity: data.num_items || 1 })) } : {}),
      }, eventId ? { event_id: eventId } : undefined);
    }
  } catch (_) { /* ignore */ }
}

// ── Social links (Facebook, Instagram, TikTok from config.js) ─
export const socials = (cls = "") => `<ul class="socials ${cls}">${[
  ["facebook", "Facebook", CONFIG.facebook],
  ["instagram", "Instagram", CONFIG.instagram],
  ["tiktok", "TikTok", CONFIG.tiktok],
].filter(([, , url]) => url).map(([ic, name, url]) =>
  `<li><a href="${url}" target="_blank" rel="noopener" aria-label="Silya sur ${name}">${icon(ic, 20)}</a></li>`).join("")}</ul>`;

// ── Customer matching for TikTok (Advanced Matching) ─────────
// Email and phone are scrambled (SHA-256) in the browser before being sent:
// TikTok can match them to an account but cannot read them.
async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
// phone: Moroccan number like 0612345678; email: optional
export async function identify({ email, phone } = {}) {
  try {
    if (!window.ttq?.identify || !crypto?.subtle) return;
    const data = {};
    const mail = String(email || "").trim().toLowerCase();
    if (mail) data.email = await sha256(mail);
    const digits = String(phone || "").replace(/\D/g, "");
    if (digits) data.phone_number = await sha256("+212" + digits.replace(/^(212|0)/, ""));
    if (Object.keys(data).length) window.ttq.identify(data);
  } catch (_) { /* ignore */ }
}
