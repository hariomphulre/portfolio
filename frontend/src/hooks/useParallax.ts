import { useEffect } from 'react';

/** Adds small, viewport-relative movement to marked elements without affecting
 * their reveal transform. All scroll work is batched into one animation frame. */
export function useParallax() {
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]'));
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!elements.length || preference.matches) return;

    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const viewportHeight = window.innerHeight || 1;
        for (const element of elements) {
          const rect = element.getBoundingClientRect();
          if (rect.bottom < 0 || rect.top > viewportHeight) continue;

          const speed = Number(element.dataset.parallax ?? 0.04);
          const center = rect.top + rect.height / 2;
          const progress = (center - viewportHeight / 2) / viewportHeight;
          const offset = Math.max(-22, Math.min(22, progress * -viewportHeight * speed));
          element.style.setProperty('--parallax-y', `${offset.toFixed(1)}px`);
        }
      });
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
}
