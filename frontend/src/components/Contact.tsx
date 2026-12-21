import { FormEvent, useState } from 'react';
import { contactDetails, profileLinks } from '../data/portfolio';
import { sendContactMessage } from '../lib/api';
import { BrandIcon, type BrandIconName } from './BrandIcon';

const contactIcons: Record<string, BrandIconName> = {
  LinkedIn: 'linkedin', GitHub: 'github', LeetCode: 'leetcode', Codeforces: 'codeforces',
  CodeChef: 'codechef', HackerRank: 'hackerrank',
};

type FormState = 'idle' | 'sending' | 'sent' | 'error';

export function Contact() {
  const [formState, setFormState] = useState<FormState>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [emailValue, setEmailValue] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const emailValid = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(emailValue.trim());

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (formState === 'sending') return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get('email') ?? '').trim();
    if (!emailValid) {
      setEmailTouched(true);
      (form.elements.namedItem('email') as HTMLInputElement | null)?.focus();
      return;
    }
    const payload = {
      name: String(data.get('name') ?? '').trim(),
      email,
      message: String(data.get('message') ?? '').trim(),
      website: String(data.get('website') ?? '').trim(),
    };

    setFormState('sending');
    setErrorMessage('');

    try {
      await sendContactMessage(payload);
      setFormState('sent');
      setEmailValue('');
      setEmailTouched(false);
      form.reset();
    } catch (error) {
      setFormState('error');
      setErrorMessage(error instanceof Error ? error.message : 'Something went wrong. Please try again.');
    }
  }

  return (
    <section className="section portfolio-section section--contact" id="contact">
      <h2>Contact</h2>
      <div className="contact-grid">
        <div className="contact-aside">
          <p className="contact-aside__intro">I’m open to meaningful conversations around software engineering, internships, and interesting problems.</p>
          {profileLinks.length > 0 ? (
            <div className="contact-links" aria-label="Social profiles">
              {profileLinks.map((link) => (
                <a href={link.href} key={link.label} target="_blank" rel="noreferrer">
                  {contactIcons[link.label] && <BrandIcon name={contactIcons[link.label]} size={17} />}{link.label}
                </a>
              ))}
            </div>
          ) : null}
          <div className="contact-details">
            <a href={contactDetails.resumeHref} target="_blank" rel="noreferrer"><BrandIcon name="resume" size={17} />Resume</a>
            <a href={'mailto:' + contactDetails.email}><BrandIcon name="mail" size={17} />{contactDetails.email}</a>
            <span className="contact-detail-phone"><BrandIcon name="phone" size={17} /><a href={'tel:' + contactDetails.phoneNumber}>{contactDetails.phoneNumber}</a></span>
            <span><span className="material-symbols-outlined" aria-hidden="true">location_on</span>Pune, India</span>
          </div>
        </div>

        <div className="contact-form-wrap">
          {formState === 'sent' ? (
            <div className="form-success" role="status">
              <span className="form-success__check" aria-hidden="true">✓</span>
              <h3>Message received.</h3>
              <p>Thanks for reaching out. I’ll get back to you as soon as I can.</p>
              <button className="text-button" type="button" onClick={() => setFormState('idle')}>
                <span className="material-symbols-outlined" aria-hidden="true">refresh</span>Send another message
              </button>
            </div>
          ) : (
            <form className="contact-form" onSubmit={handleSubmit}>
              <label>
                <span>Your name</span>
                <input name="name" type="text" autoComplete="name" minLength={2} maxLength={100} placeholder="Enter your name" required />
              </label>
              <label>
                <span>Email address</span>
                <input name="email" type="email" autoComplete="email" maxLength={254} placeholder="Enter your email" value={emailValue} onChange={event => setEmailValue(event.target.value)} onBlur={() => setEmailTouched(true)} onInvalid={() => setEmailTouched(true)} aria-invalid={emailTouched && !emailValid || undefined} aria-describedby={emailTouched && !emailValid ? 'contact-email-error' : undefined} required />
                {emailTouched && !emailValid && <span className="contact-email-error" id="contact-email-error" role="alert">Enter a valid email address, such as name@example.com.</span>}
              </label>
              <label>
                <span>Message</span>
                <textarea name="message" rows={4} minLength={15} maxLength={3000} placeholder="Please enter your message" required />
              </label>
              <label className="contact-form__website" aria-hidden="true" tabIndex={-1}>
                <span>Website</span>
                <input name="website" type="text" autoComplete="off" tabIndex={-1} />
              </label>
              <div className="contact-form__footer">
                <p className="form-feedback" role="status">{formState === 'error' ? errorMessage : 'Your details are stored to respond and help prevent spam.'}</p>
                <button className="button button--primary" type="submit" disabled={formState === 'sending'}>
                  {formState === 'sending' ? 'Sending…' : 'Send message'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
