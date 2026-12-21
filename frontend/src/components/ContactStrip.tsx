import { contactDetails, profileLinks } from '../data/portfolio';

export function ContactStrip() {
  const contacts = [
    { label: 'Resume', href: contactDetails.resumeHref },
    { label: 'GitHub', href: profileLinks[1].href },
    { label: 'LinkedIn', href: profileLinks[0].href },
    { label: contactDetails.email, href: 'mailto:' + contactDetails.email },
    { label: contactDetails.phoneNumber, href: 'tel:' + contactDetails.phoneNumber },
    { label: 'Pune, India', href: undefined },
  ];

  return <div className="contact-strip" aria-label="Contact details">
    {contacts.map(({ label, href }) => <span key={label}>
      {href ? <a href={href} target={href.startsWith('https:') ? '_blank' : undefined} rel="noreferrer">{label}</a> : label}
    </span>)}
  </div>;
}
