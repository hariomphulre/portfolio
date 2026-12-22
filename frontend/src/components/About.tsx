const highlights = [
  'Full Stack Dev (Node.js, React, Next.js, PostgreSQL, MongoDB)',
  'Focused on Problem Solving, Distributed System, System Design',
  'Manage and deploy projects on VPS (KVM)',
  '5× Hackathon & Codeathon Winner',
  '1,000+ DSA problems solved',
  'B.E. in Computer Engineering (2024–2028) · CGPA: 8.38 / 10.00',
  'Dr. D. Y. Patil Institute of Technology, Pune',
];

export function About() {
  return <section className="section portfolio-section" id="about">
      <h2>About Me</h2>
      <ul className="about-highlights">{highlights.map(item => <li key={item}>{item}</li>)}</ul>
    </section>;
}

