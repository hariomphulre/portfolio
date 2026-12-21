import { useLayoutEffect, useRef, useState } from 'react';

export function ProjectTechTags({ tags }: { tags: string[] }) {
  const container = useRef<HTMLDivElement>(null);
  const measure = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(tags.length);
  const [expanded, setExpanded] = useState(false);

  useLayoutEffect(() => {
    const element = container.current;
    const samples = measure.current;
    if (!element || !samples) return;
    const update = () => {
      const width = element.clientWidth;
      if (!width) return;
      const sizes = Array.from(samples.children, child => child.getBoundingClientRect().width);
      const moreWidth = sizes.pop() || 0;
      const gap = parseFloat(getComputedStyle(samples).columnGap) || 0;
      const fits = (items: number[]) => {
        let row = 1;
        let used = 0;
        for (const size of items) {
          if (used && used + gap + size > width) { row++; used = 0; }
          used += (used ? gap : 0) + size;
        }
        return row <= 2;
      };
      if (fits(sizes)) { setCount(tags.length); return; }
      let visible = sizes.length;
      while (visible > 0 && !fits([...sizes.slice(0, visible), moreWidth])) visible--;
      setCount(visible);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    void document.fonts.ready.then(update);
    return () => observer.disconnect();
  }, [tags]);

  return <div className="project-tech-tags" ref={container}>
    <ul className="tag-list" aria-label="Technologies">
      {(expanded ? tags : tags.slice(0, count)).map(tag => <li key={tag}>{tag}</li>)}
      {count < tags.length && <li className="tag-list__toggle">
        <button type="button" aria-expanded={expanded} onClick={() => setExpanded(value => !value)}>{expanded ? 'Less' : 'More'}</button>
      </li>}
    </ul>
    <div className="project-tech-tags__measure-wrap" aria-hidden="true">
      <div className="project-tech-tags__measure" ref={measure}>
        {tags.map(tag => <span className="project-tech-tag-sample" key={tag}>{tag}</span>)}
        <span className="project-tech-tag-sample project-tech-tag-sample--more">More</span>
      </div>
    </div>
  </div>;
}
