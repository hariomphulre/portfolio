import { useState } from 'react';
import { profileLinks } from '../data/portfolio';
import { CodeforcesCard } from './CodeforcesCard';
import { CodeChefCard } from './CodeChefCard';

const cards = [
  { link: profileLinks[2], image: 'leetcode', alt: 'LeetCode Rating Graph' },
];

function ProfileImage({ card }: { card: typeof cards[number] }) {
  const [failed, setFailed] = useState(false);
  return <a className="profile-image-card" href={card.link.href} target="_blank" rel="noreferrer">
    {failed ? <span>{card.link.label} ↗</span> :
      <img src={'/api/v1/profile-cards/' + card.image} alt={card.alt} onError={() => setFailed(true)} />}
  </a>;
}

export function CompetitiveProfiles() {
  return <section className="section portfolio-section" id="coding-profiles">
    <h2>Competitive Programming</h2>
    <div className="profile-image-grid">
      <ProfileImage card={cards[0]} />
      <CodeforcesCard />
      <CodeChefCard />
    </div>
  </section>;
}
