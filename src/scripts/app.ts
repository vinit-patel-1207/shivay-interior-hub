import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const EASE = 'power3.out';

let page = new AbortController();
let disposers: Array<() => void> = [];
let firstLoad = true;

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
  disposers.push(() => { document.documentElement.style.overflow = ''; });
}

/* ------------------------------------------------------------------ */
/* Motion                                                              */
/* ------------------------------------------------------------------ */
function splitWords(el: HTMLElement): HTMLElement[] {
  if (el.dataset.splitDone) return $$('.split-word > span', el);
  const text = el.textContent?.trim() ?? '';
  el.setAttribute('aria-label', text);
  el.textContent = '';
  const inners: HTMLElement[] = [];
  text.split(/\s+/).forEach((word, i, arr) => {
    const outer = document.createElement('span');
    outer.className = 'split-word';
    outer.setAttribute('aria-hidden', 'true');
    const inner = document.createElement('span');
    inner.textContent = word;
    outer.appendChild(inner);
    el.appendChild(outer);
    if (i < arr.length - 1) el.appendChild(document.createTextNode(' '));
    inners.push(inner);
  });
  el.dataset.splitDone = '1';
  return inners;
}

function showEverything() {
  gsap.set('[data-reveal], [data-stagger] > *, [data-hero-item]', { opacity: 1, clearProps: 'transform' });
  gsap.set('[data-mask]', { clipPath: 'none' });
  gsap.set('[data-split]', { visibility: 'visible' });
}

function initMotion(signal: AbortSignal) {
  if (reduceMotion()) { showEverything(); return; }
  const mobile = window.innerWidth < 768;
  const loaderDelay = firstLoad && !document.documentElement.classList.contains('no-loader') ? 0.95 : 0.1;

  /* Hero entrance */
  const hero = $('[data-hero]');
  if (hero) {
    const img = $('[data-hero-img]', hero);
    const title = $('[data-hero-title]', hero);
    const items = $$('[data-hero-item]', hero);
    const tl = gsap.timeline({ delay: loaderDelay, defaults: { ease: EASE } });
    if (img) tl.fromTo(img, { scale: 1.32 }, { scale: 1.1, duration: 2.2, ease: 'power2.out' }, 0);
    if (title) {
      const words = splitWords(title);
      gsap.set(title, { visibility: 'visible' });
      tl.fromTo(words, { yPercent: 115, rotate: 3 }, { yPercent: 0, rotate: 0, duration: 1.15, stagger: 0.07 }, 0.15);
    }
    tl.fromTo(items, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.95, stagger: 0.12 }, 0.45);

    const floats = $$('[data-hero-float]', hero);
    if (floats.length) {
      tl.fromTo(floats, { opacity: 0, y: 60, rotateX: -25, rotateY: 18 }, { opacity: 1, y: 0, rotateX: 0, rotateY: 0, duration: 1.4, stagger: 0.16 }, 0.7);
    }

    /* Scroll: hero frame eases back in 3D and the image drifts */
    const frame = $('[data-hero-frame]', hero);
    if (frame && img) {
      gsap.to(img, { yPercent: 9, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      if (hero.hasAttribute('data-hero-3d') && !mobile) {
        gsap.to(frame, {
          scale: 0.94, rotateX: 5, borderRadius: 28, transformPerspective: 1600, transformOrigin: '50% 100%', ease: 'none',
          scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
        });
      }
    }

    /* Pointer parallax on floating hero layers */
    if (finePointer() && floats.length) {
      hero.addEventListener('pointermove', (e) => {
        if (tl.isActive()) return;
        const r = hero.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        floats.forEach((el) => {
          const depth = Number(el.dataset.heroFloat || 1);
          gsap.to(el, { x: px * -34 * depth, y: py * -26 * depth, rotateX: py * -10, rotateY: px * 14, duration: 0.9, ease: 'power3.out', overwrite: 'auto' });
        });
      }, { signal });
    }
  }

  /* Headings: word-by-word rise */
  $$('[data-split]').forEach((el) => {
    if (el.hasAttribute('data-hero-title')) return;
    const words = splitWords(el);
    gsap.set(el, { visibility: 'visible' });
    gsap.fromTo(words, { yPercent: 115 }, {
      yPercent: 0, duration: 1.05, ease: EASE, stagger: 0.05,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });

  /* Generic reveals (flat + 3D) */
  $$('[data-reveal]').forEach((el) => {
    const is3d = el.dataset.reveal === '3d' && !mobile;
    gsap.fromTo(el,
      is3d ? { opacity: 0, y: 80, rotateX: -22, scale: 0.94, transformPerspective: 1400, transformOrigin: '50% 100%' } : { opacity: 0, y: 36 },
      { opacity: 1, y: 0, rotateX: 0, scale: 1, duration: is3d ? 1.4 : 1, ease: EASE, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });

  /* Staggered groups */
  $$('[data-stagger]').forEach((group) => {
    const is3d = group.dataset.stagger === '3d' && !mobile;
    const kids = Array.from(group.children) as HTMLElement[];
    gsap.fromTo(kids,
      is3d ? { opacity: 0, y: 70, rotateX: -28, rotateY: 8, transformPerspective: 1200, transformOrigin: '50% 100%' } : { opacity: 0, y: 40 },
      { opacity: 1, y: 0, rotateX: 0, rotateY: 0, duration: is3d ? 1.25 : 0.95, ease: EASE, stagger: mobile ? 0.08 : 0.12,
        clearProps: 'transform',
        scrollTrigger: { trigger: group, start: 'top 85%', once: true } });
  });

  /* Image mask reveals */
  $$('[data-mask]').forEach((el) => {
    const img = $('img', el);
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    tl.fromTo(el, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.3, ease: 'power3.inOut' });
    if (img && !img.hasAttribute('data-parallax')) tl.fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.7, ease: EASE, clearProps: 'transform' }, 0);
  });

  /* Parallax images (lighter on mobile) */
  $$('[data-parallax]').forEach((el) => {
    const amount = mobile ? 4 : 8;
    gsap.fromTo(el, { yPercent: -amount }, {
      yPercent: amount, ease: 'none',
      scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  /* Process timeline line */
  $$('[data-process]').forEach((wrap) => {
    const line = $('[data-process-line]', wrap);
    if (!line) return;
    const horizontal = window.innerWidth >= 1024;
    gsap.fromTo(line, horizontal ? { scaleX: 0 } : { scaleY: 0 }, {
      scaleX: 1, scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: wrap, start: 'top 80%', end: horizontal ? 'top 35%' : 'bottom 60%', scrub: 0.6 },
    });
  });

  const refresh = () => ScrollTrigger.refresh();
  window.addEventListener('load', refresh, { once: true, signal });
  document.fonts?.ready.then(refresh).catch(() => {});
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
    update();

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
        if (!reduceMotion()) gsap.fromTo(li, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, ease: EASE, delay: Math.min(count, 8) * 0.04 });
      }
    });
    const masks = $$('[data-mask]', root);
    const maskImgs = $$('[data-mask] img', root);
    gsap.killTweensOf([...masks, ...maskImgs]);
    gsap.set(masks, { clipPath: 'none' });
    gsap.set(maskImgs, { clearProps: 'transform' });
    if (status) status.textContent = `${count} image${count === 1 ? '' : 's'} shown`;
    ScrollTrigger.refresh();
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
      gsap.fromTo(img, { opacity: 0, scale: 0.98 }, { opacity: 1, scale: 1, duration: 0.5, ease: EASE, overwrite: true });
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
        if (animate && !reduceMotion()) gsap.fromTo(li, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.55, ease: EASE, delay: Math.min(count, 10) * 0.035 });
      }
    });
    if (status) status.textContent = `${count} product${count === 1 ? '' : 's'}`;
    if (empty) empty.hidden = count > 0;
    ScrollTrigger.refresh();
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
  let dispose: (() => void) | undefined;
  let cancelled = false;
  const io = new IntersectionObserver(async (entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    try {
      const { mountRoom } = await import('./room3d');
      if (cancelled) return;
      dispose = mountRoom(el, { reduceMotion: reduceMotion(), signal });
    } catch (err) {
      const fb = $('[data-room-fallback]', el);
      if (fb) fb.textContent = '3D preview is not available on this device.';
      console.warn('3D room unavailable', err);
    }
  }, { rootMargin: '300px' });
  io.observe(el);
  disposers.push(() => { cancelled = true; io.disconnect(); dispose?.(); });
}

/* ------------------------------------------------------------------ */
/* Lifecycle (works with Astro view transitions)                       */
/* ------------------------------------------------------------------ */
function init() {
  page = new AbortController();
  const { signal } = page;
  initHeader(signal);
  initMobileNav(signal);
  try { initMotion(signal); } catch (err) { console.error(err); showEverything(); }
  initTilt(signal);
  initCoverflow(signal);
  initGallery(signal);
  initCatalogue(signal);
  initContactForm(signal);
  initRoom(signal);
  firstLoad = false;
}

function teardown() {
  page.abort();
  disposers.forEach((fn) => fn());
  disposers = [];
  ScrollTrigger.getAll().forEach((t) => t.kill());
  gsap.globalTimeline.getChildren(true, true, true).forEach((t) => t.kill());
}

document.addEventListener('astro:page-load', init);
document.addEventListener('astro:before-swap', teardown);
