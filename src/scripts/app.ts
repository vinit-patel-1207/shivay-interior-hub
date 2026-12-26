/**
 * Core page behaviour. Kept small: the animation library (motion.ts) and the 3D
 * room (room3d.ts) are only downloaded when a visitor starts using the page.
 */

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const EASE = 'cubic-bezier(0.22, 0.61, 0.36, 1)';

let motion: typeof import('./motion') | undefined;

/** Small fade/rise used when filtering lists. */
function fadeIn(el: Element, y: number, duration: number, delay = 0) {
  if (reduceMotion()) return;
  el.animate(
    [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }],
    { duration, delay, easing: EASE, fill: 'backwards' },
  );
}

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel));

/* ------------------------------------------------------------------ */
/* Header, dropdowns, mobile navigation                                */
/* ------------------------------------------------------------------ */
function initHeader(signal: AbortSignal) {
  const header = $('[data-header]');
  if (!header) return;
  const update = () => header.classList.toggle('is-solid', window.scrollY > 40);
  update();
  window.addEventListener('scroll', update, { passive: true, signal });

  $$('[data-dropdown]').forEach((dd) => {
    const btn = $<HTMLButtonElement>('[data-dropdown-toggle]', dd);
    if (!btn) return;
    const set = (open: boolean) => {
      dd.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    };
    btn.addEventListener('click', () => set(!dd.classList.contains('is-open')), { signal });
    dd.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { set(false); btn.focus(); }
    }, { signal });
    dd.addEventListener('focusout', (e) => {
      if (!dd.contains(e.relatedTarget as Node)) set(false);
    }, { signal });
  });
}

function initMobileNav(signal: AbortSignal) {
  const nav = $('[data-mobile-nav]');
  const openBtn = $<HTMLButtonElement>('[data-menu-open]');
  const closeBtn = $<HTMLButtonElement>('[data-menu-close]');
  if (!nav || !openBtn || !closeBtn) return;

  const set = (open: boolean) => {
    nav.classList.toggle('is-open', open);
    nav.toggleAttribute('inert', !open);
    openBtn.setAttribute('aria-expanded', String(open));
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) closeBtn.focus(); else openBtn.focus({ preventScroll: true });
  };
  openBtn.addEventListener('click', () => set(true), { signal });
  closeBtn.addEventListener('click', () => set(false), { signal });
  nav.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') set(false);
    if (e.key !== 'Tab') return;
    const focusables = $$<HTMLElement>('a[href], button', nav);
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }, { signal });
}

/* ------------------------------------------------------------------ */
/* 3D pointer tilt                                                     */
/* ------------------------------------------------------------------ */
function initTilt(signal: AbortSignal) {
  if (!finePointer() || reduceMotion()) return;
  $$('[data-tilt]').forEach((el) => {
    const max = 7;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.classList.add('is-tilting');
      el.style.setProperty('--ry', `${(px * max * 2).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${(-py * max * 2).toFixed(2)}deg`);
    }, { signal });
    el.addEventListener('pointerleave', () => {
      el.classList.remove('is-tilting');
      el.style.setProperty('--ry', '0deg');
      el.style.setProperty('--rx', '0deg');
    }, { signal });
  });
}

/* ------------------------------------------------------------------ */
/* Filter chips helper                                                 */
/* ------------------------------------------------------------------ */
function bindChips(root: HTMLElement, onChange: (value: string) => void, signal: AbortSignal) {
  const chips = $$<HTMLButtonElement>('[data-filter]', root);
  chips.forEach((chip) => chip.addEventListener('click', () => {
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    onChange(chip.dataset.filter ?? 'all');
  }, { signal }));
}

/* ------------------------------------------------------------------ */
/* 3D coverflow                                                        */
/* ------------------------------------------------------------------ */
function initCoverflow(signal: AbortSignal) {
  $$('[data-coverflow]').forEach((root) => {
    const track = $('[data-coverflow-track]', root);
    if (!track) return;
    const cards = $$('.coverflow-card', track);
    const flat = reduceMotion();
    let ticking = false;

    const update = () => {
      ticking = false;
      if (flat) return;
      const tr = track.getBoundingClientRect();
      const center = tr.left + tr.width / 2;
      cards.forEach((card) => {
        if (card.hidden) return;
        const r = card.getBoundingClientRect();
        const d = Math.max(-2, Math.min(2, (r.left + r.width / 2 - center) / r.width));
        const a = Math.abs(d);
        card.style.setProperty('--cf-r', `${(-d * 26).toFixed(2)}deg`);
        card.style.setProperty('--cf-z', `${(-a * 150).toFixed(1)}px`);
        card.style.setProperty('--cf-s', (1 - a * 0.05).toFixed(3));
        card.style.setProperty('--cf-o', (1 - Math.min(a, 1.6) * 0.3).toFixed(3));
        card.style.zIndex = String(10 - Math.round(a * 4));
      });
    };
    const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    track.addEventListener('scroll', request, { passive: true, signal });
    window.addEventListener('resize', request, { signal });
    // First layout pass only once the carousel is close to view.
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); request(); }
    }, { rootMargin: '400px' });
    io.observe(track);

    const step = (dir: number) => {
      const card = cards.find((c) => !c.hidden);
      const w = card ? card.getBoundingClientRect().width + 24 : 400;
      track.scrollBy({ left: dir * w, behavior: flat ? 'auto' : 'smooth' });
    };
    $('[data-coverflow-prev]', root)?.addEventListener('click', () => step(-1), { signal });
    $('[data-coverflow-next]', root)?.addEventListener('click', () => step(1), { signal });

    bindChips(root, (value) => {
      cards.forEach((c) => { c.hidden = value !== 'all' && c.dataset.category !== value; });
      track.scrollTo({ left: 0 });
      requestAnimationFrame(update);
    }, signal);
  });
}

/* ------------------------------------------------------------------ */
/* Portfolio gallery + lightbox                                        */
/* ------------------------------------------------------------------ */
function initGallery(signal: AbortSignal) {
  const root = $('[data-gallery]');
  const dialog = $<HTMLDialogElement>('[data-lightbox]');
  if (!root || !dialog) return;
  const items = $$('[data-gallery-list] > li', root);
  const status = $('[data-gallery-status]', root);
  const img = $<HTMLImageElement>('[data-lightbox-img]', dialog)!;
  const title = $('[data-lightbox-title]', dialog)!;
  const caption = $('[data-lightbox-caption]', dialog)!;
  let current = 0;
  let opener: HTMLElement | null = null;

  const visibleButtons = () => items.filter((li) => !li.hidden).map((li) => $<HTMLButtonElement>('[data-lightbox-item]', li)!);

  bindChips(root, (value) => {
    let count = 0;
    items.forEach((li) => {
      li.hidden = value !== 'all' && li.dataset.category !== value;
      if (!li.hidden) {
        count++;
        fadeIn(li, 24, 600, Math.min(count, 8) * 40);
      }
    });
    motion?.clearMasks(root);
    if (status) status.textContent = `${count} image${count === 1 ? '' : 's'} shown`;
    motion?.refresh();
  }, signal);

  const show = (index: number) => {
    const list = visibleButtons();
    if (!list.length) return;
    current = (index + list.length) % list.length;
    const btn = list[current];
    const swap = () => {
      img.src = btn.dataset.full ?? '';
      img.alt = btn.dataset.alt ?? '';
      title.textContent = btn.dataset.title ?? '';
      caption.textContent = btn.dataset.caption ?? '';
    };
    swap();
    if (dialog.open && !reduceMotion()) {
      img.animate([{ opacity: 0, transform: 'scale(0.98)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: EASE });
    }
  };

  items.forEach((li) => {
    const btn = $<HTMLButtonElement>('[data-lightbox-item]', li);
    btn?.addEventListener('click', () => {
      opener = btn;
      show(visibleButtons().indexOf(btn));
      dialog.showModal();
    }, { signal });
  });
  $('[data-lightbox-close]', dialog)?.addEventListener('click', () => dialog.close(), { signal });
  $('[data-lightbox-prev]', dialog)?.addEventListener('click', () => show(current - 1), { signal });
  $('[data-lightbox-next]', dialog)?.addEventListener('click', () => show(current + 1), { signal });
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  }, { signal });
  dialog.addEventListener('click', (e) => { if (e.target === dialog || (e.target as HTMLElement).parentElement === dialog) dialog.close(); }, { signal });
  dialog.addEventListener('close', () => opener?.focus(), { signal });
}

/* ------------------------------------------------------------------ */
/* Product catalogue                                                   */
/* ------------------------------------------------------------------ */
function initCatalogue(signal: AbortSignal) {
  const root = $('[data-catalogue]');
  if (!root) return;
  const items = $$('[data-catalogue-list] > li', root);
  const search = $<HTMLInputElement>('[data-catalogue-search]', root);
  const status = $('[data-catalogue-status]', root);
  const empty = $('[data-catalogue-empty]', root);
  let category = root.dataset.initial ?? 'all';

  const apply = (animate = true) => {
    const q = (search?.value ?? '').trim().toLowerCase();
    let count = 0;
    items.forEach((li) => {
      const match = (category === 'all' || li.dataset.category === category) && (!q || (li.dataset.name ?? '').includes(q));
      li.hidden = !match;
      if (match) {
        count++;
        if (animate) fadeIn(li, 22, 550, Math.min(count, 10) * 35);
      }
    });
    if (status) status.textContent = `${count} product${count === 1 ? '' : 's'}`;
    if (empty) empty.hidden = count > 0;
    motion?.refresh();
  };
  bindChips(root, (value) => { category = value; apply(); }, signal);
  search?.addEventListener('input', () => apply(), { signal });
  apply(false);

  /* Detail dialog */
  const dialog = $<HTMLDialogElement>('[data-product-dialog]');
  if (!dialog) return;
  let opener: HTMLElement | null = null;
  const fill = (btn: HTMLElement) => {
    const d = btn.dataset;
    const set = (sel: string, text = '') => { const el = $(sel, dialog); if (el) el.textContent = text; };
    set('[data-pd-name]', d.name); set('[data-pd-cat]', d.cat); set('[data-pd-desc]', d.desc); set('[data-pd-price]', d.price);
    set('[data-pd-material]', d.material); set('[data-pd-finish]', d.finish);
    $('[data-pd-material-row]', dialog)?.toggleAttribute('hidden', !d.material);
    $('[data-pd-finish-row]', dialog)?.toggleAttribute('hidden', !d.finish);
    const image = $<HTMLImageElement>('[data-pd-image]', dialog);
    if (image) { image.src = d.image ?? ''; image.alt = `${d.name} — representative image`; }
    $<HTMLAnchorElement>('[data-pd-wa]', dialog)?.setAttribute('href', d.wa ?? '#');
  };
  const open = (btn: HTMLElement) => { opener = btn; fill(btn); dialog.showModal(); };
  $$('[data-product-open]', root).forEach((btn) => btn.addEventListener('click', () => open(btn), { signal }));
  $('[data-product-close]', dialog)?.addEventListener('click', () => dialog.close(), { signal });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); }, { signal });
  dialog.addEventListener('close', () => opener?.focus({ preventScroll: true }), { signal });

  const id = decodeURIComponent(location.hash.slice(1));
  if (id) {
    const li = items.find((el) => el.id === id);
    const btn = li && $('[data-product-open]', li);
    if (li && btn) {
      if (li.hidden) { category = 'all'; $$('[data-filter]', root).forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === 'all'))); apply(false); }
      open(btn);
    }
  }
}

/* ------------------------------------------------------------------ */
/* Contact form                                                        */
/* ------------------------------------------------------------------ */
function initContactForm(signal: AbortSignal) {
  const form = $<HTMLFormElement>('[data-contact-form]');
  if (!form) return;
  const status = $('[data-contact-status]', form)!;
  const submit = $<HTMLButtonElement>('[data-contact-submit]', form)!;
  const startedAt = Date.now();
  const fields = $$<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input:not([name="_gotcha"]), select, textarea', form);

  const validate = (f: (typeof fields)[number]) => {
    let ok = f.checkValidity();
    if (ok && f.name === 'phone') ok = /^[0-9+()\s-]{8,18}$/.test(f.value.trim());
    f.setAttribute('aria-invalid', String(!ok));
    return ok;
  };
  fields.forEach((f) => {
    f.addEventListener('blur', () => { if (f.value || f.required) validate(f); }, { signal });
    f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') validate(f); }, { signal });
  });

  const say = (kind: 'ok' | 'error' | 'info', text: string) => {
    status.textContent = text;
    status.classList.remove('hidden');
    status.style.borderColor = kind === 'error' ? '#9b2c1f' : 'var(--color-sand)';
    status.style.background = kind === 'error' ? '#fbeeec' : 'var(--color-ivory)';
    status.style.color = kind === 'error' ? '#7a2118' : 'var(--color-ink)';
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const invalid = fields.filter((f) => !validate(f));
    if (invalid.length) {
      invalid[0].focus();
      say('error', 'Please correct the highlighted fields and try again.');
      return;
    }
    const data = new FormData(form);
    // Spam checks: honeypot filled, or submitted implausibly fast.
    if (data.get('_gotcha') || Date.now() - startedAt < 2500) {
      say('error', 'We could not send your enquiry. Please wait a moment and try again.');
      return;
    }
    const get = (k: string) => String(data.get(k) ?? '').trim();
    const endpoint = form.dataset.endpoint;

    if (endpoint) {
      submit.disabled = true;
      say('info', 'Sending your enquiry…');
      try {
        const res = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(String(res.status));
        form.reset();
        fields.forEach((f) => f.removeAttribute('aria-invalid'));
        say('ok', 'Thank you — your enquiry has been sent. We will get back to you soon.');
      } catch {
        say('error', 'Sorry, your enquiry could not be sent. Please try again or contact us on WhatsApp.');
      } finally {
        submit.disabled = false;
      }
      return;
    }

    const lines = ['Hello Shivay Interior Hub, I would like to book a consultation.', '', `Name: ${get('name')}`, `Phone: ${get('phone')}`];
    if (get('email')) lines.push(`Email: ${get('email')}`);
    lines.push(`Service: ${get('service')}`);
    if (get('projectType')) lines.push(`Project type: ${get('projectType')}`);
    if (get('budget')) lines.push(`Budget: ${get('budget')}`);
    lines.push('', get('message'));
    const number = (form.dataset.wa ?? '').replace(/\D/g, '');
    const url = `https://wa.me/${number}?text=${encodeURIComponent(lines.join('\n'))}`;
    const win = window.open(url, '_blank', 'noopener');
    say('info', win === null
      ? 'WhatsApp could not be opened automatically. Please allow pop-ups for this site and try again.'
      : 'WhatsApp has opened with your enquiry ready. Press send there to deliver it to us.');
  }, { signal });
}

/* ------------------------------------------------------------------ */
/* 3D room (lazy-loaded)                                               */
/* ------------------------------------------------------------------ */
function initRoom(signal: AbortSignal) {
  const el = $('[data-room]');
  if (!el) return;
  const io = new IntersectionObserver(async (entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    try {
      const { mountRoom } = await import('./room3d');
      mountRoom(el, { reduceMotion: reduceMotion(), signal });
    } catch (err) {
      const fb = $('[data-room-fallback]', el);
      if (fb) fb.textContent = '3D preview is not available on this device.';
      console.warn('3D room unavailable', err);
    }
  }, { rootMargin: '300px' });
  io.observe(el);
}

/* ------------------------------------------------------------------ */
/* Scroll motion (loaded on the visitor's first interaction)           */
/* ------------------------------------------------------------------ */
function initMotionOnDemand() {
  if (reduceMotion()) return;
  const events = ['scroll', 'pointermove', 'pointerdown', 'touchstart', 'keydown'] as const;
  const start = async () => {
    events.forEach((e) => window.removeEventListener(e, start));
    try {
      motion = await import('./motion');
      motion.initMotion();
    } catch (err) {
      // Content is visible without motion, so there is nothing to recover.
      console.warn('Motion unavailable', err);
    }
  };
  events.forEach((e) => window.addEventListener(e, start, { passive: true }));
}

const { signal } = new AbortController();
initHeader(signal);
initMobileNav(signal);
initMotionOnDemand();
initTilt(signal);
initCoverflow(signal);
initGallery(signal);
initCatalogue(signal);
initContactForm(signal);
initRoom(signal);
