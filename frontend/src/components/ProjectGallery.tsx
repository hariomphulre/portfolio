import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type Slide = {
  index: number;
  direction: number;
  previous: string | null;
  revision: number;
};

const noImages: string[] = [];

export function ProjectGallery({ name, images = noImages }: { name: string; images?: string[] }) {
  const [slide, setSlide] = useState<Slide>({ index: 0, direction: 1, previous: null, revision: 0 });
  const [autoplay, setAutoplay] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [touchControls, setTouchControls] = useState(false);
  const [failed, setFailed] = useState<string[]>([]);
  const touchStart = useRef<number | null>(null);
  const slides = useMemo(() => [...new Set(images)].slice(0, 5).filter(image => !failed.includes(image)), [images, failed]);
  const activeIndex = slides.length ? slide.index % slides.length : 0;
  const current = slides[activeIndex];

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const move = useCallback((direction: number) => {
    if (slides.length < 2) return;
    setSlide(previous => {
      const index = previous.index % slides.length;
      return {
        index: (index + direction + slides.length) % slides.length,
        direction,
        previous: reducedMotion ? null : slides[index],
        revision: previous.revision + 1,
      };
    });
  }, [slides, reducedMotion]);

  useEffect(() => {
    if (slides.length < 2 || !autoplay || reducedMotion) return;
    const timer = window.setTimeout(() => move(1), 3500);
    return () => window.clearTimeout(timer);
  }, [slide.revision, slides.length, autoplay, reducedMotion, move]);

  useEffect(() => {
    if (slides.length < 2) return;
    const next = new Image();
    next.src = slides[(activeIndex + 1) % slides.length];
  }, [activeIndex, slides]);

  useEffect(() => {
    if (!touchControls) return;
    const timer = window.setTimeout(() => setTouchControls(false), 4000);
    return () => window.clearTimeout(timer);
  }, [touchControls, slide.revision]);

  return <div
    className={'project-gallery' + (touchControls ? ' project-gallery--touch-controls' : '')}
    role="group"
    aria-label={name + ' images'}
    tabIndex={slides.length > 1 ? 0 : undefined}
    onKeyDown={event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        move(event.key === 'ArrowLeft' ? -1 : 1);
      }
    }}
    onClick={event => {
      if (window.matchMedia('(hover: none)').matches && !(event.target as Element).closest('button')) {
        setTouchControls(value => !value);
      }
    }}
    onTouchStart={event => { touchStart.current = event.touches[0].clientX; }}
    onTouchEnd={event => {
      if (touchStart.current !== null) {
        const delta = event.changedTouches[0].clientX - touchStart.current;
        if (Math.abs(delta) > 40) move(delta < 0 ? 1 : -1);
      }
      touchStart.current = null;
    }}
    onTouchCancel={() => { touchStart.current = null; }}
  >
    {current ? <>
      {slide.previous && !reducedMotion && <img
        key={'out-' + slide.revision}
        className={'project-gallery__slide project-gallery__slide--out-' + (slide.direction > 0 ? 'next' : 'prev')}
        src={slide.previous} alt="" aria-hidden="true"
        onAnimationEnd={() => setSlide(value => value.revision === slide.revision ? { ...value, previous: null } : value)}
      />}
      <img
        key={'in-' + slide.revision}
        className={'project-gallery__slide' + (slide.revision && !reducedMotion ? ' project-gallery__slide--in-' + (slide.direction > 0 ? 'next' : 'prev') : '')}
        src={current} alt={name + ' project screenshot ' + (activeIndex + 1)} loading="lazy"
        onError={() => {
          setFailed(items => [...items, current]);
          setSlide(value => ({ index: 0, direction: 1, previous: null, revision: value.revision + 1 }));
        }}
      />
    </> : <div className="project-gallery__fallback"><strong>{name}</strong></div>}
    {slides.length > 1 && <>
      <div className="project-gallery__controls">
        <button type="button" className="project-gallery__control project-gallery__prev" aria-label={'Previous image of ' + name} onClick={() => move(-1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
        </button>
        {!reducedMotion && <button type="button" className="project-gallery__control project-gallery__pause"
          aria-label={autoplay ? 'Pause slideshow of ' + name : 'Play slideshow of ' + name}
          onClick={() => setAutoplay(value => !value)}>
          {autoplay
            ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M15 5v14" /></svg>
            : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 11 7-11 7z" /></svg>}
        </button>}
        <button type="button" className="project-gallery__control project-gallery__next" aria-label={'Next image of ' + name} onClick={() => move(1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
        </button>
      </div>
      <span className="project-gallery__count">{activeIndex + 1} / {slides.length}</span>
    </>}
  </div>;
}
