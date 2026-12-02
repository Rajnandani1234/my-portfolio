// Interactions: menu, scroll reveals, counters, work carousel, testimonials, parallax, cursor, clock, contact form.

const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

/* ---------- Header background after scrolling ---------- */
const header = $(".header");
const onScroll = () => header.classList.toggle("is-scrolled", scrollY > 30);
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- Full-screen menu ---------- */
const menu = $("#menu");
const menuBtn = $("#menu-toggle");
const menuLabel = $(".menu-label", menuBtn);

const setMenu = (open) => {
  if (open) {
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add("is-open"));
  } else {
    menu.classList.remove("is-open");
    setTimeout(() => { if (!menu.classList.contains("is-open")) menu.hidden = true; }, 600);
  }
  document.body.classList.toggle("menu-open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuLabel.textContent = open ? menuLabel.dataset.close : menuLabel.dataset.open;
};
menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
$$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) setMenu(false); });

/* ---------- Reveal on scroll + number counters ---------- */
const countUp = (el) => {
  const target = parseFloat(el.dataset.count);
  const decimals = Number(el.dataset.decimals || 0);
  const suffix = el.dataset.suffix || "";
  if (reduceMotion) return;
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min((now - start) / 1400, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = (target * eased).toFixed(decimals) + suffix;
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

const revealer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    // Also reveal anything already scrolled past (e.g. after jumping from the menu)
    if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
      entry.target.classList.add("is-visible");
      $$("[data-count]", entry.target).forEach(countUp);
      revealer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });

$$(".reveal").forEach((el) => {
  const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
  el.style.transitionDelay = `${Math.min(siblings.indexOf(el), 4) * 90}ms`;
  revealer.observe(el);
});

/* ---------- Work carousel: buttons, drag, progress ---------- */
const carousel = $("#carousel");
const progress = $("#carousel-progress");
const cardStep = () => ($(".work-card", carousel).offsetWidth + 22) * (innerWidth < 700 ? 1 : 2);

const updateProgress = () => {
  const max = carousel.scrollWidth - carousel.clientWidth;
  const ratio = max > 0 ? carousel.scrollLeft / max : 1;
  progress.style.setProperty("--p", `${15 + ratio * 85}%`);
};
carousel.addEventListener("scroll", updateProgress, { passive: true });
addEventListener("resize", updateProgress);
updateProgress();

$("#work-prev").addEventListener("click", () => carousel.scrollBy({ left: -cardStep() }));
$("#work-next").addEventListener("click", () => carousel.scrollBy({ left: cardStep() }));
carousel.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") carousel.scrollBy({ left: cardStep() / 2 });
  if (e.key === "ArrowLeft") carousel.scrollBy({ left: -cardStep() / 2 });
});

// Mouse drag-to-scroll (touch devices already scroll natively)
let drag = null;
carousel.addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "mouse") return;
  drag = { x: e.clientX, left: carousel.scrollLeft, moved: false };
});
addEventListener("pointermove", (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x;
  if (Math.abs(dx) > 5) { drag.moved = true; carousel.classList.add("is-dragging"); }
  if (drag.moved) carousel.scrollLeft = drag.left - dx;
});
addEventListener("pointerup", () => {
  if (drag?.moved) {
    // Swallow the click that follows a drag so cards don't open
    carousel.addEventListener("click", (ev) => ev.preventDefault(), { capture: true, once: true });
  }
  drag = null;
  carousel.classList.remove("is-dragging");
});

/* ---------- Testimonials ---------- */
const testi = $("#testi-track");
const testiStep = () => $(".testi", testi).offsetWidth + 20;
$("#testi-prev").addEventListener("click", () => testi.scrollBy({ left: -testiStep() }));
$("#testi-next").addEventListener("click", () => {
  const atEnd = testi.scrollLeft + testi.clientWidth >= testi.scrollWidth - 4;
  testi.scrollTo({ left: atEnd ? 0 : testi.scrollLeft + testiStep() });
});

/* ---------- Hero parallax on the floating cards ---------- */
const hero = $(".hero");
const floaters = $$(".float-card");
if (finePointer && !reduceMotion) {
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    floaters.forEach((card) => {
      const d = parseFloat(card.dataset.depth || 1);
      card.style.setProperty("--px", `${x * -40 * d}px`);
      card.style.setProperty("--py", `${y * -30 * d}px`);
    });
  });
  hero.addEventListener("pointerleave", () => floaters.forEach((c) => { c.style.setProperty("--px", "0px"); c.style.setProperty("--py", "0px"); }));
}

/* ---------- Cursor dot ---------- */
const dot = $(".cursor-dot");
if (finePointer && !reduceMotion) {
  addEventListener("pointermove", (e) => {
    dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    dot.classList.add("is-on");
    dot.classList.toggle("is-hover", !!e.target.closest("a, button, .work-card"));
  });
  document.addEventListener("pointerleave", () => dot.classList.remove("is-on"));
}

/* ---------- Local clock in the footer (change timeZone to yours) ---------- */
const clock = $("#clock");
const fmt = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", weekday: "long" });
const tickClock = () => { clock.textContent = `${fmt.format(new Date())} (IST)`; };
tickClock();
setInterval(tickClock, 20000);

/* ---------- Contact form ----------
   If "action" points at a form service (e.g. https://formspree.io/f/xxxx) the message is
   posted there; otherwise the visitor's email app opens with it pre-filled. */
const form = $(".contact-form");
const status = $(".form-status", form);
const EMAIL = $('a[href^="mailto:"]').getAttribute("href").slice(7);

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = new FormData(form);
  const action = form.getAttribute("action");
  status.classList.remove("is-error");

  if (action && action.startsWith("http")) {
    status.textContent = "Sending…";
    try {
      const res = await fetch(action, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error();
      form.reset();
      status.textContent = "Thanks! I'll reply within a day.";
    } catch {
      status.classList.add("is-error");
      status.textContent = `Something went wrong. Email me at ${EMAIL}.`;
    }
    return;
  }

  const subject = encodeURIComponent(`Portfolio message from ${data.get("name")}`);
  const body = encodeURIComponent(`${data.get("message")}\n\n— ${data.get("name")} (${data.get("email")})`);
  location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
  status.textContent = "Opening your email app…";
});

$("#year").textContent = new Date().getFullYear();
