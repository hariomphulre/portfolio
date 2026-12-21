import { projectAnchor, projects } from '../data/portfolio';
import { useId, useLayoutEffect, useRef, useState } from 'react';

function EventDescription({ description }: { description: string }) {
  const id = useId();
  const text = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);

  useLayoutEffect(() => {
    const element = text.current;
    if (!element || expanded) return;
    const measure = () => setOverflows(element.scrollHeight > element.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [description, expanded]);

  return <div className="event-description-block">
    <p id={id} ref={text} className={'event-description' + (expanded ? '' : ' event-description--clamped')}>{description}</p>
    {(overflows || expanded) && <button type="button" className="event-description-toggle"
      aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(value => !value)}>
      {expanded ? 'Less' : 'More'}
    </button>}
  </div>;
}

type EventCard = {
  name: string;
  image: string;
  imageFit?: 'contain' | 'cover';
  imageScale?: number;
  imageOffsetY?: number;
  position?: string;
  kind: 'hackathon' | 'coding' | 'opensource';
  level?: string;
  organization?: string;
  date?: string;
  location?: string;
  description?: string;
  project?: string;
  domain?: string;
  rounds?: number;
};

const events: EventCard[] = [
  {
    name: 'Code Relay - ANANTYA 2026', position: '2nd Place', level: 'Coding Contest', kind: 'coding',
    organization: 'PCCOE', date: 'January 2026', location: 'Pune, Maharashtra', rounds: 3,
    description: 'A DSA Coding Competition with multiple rounds. solved all problems within given time. Rounds - MCQ, OOPs, DSA. It has team of 3 members. On each round only 2 members allow (not same as previous round). In last round their is limited time to each member.',
    image: '/images/events/optimized/code-relay.webp', imageFit: 'contain',
  },
  {
    name: 'INCEPTIA 2025', position: '3rd Place', level: 'National Level Hackathon', kind: 'hackathon',
    organization: 'PCCOER', date: 'July 2025', location: 'Pune, Maharashtra',
    description: 'A 24 hour hackathon project focused on smart traffic control, surveillance & emergency response system, build optimized traffic signal algorithm. vehicle, violation & accient detection, hardware prototype.',
    project: 'Signal-X', domain: 'Traffic', image: '/images/events/optimized/inceptia.webp', imageFit: 'contain', imageScale: 1.6,
  },
  {
    name: 'Morpheus Hackathon', position: 'Domain Master', level: 'National Level Hackathon', kind: 'hackathon',
    organization: 'Sinhgad Institute of Technology', date: 'February 2026', location: 'Lonavala, Maharashtra',
    description: 'A 24 hour hackathon with a team working on an "child learning disability tool" for age group 5-9, used face recognition, online assessment for disability detection, roadmap for overcome. ',
    project: 'NeuroBloom', domain: 'Education', image: '/images/events/optimized/morpheus.webp', imageFit: 'contain', imageScale: 1.6, imageOffsetY: -15,
  },
  {
    name: 'International Innovation Challenge 2.0', position: 'Top 5', level: 'International Level Hackathon', kind: 'hackathon',
    organization: 'Manipal University Jaipur', date: 'September 2025', location: 'Jaipur, Rajasthan',
    description: 'Its a 36 hour Hackathon, we build smart & climate resilient agriculture platform, using satellite imagnary, trained ML models for plant disease detection and fertilizer recommendation, build hardware for on field data collection.',
    project: 'Farmmate', image: '/images/events/optimized/iic-jaipur.webp', imageFit: 'contain',
  },
  {
    name: 'IEEE Summer of Code', position: 'Certificate of Recognition', level: 'Open-source program', kind: 'opensource',
    organization: 'IEEE Computer Society, BMSIT&M', date: 'July 2026', location: 'Online',
    description: 'Its a Open Source contriution competition, In which i have to select projects and work on them, resolved erros, bugs, added features. created pull requests and merged by reviewer.',
    image: '/images/events/optimized/ieee-summer-of-code.webp', imageFit: 'contain',
  },
  {
    name: 'Coding Relay - ZION 2026', position: '3rd Place', level: 'Coding Contest', kind: 'coding',
    organization: 'Dr. D.Y. Patil Institute of Technology', date: 'March 2026', location: 'Pune, Maharashtra', rounds: 3,
    image: '/images/events/optimized/zion.webp',imageScale: 1, imageOffsetY: -19,
    description: 'A Competitive Programming Competition with multiple rounds. Rounds - MCQ, Debugging, DSA. In last round we solved 2/3 problems. But 3rd problem is hard and no more time left.'
  },
];

export function Hackathons() {
  const [photo, setPhoto] = useState<EventCard | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    if (photo && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [photo]);

  return <section className="section portfolio-section" id="hackathons">
    <h2>Hackathon &amp; Coding Contest</h2>
    <div className="portfolio-grid">
      {events.map(event => <article className="event-card" key={event.name}>
        <button type="button" className="event-card__image" aria-label={'Enlarge photo of ' + event.name}
          onClick={() => setPhoto(event)}>
          <img src={event.image} alt={event.name + ' event'} loading="lazy"
            style={{ objectFit: event.imageFit, transform: event.imageScale || event.imageOffsetY
              ? 'translateY(' + (event.imageOffsetY || 0) + 'px) scale(' + (event.imageScale || 1) + ')' : undefined }} onError={e => { e.currentTarget.style.display = 'none'; }} />
          <span>{event.name}</span>
        </button>
        <div className="event-card__body">
          {(event.position || event.level) && <div className="event-card__badges">
            {event.position && <strong className="event-position">
              <span className="material-symbols-outlined" aria-hidden="true">
                {{ hackathon: 'emoji_events', coding: 'workspace_premium', opensource: 'editor_choice' }[event.kind]}
              </span>{event.position}
            </strong>}
            {event.level && event.kind !== 'opensource' && <span className="event-level">{event.level}</span>}
          </div>}
          {event.kind === 'opensource' ? <div className="event-card__heading">
            <h3>{event.name}</h3>
            {event.level && <span className="event-level">{event.level}</span>}
          </div> : <h3>{event.name}</h3>}
          {(event.organization || event.date) && <div className="event-card__meta">
            <span>{event.organization}</span><span>{event.date}</span>
          </div>}
          {event.location && <p className="event-location"><span className="material-symbols-outlined" aria-hidden="true">location_on</span> {event.location}</p>}
          {event.rounds && <p className="event-rounds">{event.rounds} Rounds</p>}
          {event.description && <EventDescription description={event.description} />}
          {event.project && <div className="event-card__project">
            <span>Project</span>
            <div className="event-card__project-row">
              <strong><a href={'#' + projectAnchor(event.project)}>{event.project}</a></strong>
              <div className="event-card__project-links">
                {projects.find(project => project.name === event.project)?.href && <a
                  href={projects.find(project => project.name === event.project)?.href} target="_blank" rel="noreferrer">Live</a>}
                {projects.find(project => project.name === event.project)?.sourceHref && <a
                  href={projects.find(project => project.name === event.project)?.sourceHref} target="_blank" rel="noreferrer">GitHub</a>}
              </div>
            </div>
          </div>}
        </div>
      </article>)}
    </div>
    <dialog ref={dialog} className="event-photo-dialog" aria-label={photo ? photo.name + ' photo' : 'Event photo'}
      onClose={() => setPhoto(null)} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      {photo && <>
        <button type="button" className="event-photo-dialog__close" aria-label="Close photo" onClick={() => dialog.current?.close()}>×</button>
        <img src={photo.image} alt={photo.name + ' enlarged photo'} />
        <p>{photo.name}</p>
      </>}
    </dialog>
  </section>;
}
