/* designoutlaw.com: behavior for every page. Each part skips itself on pages
   that don't have the matching element. */
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const EASE_OUT = "cubic-bezier(0, 0, 0.58, 1)";
  const GLIDE = "cubic-bezier(0.22, 0.61, 0.36, 1)";

  /* Run a change that makes an element taller or shorter, and animate it. */
  function resize(el, change, duration, easing) {
    if (calm.matches) return change();
    const before = el.getBoundingClientRect().height;
    change();
    const after = el.getBoundingClientRect().height;
    if (before === after) return;
    const overflow = el.style.overflow;
    const restore = () => { el.style.overflow = overflow; };
    el.style.overflow = "hidden";
    el.animate([{ height: `${before}px` }, { height: `${after}px` }], { duration, easing })
      .finished.then(restore, restore);
  }

  /* ----- Opening the files straight from a folder -----
     A web server turns "travelcover/" into "travelcover/index.html". A folder
     on your computer doesn't, so fill that in. Does nothing on the live site. */
  if (location.protocol === "file:") {
    document.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href");
      if (/^(https?:|mailto:|#)/.test(href)) return;
      a.setAttribute("href", href.replace(/\/(?=#|$)/, "/index.html"));
    });
  }

  /* ----- Phone menu ----- */
  const menuButton = document.getElementById("nav-toggle");
  const menu = document.getElementById("nav-menu");
  if (menuButton && menu) {
    const setOpen = (open) => {
      resize(menu, () => { menu.hidden = !open; }, 256, GLIDE);
      menuButton.setAttribute("aria-expanded", String(open));
    };
    menuButton.addEventListener("click", (e) => { e.stopPropagation(); setOpen(menu.hidden); });
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) setOpen(false); });
    document.addEventListener("click", (e) => { if (!menu.hidden && !menu.contains(e.target)) setOpen(false); });
  }

  /* ----- Smooth scrolling to a section ----- */
  const topOf = (el) => el.getBoundingClientRect().top + scrollY;

  function glideTo(y) {
    const start = scrollY;
    if (calm.matches || y === start) return scrollTo(0, y);
    let began = null;
    const step = (now) => {
      began ??= now;
      const t = Math.min(1, (now - began) / 300);
      scrollTo(0, start + (y - start) * (1 - (1 - t) ** 3));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    const section = link && document.getElementById(link.hash.slice(1));
    if (!section) return;
    e.preventDefault();
    glideTo(topOf(section));
    history.pushState(null, "", link.hash);
    // Move keyboard focus along with the scroll.
    if (!section.hasAttribute("tabindex")) section.tabIndex = -1;
    section.focus({ preventScroll: true });
  });

  // Arriving from another page at, say, #work: land on it once images have loaded.
  addEventListener("load", () => {
    const section = location.hash && document.getElementById(location.hash.slice(1));
    if (section) scrollTo(0, topOf(section));
  });

  /* ----- Underline the current section in the nav ----- */
  const sectionLinks = [...document.querySelectorAll('.nav__link[href^="#"]')];
  if (sectionLinks.length) {
    const sections = [...new Set(sectionLinks.map((a) => document.getElementById(a.hash.slice(1))))].filter(Boolean);
    let queued = false;
    const update = () => {
      queued = false;
      let current = sections.filter((s) => s.getBoundingClientRect().top <= innerHeight / 3).pop();
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) current = sections.at(-1);
      sectionLinks.forEach((a) => {
        if (current && a.hash === `#${current.id}`) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    document.addEventListener("click", queue);
    update();
  }

  /* ----- Experience list ----- */
  document.querySelectorAll(".job__head").forEach((head) => {
    const job = head.closest(".job");
    head.addEventListener("click", () => {
      const open = !job.hasAttribute("data-open");
      resize(job, () => {
        job.toggleAttribute("data-open", open);
        job.querySelector(".job__body").hidden = !open;
      }, 200, EASE_OUT);
      head.setAttribute("aria-expanded", String(open));
    });
  });

  const more = document.getElementById("experience-toggle");
  if (more) {
    const list = document.getElementById("experience-list");
    more.addEventListener("click", () => {
      const open = !list.hasAttribute("data-expanded");
      resize(list, () => list.toggleAttribute("data-expanded", open), 383, GLIDE);
      more.setAttribute("aria-expanded", String(open));
      more.querySelector("[data-label-more]").hidden = open;
      more.querySelector("[data-label-less]").hidden = !open;
      more.classList.toggle("textbutton--up", open);
    });
  }

  /* ----- Contact form -----
     Sends to a Google Apps Script (see the README), which saves the
     message to a Google Sheet and emails it. */
  const form = document.querySelector(".form");
  if (form) {
    const button = form.querySelector('button[type="submit"]');
    const label = button.textContent;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (["name", "email", "message"].some((id) => !form.querySelector(`#${id}`).value.trim())) {
        return alert("Please fill in all fields");
      }
      button.disabled = true;
      button.textContent = "Sending...";
      try {
        const response = await fetch(form.action, { method: "POST", body: new URLSearchParams(new FormData(form)) });
        const result = await response.json().catch(() => ({ ok: response.ok }));
        if (!result.ok) throw new Error(result.error || "Send failed");
        alert("Success! I look forward to talking with you.");
        form.reset();
      } catch {
        alert("Weird...there was an error submitting your message. Please try again.");
      }
      button.disabled = false;
      button.textContent = label;
    });
  }
})();
