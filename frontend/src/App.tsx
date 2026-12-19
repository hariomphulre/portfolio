import { About } from './components/About';
import { Achievements } from './components/Achievements';
import { Contact } from './components/Contact';
import { Education } from './components/Education';
import { Focus } from './components/Focus';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Projects } from './components/Projects';
import { useParallax } from './hooks/useParallax';

export default function App() {
  useParallax();

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header />
      <main id="main-content">
        <Hero />
        <div className="page-shell">
          <About />
          <Projects />
          <Focus />
          <Education />
          <Achievements />
          <Contact />
        </div>
      </main>
      <Footer />
    </>
  );
}
