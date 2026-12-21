import { About } from './components/About';
import { Contact } from './components/Contact';
import { CompetitiveProfiles } from './components/CompetitiveProfiles';
import { Hackathons } from './components/Hackathons';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Projects } from './components/Projects';
import { TechnicalSkills } from './components/TechnicalSkills';
import { ProjectDetail } from './components/ProjectDetail';
import { useEffect } from 'react';

export default function App() {
  const projectPage = window.location.pathname.startsWith('/projects/');
  useEffect(() => {
    if (!projectPage && window.location.hash) {
      const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      if (target) window.requestAnimationFrame(() => target.scrollIntoView());
    }
  }, [projectPage]);
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header projectPage={projectPage} />
      <main id="main-content">
        {projectPage ? <><ProjectDetail /><div className="page-shell"><Contact /></div></> : <>
        <Hero />
        <div className="page-shell">
          <About />
          <CompetitiveProfiles />
          <Projects />
          <Hackathons />
          <TechnicalSkills />
          <Contact />
        </div>
        </>}
      </main>
      <footer className="site-copyright">© 2026 Hariom Phulre. All rights reserved.</footer>
    </>
  );
}
