(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // mobile menu
  const btn = $(".menu-btn"), nav = $("#mobile-nav");
  if (btn && nav) {
    const setMenu = (open) => {
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.hidden = !open;
    };
    btn.addEventListener("click", () => setMenu(btn.getAttribute("aria-expanded") !== "true"));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !nav.hidden) { setMenu(false); btn.focus(); } });
    document.addEventListener("click", (e) => { if (!nav.hidden && !e.target.closest(".site-header")) setMenu(false); });
    nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  }

  // hide the floating WhatsApp button while the catalogue is on screen (each card has its own Order now)
  const fab = $(".float-wa"), area = $(".cat-area");
  if (fab && area && "IntersectionObserver" in window) {
    new IntersectionObserver(([en]) => fab.classList.toggle("is-hidden", en.isIntersecting)).observe(area);
  }

  // category buttons: show a fade at the edge while more can be scrolled into view
  $$(".chips").forEach(ch => {
    const upd = () => ch.classList.toggle("more-right", ch.scrollWidth - ch.clientWidth - ch.scrollLeft > 4);
    ch.addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); upd();
  });

  // listing dialog
  const dlg = $(".lot-dialog");
  if (dlg && window.LISTINGS) {
    const Q = window.QUOTE || {};
    const open = (i) => {
      const l = window.LISTINGS[i]; if (!l) return;
      $(".dlg-cat", dlg).textContent = l.cat;
      $("#dlg-title", dlg).textContent = l.title;
      $(".dlg-note", dlg).textContent = l.note;
      const pr = $(".dlg-price", dlg); if (pr) { pr.innerHTML = l.price ? `From <b>£${esc(l.price)}</b>/pc · exclusive of shipping` : ""; pr.hidden = !l.price; }
      $(".dlg-desc", dlg).innerHTML = l.desc ? l.desc.split(/\n\s*\n/).map(p => `<p>${esc(p)}</p>`).join("") : "";
      // gallery: one big item at a time, thumbnails underneath; videos come right after the first photo
      const items = l.photos.map((p, k) => ({ html: `<img src="${esc(p)}" alt="${esc(l.title)} photo ${k + 1}"${k ? ' loading="lazy"' : ""}>`, th: `<img src="${esc(l.thumbs?.[k] || p)}" alt="" loading="lazy">`, label: `Photo ${k + 1}` }));
      const vids = (l.videos || []).map((v, k) => ({ html: `<video controls playsinline preload="metadata"><source src="${esc(v)}#t=0.1" type="video/mp4"></video>`, th: `<video muted playsinline preload="metadata" tabindex="-1"><source src="${esc(v)}#t=0.1" type="video/mp4"></video><span class="play" aria-hidden="true">▶</span>`, label: `Video ${k + 1}` }));
      items.splice(Math.min(1, items.length), 0, ...vids);
      if (l.embed) items.push({ html: l.embed, th: `<span class="play" aria-hidden="true">▶</span>`, label: "Video" });
      const box = $(".dlg-media", dlg), cnt = $(".dlg-count", dlg), thumbs = $(".dlg-thumbs", dlg);
      box.innerHTML = items.map(it => `<div class="dlg-slide">${it.html}</div>`).join("");
      thumbs.innerHTML = items.length > 1 ? items.map((it, k) => `<button type="button" class="dlg-th${it.label.startsWith("Video") ? " is-video" : ""}" data-k="${k}" aria-label="${it.label}">${it.th}</button>`).join("") : "";
      $$(".dlg-nav", dlg).forEach(b => b.hidden = items.length < 2);
      cnt.hidden = items.length < 2;
      let cur = -1;
      const setCur = (k) => {
        if (k === cur) return; cur = k;
        cnt.textContent = `${k + 1} / ${items.length}`;
        $$(".dlg-th", thumbs).forEach((t, i) => { t.setAttribute("aria-current", String(i === k)); if (i === k) t.scrollIntoView({ block: "nearest", inline: "nearest" }); });
        $$(".dlg-slide video", box).forEach((v, i) => { if (!v.closest(".dlg-slide").isSameNode(box.children[k])) v.pause(); });
        $(".dlg-prev", dlg).disabled = k === 0; $(".dlg-next", dlg).disabled = k === items.length - 1;
      };
      dlg._go = (k) => { k = Math.max(0, Math.min(items.length - 1, k)); box.scrollTo({ left: k * box.clientWidth, behavior: "smooth" }); setCur(k); };
      box.onscroll = () => setCur(Math.round(box.scrollLeft / Math.max(1, box.clientWidth)));
      box.scrollTo(0, 0); setCur(0);
      const msg = `Hi ReUnion 31, I'd like a quote for ${l.title} – ${l.cat}.`;
      const dq = $(".dlg-quote", dlg); if (dq) dq.href = `/contact.html?listing=${encodeURIComponent(l.title + " – " + l.cat)}`;
      const wa = $(".dlg-wa", dlg);
      if (wa && Q.wa) { wa.href = `https://wa.me/${Q.wa}?text=${encodeURIComponent(msg)}`; wa.setAttribute("data-umami-event-listing", `${l.title} – ${l.cat}`); }
      dlg.showModal();
      $(".dlg-close", dlg).focus();
    };
    document.addEventListener("click", (e) => {
      const b = e.target.closest(".lot-open");
      if (b) open(+b.closest(".lot").dataset.i);
    });
    $(".dlg-close", dlg).addEventListener("click", () => dlg.close());
    $(".dlg-thumbs", dlg).addEventListener("click", (e) => { const t = e.target.closest(".dlg-th"); if (t) dlg._go(+t.dataset.k); });
    $(".dlg-prev", dlg).addEventListener("click", () => dlg._go(Math.round($(".dlg-media", dlg).scrollLeft / $(".dlg-media", dlg).clientWidth) - 1));
    $(".dlg-next", dlg).addEventListener("click", () => dlg._go(Math.round($(".dlg-media", dlg).scrollLeft / $(".dlg-media", dlg).clientWidth) + 1));
    $(".dlg-media", dlg).addEventListener("keydown", (e) => { if (e.key === "ArrowRight") { e.preventDefault(); $(".dlg-next", dlg).click(); } if (e.key === "ArrowLeft") { e.preventDefault(); $(".dlg-prev", dlg).click(); } });
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", () => { $$("video", dlg).forEach(v => v.pause()); $(".dlg-media", dlg).innerHTML = ""; $(".dlg-thumbs", dlg).innerHTML = ""; });
  }

  // catalogue filters
  const q = $("#q");
  if (q) {
    const brand = $("#brand"), chips = $$(".cat-area .chip");
    const lots = $$(".catalogue .lot"), secs = $$(".cat-sec"), count = $("#result-count"), empty = $(".catalogue .empty");
    const params = new URLSearchParams(location.search);
    let cat = params.get("cat") || "";
    if (params.get("brand")) {
      const want = params.get("brand").toLowerCase();
      const opt = [...brand.options].find(o => o.value.toLowerCase() === want) || [...brand.options].find(o => o.value.toLowerCase().split(/\s*\/\s*/).includes(want));
      if (opt) brand.value = opt.value; else q.value = params.get("brand");
    }
    if (params.get("q")) q.value = params.get("q");
    const apply = (push) => {
      const term = q.value.trim().toLowerCase(), b = brand.value;
      let n = 0;
      lots.forEach(el => {
        const ok = (!cat || el.dataset.cat === cat) && (!b || el.dataset.brand === b) && (!term || el.dataset.search.includes(term));
        el.hidden = !ok; if (ok) n++;
      });
      secs.forEach(s => s.hidden = !$$(".lot:not([hidden])", s).length);
      chips.forEach(c => c.setAttribute("aria-pressed", String(c.dataset.cat === cat)));
      const total = lots.length;
      count.textContent = n === total ? `${total} listings in ${secs.length} categories` : `${n} of ${total} listings`;
      empty.hidden = n > 0;
      if (push) {
        const p = new URLSearchParams();
        if (cat) p.set("cat", cat); if (b) p.set("brand", b); if (term) p.set("q", term);
        history.replaceState(null, "", location.pathname + (p.toString() ? "?" + p : ""));
      }
    };
    chips.forEach(c => c.addEventListener("click", () => { cat = c.dataset.cat; apply(true); c.scrollIntoView({ block: "nearest", inline: "nearest" }); }));
    q.addEventListener("input", () => apply(true));
    brand.addEventListener("change", () => apply(true));
    $(".reset")?.addEventListener("click", () => { cat = ""; q.value = ""; brand.value = ""; apply(true); });
    apply(false);
  }

  // gallery filter
  const mf = $$(".media-filter .chip");
  if (mf.length) mf.forEach(c => c.addEventListener("click", () => {
    const show = c.dataset.show;
    mf.forEach(x => x.setAttribute("aria-pressed", String(x === c)));
    $$(".media-grid .media-item").forEach(m => {
      const v = m.classList.contains("is-video");
      m.hidden = show === "photo" ? v : show === "video" ? !v : false;
    });
  }));

  // photo lightbox
  let lb;
  document.addEventListener("click", (e) => {
    const z = e.target.closest(".zoom"); if (!z) return;
    if (!lb) {
      lb = document.createElement("dialog"); lb.className = "lightbox";
      lb.innerHTML = `<img alt="">`; document.body.appendChild(lb);
      lb.addEventListener("click", () => lb.close());
    }
    const im = lb.querySelector("img"); im.src = z.dataset.src; im.alt = z.getAttribute("aria-label") || "";
    lb.showModal();
  });

  // contact: prefill from a listing
  const form = $(".quote-form");
  if (form) {
    const l = new URLSearchParams(location.search).get("listing");
    if (l) { const m = form.querySelector("textarea[name=message]"); if (m && !m.value) m.value = `I'm interested in: ${l}\n\nQuantity / sizes: `; }
  }
})();
