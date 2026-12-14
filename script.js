/* ============================================================
   NailMuse — script.js
   Data seed, localStorage store, gallery, trending, favorites,
   detail modal, theme, chrome (nav/toast/newsletter/back-to-top).
   ============================================================ */

/* ---------- 0. Tiny helpers ---------- */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

/* Escape user/data text before it touches innerHTML (XSS-safe) */
function esc(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/* Blush-gradient placeholder used when a photo fails to load */
function imgFallback(seed) {
  const hues = [
    ["#F8E8EC", "#EAB7C3"], ["#F3E3D3", "#C69A82"],
    ["#EAD4DA", "#C98291"], ["#F6E7EF", "#A95F73"]
  ];
  const [a, b] = hues[(seed || 0) % hues.length];
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/>' +
    "</linearGradient></defs>" +
    '<rect width="600" height="750" fill="url(#g)"/>' +
    '<text x="300" y="380" text-anchor="middle" font-family="Georgia" font-size="34" fill="#7a5561">NailMuse</text></svg>';
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

/* ---------- 1. localStorage store ---------- */
const LS_DESIGNS = "nm_designs_v2";   // versioned: old numeric-date seeds are dropped
const LS_FAVS    = "nm_favs_v2";
const LS_LIKES   = "nm_likes_v2";
const LS_THEME   = "nm_theme_v2";

function readLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) { return fallback; }
}
function writeLS(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage full/blocked */ }
}

/* ---------- 2. Demo data (24 designs, 8 categories) ---------- */
const SEED_DESIGNS = [
  { id: 1,  title: "Classic Parisian Tip",  cat: "french",     shape: "Almond",    style: "Timeless French",
    desc: "The icon of elegance: a sheer blush base crowned with a crisp, hand-painted smile line. Finished with a high-gloss top coat for a salon-perfect shine that never goes out of style.",
    colors: ["#FFF9F7", "#F8E8EC", "#FFFFFF"], date: "2025-01-18", likes: 412, img: "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=700&q=80" },
  { id: 2,  title: "Roses & Cream French",  cat: "french",     shape: "Coffin",    style: "Modern French",
    desc: "A softened take on the classic French, pairing a milky nude base with dusty-rose tips. Delicate and wearable, it flatters every skin tone from day to night.",
    colors: ["#F8E8EC", "#C98291", "#FFFFFF"], date: "2025-01-14", likes: 356, img: "https://images.unsplash.com/photo-1610992092114-0e35a92d1a9e?w=700&q=80" },
  { id: 3,  title: "Gold-Lined French",     cat: "french",     shape: "Square",    style: "Luxe French",
    desc: "Crisp ivory tips traced with a whisper of rose-gold shimmer along the smile line. A quiet touch of luxury for brides, galas and everyday glamour alike.",
    colors: ["#FFFFFF", "#C69A82", "#F8E8EC"], date: "2024-12-28", likes: 289, img: "https://images.unsplash.com/photo-1632345031435-1db8cb2d325a?w=700&q=80" },
  { id: 4,  title: "Blush Petal Swirl",     cat: "pink",       shape: "Almond",    style: "Soft Glam",
    desc: "Clouds of blush and rose marble across a milky base, like petals folded into cream. Airbrushed by hand for a dreamy, weightless finish.",
    colors: ["#EAB7C3", "#F8E8EC", "#C98291"], date: "2025-01-16", likes: 478, img: "https://images.unsplash.com/photo-1610992092027-f0d0e1b7db4b?w=700&q=80" },
  { id: 5,  title: "Rose Quartz Gloss",     cat: "pink",       shape: "Oval",      style: "Minimal Sheer",
    desc: "A translucent rose-quartz wash with a jelly-like gloss. Understated, luminous and endlessly wearable — the quiet luxury of nail colour.",
    colors: ["#EAB7C3", "#FFFFFF", "#F8E8EC"], date: "2025-01-05", likes: 301, img: "https://images.unsplash.com/photo-1585831748880-12b084f7cbef?w=700&q=80" },
  { id: 6,  title: "Fuchsia Couture",       cat: "pink",       shape: "Stiletto",  style: "Statement",
    desc: "Saturated couture pink in a sculpted stiletto silhouette, finished mirror-glossy. Bold, feminine and unapologetically glamorous.",
    colors: ["#C98291", "#A95F73", "#EAB7C3"], date: "2024-12-20", likes: 265, img: "https://images.unsplash.com/photo-1636036822079-1fcb03d0e1d8?w=700&q=80" },
  { id: 7,  title: "Liquid Pearl Chrome",   cat: "chrome",     shape: "Almond",    style: "Futuristic",
    desc: "A molten pearl-chrome finish that shifts from silver to soft rose in the light. Applied over a black base for maximum depth and mirror shine.",
    colors: ["#E8E4E6", "#C9C2C5", "#F8E8EC"], date: "2025-01-17", likes: 523, img: "https://images.unsplash.com/photo-1632345031440-4a5b54d0e2f3?w=700&q=80" },
  { id: 8,  title: "Rose Gold Mirror",      cat: "chrome",     shape: "Coffin",    style: "Metallic Luxe",
    desc: "Warm rose-gold chrome buffed to a liquid-metal mirror. Paired with a nude base so the metal reads like jewellery for your hands.",
    colors: ["#C69A82", "#EAB7C3", "#FFFFFF"], date: "2025-01-02", likes: 388, img: "https://images.unsplash.com/photo-1610992092114-c9b0e34dcb62?w=700&q=80" },
  { id: 9,  title: "Glazed Donut Sheen",    cat: "chrome",     shape: "Short Oval", style: "Hailey Chrome",
    desc: "The viral glazed finish: a pearlescent white veil over a nude base, sealed with chrome powder. Understated, expensive-looking and everywhere this season.",
    colors: ["#FFFFFF", "#F8E8EC", "#E8E4E6"], date: "2024-12-15", likes: 445, img: "https://images.unsplash.com/photo-1632345031671-98e0a568c6a9?w=700&q=80" },
  { id: 10, title: "Hand-Painted Blossom",  cat: "floral",     shape: "Almond",    style: "Romantic",
    desc: "Fine brushwork paints blush blossoms and trailing green stems across a porcelain base. Each nail is a tiny canvas — no two exactly alike.",
    colors: ["#F8E8EC", "#C98291", "#7A8B6F"], date: "2025-01-12", likes: 367, img: "https://images.unsplash.com/photo-1604654894610-6f4d8e2c0129?w=700&q=80" },
  { id: 11, title: "Dried Bloom Accent",    cat: "floral",     shape: "Square",    style: "Botanical",
    desc: "Real pressed-flower accents sealed under glass-smooth gel on a sheer nude base. Delicate, organic and quietly one-of-a-kind.",
    colors: ["#FFF9F7", "#C69A82", "#A95F73"], date: "2024-12-30", likes: 244, img: "https://images.unsplash.com/photo-1610992092027-8a3d1010eb0b?w=700&q=80" },
  { id: 12, title: "Rose Vine French",      cat: "floral",     shape: "Oval",      style: "Garden French",
    desc: "A classic French tip reimagined with miniature rose vines climbing the nail edge. Tradition and romance in a single design.",
    colors: ["#FFFFFF", "#C98291", "#EAB7C3"], date: "2024-12-10", likes: 210, img: "https://images.unsplash.com/photo-1632345031435-2db8cb2d325a?w=700&q=80" },
  { id: 13, title: "Champagne Glitter Fade", cat: "glitter",   shape: "Coffin",    style: "Party Luxe",
    desc: "Fine champagne glitter melts from a dense tip into a bare base. Celebration-ready sparkle that still feels refined up close.",
    colors: ["#C69A82", "#F8E8EC", "#FFFFFF"], date: "2025-01-15", likes: 498, img: "https://images.unsplash.com/photo-1636036822079-2fcb03d0e1d8?w=700&q=80" },
  { id: 14, title: "Rose Dust Shimmer",     cat: "glitter",    shape: "Short Oval", style: "Everyday Sparkle",
    desc: "A whisper-fine rose shimmer suspended in a sheer pink jelly. Catches the light softly — sparkle you can wear to the office.",
    colors: ["#EAB7C3", "#C98291", "#FFF9F7"], date: "2025-01-03", likes: 322, img: "https://images.unsplash.com/photo-1604654894610-df63bc536372?w=700&q=80" },
  { id: 15, title: "Midnight Sequin",       cat: "glitter",    shape: "Stiletto",  style: "Evening Glam",
    desc: "Deep plum-black densely packed with micro sequins, like a starlit sky. Dramatic length and full-coverage sparkle for the boldest nights.",
    colors: ["#382B30", "#A95F73", "#C69A82"], date: "2024-12-22", likes: 276, img: "https://images.unsplash.com/photo-1632345031671-98e0a568c6aa?w=700&q=80" },
  { id: 16, title: "Ivory Bridal Elegance", cat: "bridal",     shape: "Almond",    style: "Bridal Classic",
    desc: "Soft ivory almond nails with pearl micro-caviar at the cuticle and a single crystal accent. Made for rings, bouquets and close-up photographs.",
    colors: ["#FFFFFF", "#F8E8EC", "#C69A82"], date: "2025-01-10", likes: 431, img: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=700&q=80" },
  { id: 17, title: "Pearl & Lace Bridal",   cat: "bridal",     shape: "Oval",      style: "Romantic Bridal",
    desc: "Sheer blush overlaid with hand-drawn lace patterning and a single freshwater-pearl accent nail. Timeless romance from ceremony to last dance.",
    colors: ["#F8E8EC", "#FFFFFF", "#C98291"], date: "2024-12-26", likes: 359, img: "https://images.unsplash.com/photo-1604654894610-6f4d8e2c0130?w=700&q=80" },
  { id: 18, title: "Blushing Bride Ombre",  cat: "bridal",     shape: "Coffin",    style: "Modern Bridal",
    desc: "A seamless blush-to-ivory ombré crowned with fine rose-gold foil flecks. Soft-focus perfection for the modern bride.",
    colors: ["#EAB7C3", "#FFFFFF", "#C69A82"], date: "2024-12-08", likes: 298, img: "https://images.unsplash.com/photo-1610992092114-0e35a92d1a9f?w=700&q=80" },
  { id: 19, title: "Bare Silk Minimal",     cat: "minimalist", shape: "Short Oval", style: "Clean Girl",
    desc: "One perfect coat of milky silk with a razor-thin white edge. The 'clean girl' aesthetic distilled: groomed, glossy and effortless.",
    colors: ["#FFF9F7", "#FFFFFF", "#F8E8EC"], date: "2025-01-13", likes: 387, img: "https://images.unsplash.com/photo-1632345031435-3db8cb2d325a?w=700&q=80" },
  { id: 20, title: "Single Line Muse",      cat: "minimalist", shape: "Square",    style: "Line Art",
    desc: "A single hand-drawn rose-gold line arcs across a bare nail. One gesture, endless elegance — minimalism with intention.",
    colors: ["#FFF9F7", "#C69A82", "#382B30"], date: "2024-12-18", likes: 254, img: "https://images.unsplash.com/photo-1604654894610-df63bc536373?w=700&q=80" },
  { id: 21, title: "Negative Space Nude",   cat: "minimalist", shape: "Almond",    style: "Architectural",
    desc: "Geometric cut-outs of bare nail framed by crisp nude lacquer. Playful negative space that stays thoroughly grown-up.",
    colors: ["#F8E8EC", "#382B30", "#FFF9F7"], date: "2024-12-05", likes: 198, img: "https://images.unsplash.com/photo-1610992092027-f0d0e1b7db4c?w=700&q=80" },
  { id: 22, title: "Sculpted Blush Acrylic", cat: "acrylic",   shape: "Coffin",    style: "Structured Glam",
    desc: "Flawlessly sculpted acrylic coffin nails in a milky blush, with perfect apex and razor-clean sidewalls. Structure is the luxury here.",
    colors: ["#EAB7C3", "#FFFFFF", "#F8E8EC"], date: "2025-01-08", likes: 341, img: "https://images.unsplash.com/photo-1636036822079-3fcb03d0e1d8?w=700&q=80" },
  { id: 23, title: "Rose Marble Acrylics",  cat: "acrylic",    shape: "Square",    style: "Marble Art",
    desc: "Long square acrylics wrapped in rose-veined marble, each stone matched across the set. Dramatic length with gallery-level detail.",
    colors: ["#C98291", "#FFFFFF", "#A95F73"], date: "2024-12-27", likes: 315, img: "https://images.unsplash.com/photo-1632345031671-98e0a568c6ab?w=700&q=80" },
  { id: 24, title: "Chocolate Chrome Tips", cat: "acrylic",    shape: "Tapered",   style: "Mocha Luxe",
    desc: "Sculpted tapered acrylics with glossy chocolate-chrome tips over a nude base. Rich, warm and unmistakably high-end for the season.",
    colors: ["#C69A82", "#382B30", "#F8E8EC"], date: "2024-12-12", likes: 287, img: "https://images.unsplash.com/photo-1604654894610-6f4d8e2c0131?w=700&q=80" }
];

/* ---------- 3. Data access ---------- */
function getDesigns() {
  let list = readLS(LS_DESIGNS, null);
  if (!Array.isArray(list) || list.length !== SEED_DESIGNS.length) {
    list = SEED_DESIGNS.slice();
    saveDesigns(list);
  }
  return list;
}
function saveDesigns(list) { writeLS(LS_DESIGNS, list); }

function getFavs()      { return readLS(LS_FAVS, []); }
function isFav(id)      { return getFavs().includes(id); }
function toggleFav(id) {
  const favs = getFavs();
  const i = favs.indexOf(id);
  if (i > -1) { favs.splice(i, 1); } else { favs.push(id); }
  writeLS(LS_FAVS, favs);
  return i === -1; // true = now saved
}

function getUserLikes() { return readLS(LS_LIKES, []); }
function hasLiked(id)   { return getUserLikes().includes(id); }
function toggleLike(id) {
  const likes = getUserLikes();
  const designs = getDesigns();
  const d = designs.find((x) => x.id === id);
  const i = likes.indexOf(id);
  if (i > -1) {
    likes.splice(i, 1);
    if (d && typeof d.likes === "number") d.likes = Math.max(0, d.likes - 1);
  } else {
    likes.push(id);
    if (d && typeof d.likes === "number") d.likes += 1;
  }
  writeLS(LS_LIKES, likes);
  saveDesigns(designs);
  return i === -1; // true = now liked
}
function likeCount(d) {
  return (typeof d.likes === "number" ? d.likes : 0) + (hasLiked(d.id) && !d._countedLike ? 0 : 0);
}

/* ---------- 4. Card markup + wiring (shared by gallery/home/favs) ---------- */
function cardHTML(d) {
  const liked = hasLiked(d.id);
  return '' +
  '<article class="m-item" data-id="' + d.id + '">' +
    '<div class="m-media">' +
      '<img src="' + esc(d.img) + '" alt="' + esc(d.title) + ' nail art design" loading="lazy" ' +
        'onerror="this.onerror=null;this.src=\'' + imgFallback(d.id) + '\'">' +
      '<div class="m-overlay">' +
        '<span class="m-cat">' + esc(d.cat) + '</span>' +
        '<div class="m-actions">' +
          '<button class="icon-btn like-btn' + (liked ? " liked" : "") + '" aria-label="Like this design" title="Like">' +
            '<svg viewBox="0 0 24 24" width="18" height="18" fill="' + (liked ? "currentColor" : "none") + '" stroke="currentColor" stroke-width="2"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>' +
            '<span class="likes">' + likeCount(d) + '</span>' +
          '</button>' +
          '<button class="icon-btn fav-btn' + (isFav(d.id) ? " faved" : "") + '" aria-label="Save to favorites" title="Save">' +
            '<svg viewBox="0 0 24 24" width="18" height="18" fill="' + (isFav(d.id) ? "currentColor" : "none") + '" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>' +
          '</button>' +
          '<button class="icon-btn view-btn" aria-label="View design details" title="View">' +
            '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/></svg>' +
          '</button>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="m-info"><h3>' + esc(d.title) + '</h3><span class="m-cat-label">' + esc(d.cat) + '</span></div>' +
  '</article>';
}

/* Delegated wiring for every rendered card grid */
function bindCards(rootSel) {
  const root = $(rootSel);
  if (!root) return;
  root.addEventListener("click", (e) => {
    const item = e.target.closest(".m-item");
    if (!item) return;
    const id = Number(item.dataset.id);
    const designs = getDesigns();
    const d = designs.find((x) => x.id === id);
    if (!d) return;

    const likeBtn = e.target.closest(".like-btn");
    if (likeBtn) {
      const nowLiked = toggleLike(id);
      likeBtn.classList.toggle("liked", nowLiked);
      const svg = likeBtn.querySelector("svg");
      if (svg) svg.setAttribute("fill", nowLiked ? "currentColor" : "none");
      const count = likeBtn.querySelector(".likes");
      if (count) count.textContent = likeCount(d);
      if ($("#trendGrid")) renderTrending(); // keep trending likes in sync
      return;
    }
    const favBtn = e.target.closest(".fav-btn");
    if (favBtn) {
      const nowFav = toggleFav(id);
      favBtn.classList.toggle("faved", nowFav);
      const svg = favBtn.querySelector("svg");
      if (svg) svg.setAttribute("fill", nowFav ? "currentColor" : "none");
      updateFavCount();
      toast(nowFav ? "Saved to favorites" : "Removed from favorites", nowFav ? "ok" : "");
      if ($("#favGrid")) renderFavorites();
      return;
    }
    if (e.target.closest(".view-btn")) { openDetail(id); return; }
    /* clicking the image itself opens details too */
    if (e.target.closest(".m-media")) openDetail(id);
  });
}

/* ---------- 5. Theme (light / dark) ---------- */
function applyTheme(mode) {
  document.documentElement.setAttribute("data-theme", mode);
  const btn = $("#themeToggle");
  if (btn) btn.setAttribute("aria-label", mode === "dark" ? "Switch to light mode" : "Switch to dark mode");
}
function initTheme() {
  const saved = readLS(LS_THEME, null) || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  applyTheme(saved);
  const btn = $("#themeToggle");
  if (btn) {
    btn.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      writeLS(LS_THEME, next);
      toast(next === "dark" ? "Dark mode on" : "Light mode on", "ok");
    });
  }
}

/* ---------- 6. Toast ---------- */
let toastTimer = null;
function toast(msg, kind) {
  const t = $("#toast");
  if (!t) return;
  t.textContent = msg;
  t.className = kind === "ok" ? "ok show" : kind === "err" ? "err show" : "show";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
}

/* ---------- 7. Favorites badge ---------- */
function updateFavCount() {
  const el = $("#favCount");
  if (el) {
    const n = getFavs().length;
    el.textContent = n;
    el.style.display = n > 0 ? "grid" : "none";
  }
}

/* ---------- 8. Detail modal (accessible: focus trap + restore) ---------- */
let lastFocused = null;

function openDetail(id) {
  const d = getDesigns().find((x) => x.id === id);
  const modal = $("#detailModal");
  if (!d || !modal) return;

  lastFocused = document.activeElement; // remember trigger for focus restore

  $("#dImg").src = d.img;
  $("#dImg").onerror = function () { this.onerror = null; this.src = imgFallback(d.id); };
  $("#dImg").alt = d.title + " nail art design";
  $("#dCat").textContent = d.cat;
  $("#dTitle").textContent = d.title;
  $("#dDesc").textContent = d.desc;
  $("#dShape").textContent = d.shape;
  $("#dStyle").textContent = d.style;

  $("#dColors").innerHTML = d.colors.map((c, i) =>
    '<span class="swatch" style="background:' + esc(c) + '"><span class="swatch-name">' + esc(c) + '</span></span>'
  ).join("");

  const related = getDesigns().filter((x) => x.cat === d.cat && x.id !== d.id).slice(0, 3);
  $("#dRelated").innerHTML = related.map((r) =>
    '<button class="rel-item" data-rel="' + r.id + '">' +
      '<img src="' + esc(r.img) + '" alt="' + esc(r.title) + '" loading="lazy" ' +
      'onerror="this.onerror=null;this.src=\'' + imgFallback(r.id) + '\'">' +
      '<span>' + esc(r.title) + '</span></button>'
  ).join("");
  $$("#dRelated .rel-item").forEach((b) =>
    b.addEventListener("click", () => openDetail(Number(b.dataset.rel)))
  );

  syncDetailFav(id);
  modal.classList.add("open");
  document.body.style.overflow = "hidden";
  modal.setAttribute("aria-hidden", "false");

  /* move focus into the dialog */
  const closeBtn = modal.querySelector(".modal-close");
  if (closeBtn) closeBtn.focus();

  /* Tab trap: keep keyboard focus inside .modal-panel */
  const panel = modal.querySelector(".modal-panel");
  if (panel) {
    panel.onkeydown = (e) => {
      if (e.key !== "Tab") return;
      const focusables = panel.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])');
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
  }
}

function syncDetailFav(id) {
  const btn = $("#dFav");
  if (!btn) return;
  const fav = isFav(id);
  btn.classList.toggle("btn-primary", !fav);
  btn.classList.toggle("btn-outline", fav);
  btn.textContent = fav ? "Saved to Favorites" : "Save to Favorites";
  btn.dataset.id = id;
}

function closeDetail() {
  const modal = $("#detailModal");
  if (!modal) return;
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  /* restore focus to the element that opened the modal */
  if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  lastFocused = null;
}

function shareDesign(d) {
  const text = d.title + " — discovered on NailMuse";
  if (navigator.share) {
    navigator.share({ title: "NailMuse", text: text }).catch(() => {});
  } else if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(
      () => toast("Design link copied", "ok"),
      () => toast("Could not copy link", "err")
    );
  } else {
    toast("Sharing is not available in this browser", "err");
  }
}

function initModal() {
  const modal = $("#detailModal");
  if (!modal) return;
  $$(".modal-close").forEach((b) => b.addEventListener("click", closeDetail));
  modal.addEventListener("click", (e) => { if (e.target === modal) closeDetail(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) closeDetail();
  });
  const favBtn = $("#dFav");
  if (favBtn) favBtn.addEventListener("click", () => {
    const id = Number(favBtn.dataset.id);
    const nowFav = toggleFav(id);
    syncDetailFav(id);
    updateFavCount();
    toast(nowFav ? "Saved to favorites" : "Removed from favorites", nowFav ? "ok" : "");
    if ($("#favGrid")) renderFavorites();
  });
  const shareBtn = $("#dShare");
  if (shareBtn) shareBtn.addEventListener("click", () => {
    const id = Number(favBtn ? favBtn.dataset.id : 0);
    const d = getDesigns().find((x) => x.id === id);
    if (d) shareDesign(d);
  });
}

/* ---------- 9. Home page ---------- */
function renderHome() {
  const grid = $("#collectionGrid");
  const designs = getDesigns();
  if (grid) {
    const collections = [
      { cat: "french",     title: "French Tip Nails", desc: "The timeless classic, reimagined with modern colour and line." },
      { cat: "pink",       title: "Pink Nail Art",    desc: "From the softest blush to couture fuchsia statements." },
      { cat: "chrome",     title: "Chrome Nails",     desc: "Mirror-metal finishes and the viral glazed pearl sheen." },
      { cat: "floral",     title: "Floral Nails",     desc: "Hand-painted blossoms and pressed botanical accents." },
      { cat: "glitter",    title: "Glitter Nails",    desc: "Champagne fades and sequin drama for the light to catch." },
      { cat: "bridal",     title: "Bridal Nails",     desc: "Pearls, lace and ivory elegance for the perfect day." }
    ];
    grid.innerHTML = collections.map((c, i) => {
      const d = designs.find((x) => x.cat === c.cat) || designs[i % designs.length];
      return '' +
      '<article class="col-card reveal">' +
        '<div class="col-media"><img src="' + esc(d.img) + '" alt="' + esc(c.title) + '" loading="lazy" ' +
          'onerror="this.onerror=null;this.src=\'' + imgFallback(d.id) + '\'"></div>' +
        '<div class="col-overlay">' +
          '<h3>' + esc(c.title) + '</h3>' +
          '<p>' + esc(c.desc) + '</p>' +
          '<a class="col-link" href="gallery.html?cat=' + esc(c.cat) + '">Explore Collection</a>' +
        '</div>' +
      '</article>';
    }).join("");
    observeReveals();
  }

  const preview = $("#previewGrid");
  if (preview) {
    const picks = designs.slice().sort((a, b) => likeCount(b) - likeCount(a)).slice(0, 8);
    preview.innerHTML = picks.map(cardHTML).join("");
    bindCards("#previewGrid");
  }

  renderTrending(); // home owns the trending grid
}

/* ---------- 10. Trending ---------- */
function renderTrending() {
  const grid = $("#trendGrid");
  if (!grid) return;
  const top = getDesigns().slice().sort((a, b) => likeCount(b) - likeCount(a)).slice(0, 4);
  grid.innerHTML = top.map((d, i) =>
    '<article class="trend-card" data-id="' + d.id + '">' +
      '<div class="trend-media"><span class="trend-rank">0' + (i + 1) + '</span>' +
        '<img src="' + esc(d.img) + '" alt="' + esc(d.title) + '" loading="lazy" ' +
        'onerror="this.onerror=null;this.src=\'' + imgFallback(d.id) + '\'"></div>' +
      '<div class="trend-body">' +
        '<div class="trend-meta"><span class="m-cat-label">' + esc(d.cat) + '</span>' +
          '<span class="likes">' + likeCount(d) + ' likes</span></div>' +
        '<h3>' + esc(d.title) + '</h3>' +
        '<div class="trend-actions">' +
          '<button class="btn btn-outline btn-sm trend-fav' + (isFav(d.id) ? " faved" : "") + '" data-id="' + d.id + '">' +
            (isFav(d.id) ? "Saved" : "Favorite") + '</button>' +
          '<button class="btn btn-ghost btn-sm trend-view" data-id="' + d.id + '">View Design</button>' +
        '</div>' +
      '</div>' +
    '</article>'
  ).join("");

  grid.querySelectorAll(".trend-fav").forEach((b) => b.addEventListener("click", () => {
    const id = Number(b.dataset.id);
    const nowFav = toggleFav(id);
    b.classList.toggle("faved", nowFav);
    b.textContent = nowFav ? "Saved" : "Favorite";
    updateFavCount();
    toast(nowFav ? "Saved to favorites" : "Removed from favorites", nowFav ? "ok" : "");
    if ($("#favGrid")) renderFavorites();
  }));
  grid.querySelectorAll(".trend-view").forEach((b) =>
    b.addEventListener("click", () => openDetail(Number(b.dataset.id)))
  );
}

/* ---------- 11. Gallery (search, filters, sort, load more) ---------- */
const PAGE_SIZE = 8;
let galleryState = { q: "", cat: "all", sort: "latest", shown: PAGE_SIZE };

/* Sort comparator — dates are coerced to String so numeric or missing
   values from older localStorage seeds can never crash localeCompare. */
function filteredDesigns() {
  const q = galleryState.q.toLowerCase();
  let list = getDesigns().filter((d) => {
    const matchCat = galleryState.cat === "all" || d.cat === galleryState.cat;
    const matchQ = !q || (d.title + " " + d.cat + " " + d.style + " " + d.shape).toLowerCase().includes(q);
    return matchCat && matchQ;
  });
  if (galleryState.sort === "popular") {
    list.sort((a, b) => likeCount(b) - likeCount(a));
  } else {
    list.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }
  return list;
}

function renderGallery() {
  const grid = $("#masonry");
  if (!grid) return;
  const all = filteredDesigns();
  const slice = all.slice(0, galleryState.shown);

  grid.innerHTML = slice.map(cardHTML).join("");
  bindCards("#masonry");
  updateFavCount();

  const count = $("#resultCount");
  if (count) count.textContent = all.length + (all.length === 1 ? " design" : " designs");

  const btn = $("#loadMoreBtn");
  if (btn) btn.style.display = all.length > galleryState.shown ? "inline-flex" : "none";

  const empty = $("#emptyMsg");
  if (empty) empty.style.display = all.length === 0 ? "block" : "none";
}

function initGallery() {
  const params = new URLSearchParams(window.location.search);
  const catParam = params.get("cat");
  if (catParam) galleryState.cat = catParam;

  renderGallery();

  const filters = $("#catFilters");
  if (filters) {
    filters.querySelectorAll(".filter-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.cat === galleryState.cat);
      b.addEventListener("click", () => {
        galleryState.cat = b.dataset.cat;
        galleryState.shown = PAGE_SIZE;
        filters.querySelectorAll(".filter-btn").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        renderGallery();
      });
    });
  }

  const search = $("#searchInput");
  if (search) {
    let deb;
    search.addEventListener("input", () => {
      clearTimeout(deb);
      deb = setTimeout(() => {
        galleryState.q = search.value.trim();
        galleryState.shown = PAGE_SIZE;
        renderGallery();
      }, 220);
    });
  }
  const searchBtn = $("#searchBtn");
  if (searchBtn) searchBtn.addEventListener("click", () => {
    if (search) { search.focus(); search.scrollIntoView({ behavior: "smooth", block: "center" }); }
  });

  const sortSel = $("#sortSelect");
  if (sortSel) sortSel.addEventListener("change", () => {
    galleryState.sort = sortSel.value;
    galleryState.shown = PAGE_SIZE;
    renderGallery();
  });

  const more = $("#loadMoreBtn");
  if (more) more.addEventListener("click", () => {
    galleryState.shown += PAGE_SIZE;
    renderGallery();
    toast("More designs loaded", "ok");
  });
}

/* ---------- 12. Favorites page ---------- */
function renderFavorites() {
  const grid = $("#favGrid");
  const empty = $("#favEmpty");
  if (!grid) return;
  const favIds = getFavs();
  const designs = getDesigns().filter((d) => favIds.includes(d.id));
  grid.innerHTML = designs.map(cardHTML).join("");
  bindCards("#favGrid");
  updateFavCount();
  if (empty) empty.style.display = designs.length === 0 ? "block" : "none";
  grid.style.display = designs.length === 0 ? "none" : "";
}

/* ---------- 13. Chrome: navbar, menu, newsletter, back-to-top, reveals ---------- */
function onScroll() {
  const nav = $("#navbar");
  const top = $("#toTop");
  const y = window.scrollY;
  if (nav) nav.classList.toggle("scrolled", y > 24);
  if (top) top.classList.toggle("show", y > 500);
}

function initChrome() {
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const toTop = $("#toTop");
  if (toTop) toTop.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: "smooth" }));

  const menuBtn = $("#menuBtn");
  const navLinks = $("#navLinks");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navLinks.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => navLinks.classList.remove("open")));
  }

  const form = $("#newsletterForm");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = $("#nlEmail");
      const msg = $("#nlMsg");
      const val = (email.value || "").trim();
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val);
      if (!valid) {
        msg.textContent = "Please enter a valid email address.";
        msg.className = "err";
        email.focus();
        return;
      }
      msg.textContent = "Welcome to the muse list — check your inbox soon.";
      msg.className = "ok";
      email.value = "";
      toast("Subscribed successfully", "ok");
    });
  }

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
}

/* Scroll-reveal for .reveal elements */
let revealObserver = null;
function observeReveals() {
  if (revealObserver) revealObserver.disconnect();
  const els = $$(".reveal");
  if (!els.length || !("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("in"));
    return;
  }
  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); revealObserver.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  els.forEach((el) => revealObserver.observe(el));
}

/* ---------- 14. Boot (page detection via DOM, not file names) ---------- */
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initChrome();
  initModal();
  updateFavCount();

  if ($("#collectionGrid")) renderHome();          // index.html (renders trending too)
  else if ($("#trendGrid")) renderTrending();      // any other page with a trending grid
  if ($("#masonry")) initGallery();                // gallery.html
  if ($("#favGrid") && !$("#collectionGrid")) renderFavorites(); // favorites.html
});