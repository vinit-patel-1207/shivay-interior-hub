/**
 * Scroll animations (GSAP). Loaded by app.ts on the visitor's first
 * interaction, so it never delays the first paint. Anything already on screen
 * at that moment is left alone; only content further down is animated in.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const EASE = 'power3.out';
const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel));
const alreadySeen = (el: Element) => el.getBoundingClientRect().top < window.innerHeight;

export const refresh = () => ScrollTrigger.refresh();

/** Drops the image reveal masks inside a list that is being filtered. */
export function clearMasks(root: ParentNode) {
  const masks = $$('[data-mask]', root);
  const imgs = $$('[data-mask] img', root);
  // Remove the scroll triggers too, or the next refresh would hide the images again.
  ScrollTrigger.getAll().forEach((t) => {
    if (t.trigger && masks.includes(t.trigger as HTMLElement)) { t.animation?.kill(); t.kill(); }
  });
  gsap.killTweensOf([...masks, ...imgs]);
  gsap.set(masks, { clipPath: 'none' });
  gsap.set(imgs, { clearProps: 'transform' });
}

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

export function initMotion() {
  const mobile = window.innerWidth < 768;

  /* Hero (its entrance is pure CSS, see global.css) */
  const hero = $('[data-hero]');
  if (hero) {
    const img = $('[data-hero-img]', hero);
    const floats = $$('[data-hero-float]', hero);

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
        const r = hero.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        floats.forEach((el) => {
          const depth = Number(el.dataset.heroFloat || 1);
          gsap.to(el, { x: px * -34 * depth, y: py * -26 * depth, rotateX: py * -10, rotateY: px * 14, duration: 0.9, ease: 'power3.out', overwrite: 'auto' });
        });
      });
    }
  }

  /* Headings: word-by-word rise */
  $$('[data-split]').forEach((el) => {
    if (alreadySeen(el)) return;
    const words = splitWords(el);
    gsap.fromTo(words, { yPercent: 115 }, {
      yPercent: 0, duration: 1.05, ease: EASE, stagger: 0.05,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });

  /* Generic reveals (flat + 3D) */
  $$('[data-reveal]').forEach((el) => {
    if (alreadySeen(el)) return;
    const is3d = el.dataset.reveal === '3d' && !mobile;
    gsap.fromTo(el,
      is3d ? { opacity: 0, y: 80, rotateX: -22, scale: 0.94, transformPerspective: 1400, transformOrigin: '50% 100%' } : { opacity: 0, y: 36 },
      { opacity: 1, y: 0, rotateX: 0, scale: 1, duration: is3d ? 1.4 : 1, ease: EASE, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });

  /* Staggered groups */
  $$('[data-stagger]').forEach((group) => {
    if (alreadySeen(group)) return;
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
    if (alreadySeen(el)) return;
    const img = $('img', el);
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    tl.fromTo(el, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.3, ease: 'power3.inOut' });
    if (img && !img.hasAttribute('data-parallax')) tl.fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.7, ease: EASE, clearProps: 'transform' }, 0);
  });

  /* Parallax images (lighter on mobile) */
  $$('[data-parallax]').forEach((el) => {
    if (alreadySeen(el)) return;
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

  window.addEventListener('load', refresh, { once: true });
  document.fonts?.ready.then(refresh).catch(() => {});
}
