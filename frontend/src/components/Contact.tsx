import { FormEvent, useState } from 'react';
import { profileLinks } from '../data/portfolio';
import { sendContactMessage } from '../lib/api';
import { Reveal } from './Reveal';
import { SectionHeading } from './SectionHeading';

type FormState = 'idle' | 'sending' | 'sent' | 'error';

export function Contact() {
  const [formState, setFormState] = useState<FormState>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (formState === 'sending') return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get('name') ?? '').trim(),
      email: String(data.get('email') ?? '').trim(),
      message: String(data.get('message') ?? '').trim(),
      website: String(data.get('website') ?? '').trim(),
    };

    setFormState('sending');
    setErrorMessage('');

    try {
      await sendContactMessage(payload);
      setFormState('sent');
      form.reset();
    } catch (error) {
      setFormState('error');
      setErrorMessage(error instanceof Error ? error.message : 'Something went wrong. Please try again.');
    }
  }

  return (
    <section className="section section--contact" id="contact">
      <Reveal>
        <SectionHeading
          index="06"
          eyebrow="Have something in mind?"
          title="Let’s make it happen."
          description="For engineering opportunities, collaborations, or just a good conversation."
        />
      </Reveal>
      <div className="contact-grid">
        <Reveal className="contact-aside" parallax={0.04}>
          <p className="contact-aside__lead">The best way to start is with a message.</p>
          <p>I’m open to meaningful conversations around software engineering, internships, and interesting problems.</p>
          {profileLinks.length > 0 ? (
            <div className="contact-links" aria-label="Social profiles">
              {profileLinks.map((link) => (
                <a href={link.href} key={link.label} target="_blank" rel="noreferrer">
                  {link.label}<span aria-hidden="true">↗</span>
                </a>
              ))}
            </div>
          ) : null}
        </Reveal>

        <Reveal className="contact-form-wrap" delay={90} parallax={0.05}>
          {formState === 'sent' ? (
            <div className="form-success" role="status">
              <span className="form-success__check" aria-hidden="true">✓</span>
              <h3>Message received.</h3>
              <p>Thanks for reaching out. I’ll get back to you as soon as I can.</p>
              <button className="text-button" type="button" onClick={() => setFormState('idle')}>Send another message</button>
            </div>
          ) : (
            <form className="contact-form" onSubmit={handleSubmit}>
              <label>
                <span>Your name</span>
                <input name="name" type="text" autoComplete="name" minLength={2} maxLength={100} placeholder="Jane Smith" required />
              </label>
              <label>
                <span>Email address</span>
                <input name="email" type="email" autoComplete="email" maxLength={254} placeholder="jane@company.com" required />
              </label>
              <label>
                <span>Message</span>
                <textarea name="message" rows={4} minLength={15} maxLength={3000} placeholder="A little about what you have in mind…" required />
              </label>
              <label className="contact-form__website" aria-hidden="true" tabIndex={-1}>
                <span>Website</span>
                <input name="website" type="text" autoComplete="off" tabIndex={-1} />
              </label>
              <div className="contact-form__footer">
                <p className="form-feedback" role="status">{formState === 'error' ? errorMessage : 'Your details are stored to respond and help prevent spam.'}</p>
                <button className="button button--primary" type="submit" disabled={formState === 'sending'}>
                  {formState === 'sending' ? 'Sending…' : 'Send message'}
                  <span aria-hidden="true">↗</span>
                </button>
              </div>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
}
